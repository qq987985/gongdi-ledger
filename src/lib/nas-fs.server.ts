/**
 * 台账存储层：ledger.json（CAS + 串行写队列）、audit.json（坏文件保护 + 串行读改写）、
 * Excel 备份、台账册（book.json）与版本号文件。
 * 路径与目录初始化在 paths.server，影像/文档在 assets.server；依赖方向单向：
 * paths ← assets ← nas-fs。
 */
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { logServer } from "./log.server";
import { reconcileContractScans } from "./assets.server";
import { normalizeLedgerNumbers } from "./ledger-numbers";
import {
  atomicWriteFile,
  bookRoot,
  currentBookId,
  dataDir,
  ensureDirs,
  listDirSafe,
  persistOn,
  photosRoot,
  safeBookId,
} from "./paths.server";
import type { AuditEntry, LedgerState } from "./types";

function ledgerPath(): string {
  return join(bookRoot(), "ledger.json");
}

/**
 * 台账读取结果：empty = 还没有台账文件；unreadable = 文件在但读不出来（损坏/权限/IO）。
 * 定义已下沉到叶子 `./types`（G2 / 专家评审 A2：影像层要用它 ⇒ 原来与 `assets.server.ts` 互指的环），
 * 这里再导出一次保持调用点不变。
 */
import type { LedgerRead } from "./types";
export type { LedgerRead };

export function ledgerUnreadable(data: LedgerRead): boolean {
  return Boolean(data.unreadable);
}

/** 读取台账本身。外部文件目录的变化不代表有人改写了台账。 */
export async function readStoredLedger(): Promise<LedgerRead> {
  if (!persistOn()) return { empty: true };
  await ensureDirs();
  const p = ledgerPath();
  if (!existsSync(p)) return { empty: true };
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(p, "utf8"));
  } catch (err) {
    // 文件存在却解析不了：绝不能当成「空台账」，否则客户端会把本机（可能也是空的）状态写上去覆盖掉
    await logServer("error", "台账文件读取失败", { path: p, error: String(err) });
    return { unreadable: true };
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw) ||
      ("empty" in raw && raw.empty) || ("unreadable" in raw && raw.unreadable)) {
    await logServer("error", "台账文件结构异常或含有保留的状态标记", { path: p });
    return { unreadable: true };
  }
  // A3（1.8.14）：旧字段 accessHash 不再出现在读视图里（它的历史效力见 dropLegacyAccessHash）。
  // 只删内存视图，不回写文件；老文件在下一次保存时被清理掉。
  if ("accessHash" in raw) delete (raw as Record<string, unknown>).accessHash;
  return normalizeLedgerNumbers(raw as LedgerRead);
}

/** 扫描件补名只用于展示，始终在获取修订号之后进行，读路径不写盘。 */
export async function readLedgerWithRevision() {
  const data = await readStoredLedger();
  const revision = ledgerUnreadable(data) ? "unreadable" : ledgerRevisionValue(data);
  await reconcileContractScans(data);
  return { data, revision };
}

export async function readLedger(): Promise<LedgerRead> {
  const data = await readStoredLedger();
  await reconcileContractScans(data);
  return data;
}

export function ledgerRevisionOf(data: unknown): string {
  return createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

/**
 * 台账版本号：空台账（ledger.json 还不存在）用 "" 作为哨兵。
 * GET 的 X-Ledger-Revision 响应头与 PUT 的 CAS 基准必须都走这里：
 * 两边口径不一致时空台账第一笔保存会被误判成「已被其他设备修改」，永远写不进去。
 */
export function ledgerRevisionValue(data: LedgerRead): string {
  return "empty" in data && data.empty ? "" : ledgerRevisionOf(data);
}

export async function ledgerRevision(): Promise<string> {
  const data = await readStoredLedger();
  // 损坏时不返回任何可用版本号：任何 expectedRevision 都对不上，写入会被拒
  return ledgerUnreadable(data) ? "unreadable" : ledgerRevisionValue(data);
}

export type LedgerWriteResult = "ok" | "conflict" | "unreadable";

/** 写盘结果 + 「写成功后的服务端版本号」（与 GET 同源，见 writeLedgerEx） */
export interface LedgerWriteOutcome {
  result: LedgerWriteResult;
  /** 只有 result === "ok" 时有效：服务端读视图的版本号；失败时为空串（不要拿它当基准） */
  revision: string;
}

/**
 * A3（1.8.14）：丢弃旧台账字段 `accessHash`。
 *
 * 它的值是 `sha256("gongdi-ledger::" + 开机口令)`，历史上既当过「开机口令」也当管理员口令 hash
 * （`adminFromOldLedger` 直接拿它建 admin）→ 任何能读到 ledger.json 的路径都等于拿到管理员凭据
 * （CWE-916/759/522）。现在：写入一律丢弃；有值时才记一条日志（老客户端仍会带着空串发，
 * 不值得每个保存都写一行噪音）。
 */
function dropLegacyAccessHash(data: Partial<LedgerState>): { payload: Partial<LedgerState>; hadValue: boolean } {
  if (!data || typeof data !== "object" || !("accessHash" in data)) return { payload: data, hadValue: false };
  const clone = { ...(data as Record<string, unknown>) };
  const value = clone.accessHash;
  delete clone.accessHash;
  return { payload: clone as Partial<LedgerState>, hadValue: Boolean(value) };
}

let ledgerWriteQueue: Promise<LedgerWriteOutcome> = Promise.resolve({ result: "ok", revision: "" });

async function writeLedgerNow(
  data: Partial<LedgerState>,
  expectedRevision?: string,
): Promise<LedgerWriteOutcome> {
  if (!persistOn()) return { result: "ok", revision: "" };
  await ensureDirs();
  // 一次读取同时用于「坏文件保护」和「CAS 比对」，避免读写之间再插入一次读
  const cur = await readStoredLedger();
  if (ledgerUnreadable(cur)) return { result: "unreadable", revision: "" };
  if (expectedRevision !== undefined && ledgerRevisionValue(cur) !== expectedRevision)
    return { result: "conflict", revision: "" };
  const { payload, hadValue } = dropLegacyAccessHash(data);
  if (hadValue)
    await logServer("warn", "台账写入已丢弃旧字段 accessHash", { path: ledgerPath() });
  // 原子写：先写临时文件再 rename，避免写一半崩溃导致文件损坏
  const p = ledgerPath();
  const tmp = `${p}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  try {
    await writeFile(tmp, JSON.stringify(payload, null, 2), "utf8");
    await rename(tmp, p);
  } catch (err) {
    await rm(tmp, { force: true }).catch(() => {});
    await logServer("error", "台账写入失败", { path: p, error: String(err) });
    throw err;
  }
  // 写队列内重读，和 GET、CAS 使用同一份规范化台账，排除请求体差异和扫描件自动补名。
  const after = await readStoredLedger();
  return { result: "ok", revision: ledgerUnreadable(after) ? "" : ledgerRevisionValue(after) };
}

/**
 * 将版本检查和替换放在同一串行队列，避免两个请求同时通过 CAS 检查。
 * 返回结果 + 写成功后的服务端版本号（PUT /api/ledger 用它设 `X-Ledger-Revision` 响应头）。
 */
export function writeLedgerEx(
  data: Partial<LedgerState>,
  expectedRevision?: string,
): Promise<LedgerWriteOutcome> {
  const run = () => writeLedgerNow(data, expectedRevision);
  ledgerWriteQueue = ledgerWriteQueue.then(run, run);
  return ledgerWriteQueue;
}

/** 只关心结果的调用方（year.ts 等）用这个；口径与 writeLedgerEx 完全一致 */
export async function writeLedger(
  data: Partial<LedgerState>,
  expectedRevision?: string,
): Promise<LedgerWriteResult> {
  return (await writeLedgerEx(data, expectedRevision)).result;
}

function auditPath(): string {
  return join(bookRoot(), "audit.json");
}

function parseAuditFile(raw: unknown): AuditEntry[] {
  return ((Array.isArray(raw) ? raw : (raw as { entries?: AuditEntry[] })?.entries || []) as AuditEntry[]).filter(
    (x) => x && x.id && x.action,
  );
}

/** 老版本把操作记录放在 data/audit.json（没有按台账分）。这里作为只读兜底，避免「一条都看不到」 */
function legacyAuditPaths(): string[] {
  const root = dataDir();
  if (!root) return [];
  const out: string[] = [];
  if (currentBookId() === "default") out.push(join(root, "audit.json"));
  return out;
}

/**
 * 操作记录文件「存在但读不出来」的标志。
 *
 * 为什么要单独标出来：`readAudit()` 读坏文件时返回 `[]`，而 `appendAudit` 是「读—改—写」，
 * 拿到 `[]` 就会把整份历史覆盖成刚写的这一条（实测 97 条 → 1 条）。
 * 写之前必须能区分「本来就没有记录」和「读不出来」。
 */
const auditBrokenByPath = new Map<string, boolean>();

/** 上一次当前台账读取是否损坏；事务内部直接用读取结果，不依赖此兼容状态。 */
export function auditUnreadable(): boolean {
  return auditBrokenByPath.get(auditPath()) ?? false;
}

interface AuditSnapshot {
  entries: AuditEntry[];
  unreadable: boolean;
}

async function readAuditSnapshot(): Promise<AuditSnapshot> {
  if (!persistOn()) return { entries: [], unreadable: false };
  await ensureDirs();
  const p = auditPath();
  if (existsSync(p)) {
    try {
      return { entries: parseAuditFile(JSON.parse(await readFile(p, "utf8"))), unreadable: false };
    } catch (err) {
      await logServer("error", "操作记录文件读取失败", { path: p, error: String(err) });
      return { entries: [], unreadable: true };
    }
  }
  // 没有本台账的记录文件时，回落到旧位置（只读）；下一次写入会并入新文件。
  for (const legacy of legacyAuditPaths()) {
    if (!existsSync(legacy)) continue;
    try {
      const entries = parseAuditFile(JSON.parse(await readFile(legacy, "utf8")));
      if (entries.length) {
        await logServer("info", "操作记录从旧位置读取", { legacy, count: entries.length });
        return { entries, unreadable: false };
      }
    } catch (err) {
      await logServer("error", "历史操作记录文件读取失败", { path: legacy, error: String(err) });
      return { entries: [], unreadable: true };
    }
  }
  return { entries: [], unreadable: false };
}

export async function readAudit(): Promise<AuditEntry[]> {
  const path = auditPath();
  const snapshot = await readAuditSnapshot();
  auditBrokenByPath.set(path, snapshot.unreadable);
  return snapshot.entries;
}

/** 仅由持有审计队列的操作调用，避免事务内部再次排队造成死锁。 */
async function writeAuditNow(entries: AuditEntry[]): Promise<AuditEntry[]> {
  if (!persistOn()) return entries;
  await ensureDirs();
  // 随机临时名 + 原子替换；保留上限触发时需可追溯。
  const MAX_AUDIT_ENTRIES = 2e4;
  if (entries.length > MAX_AUDIT_ENTRIES) {
    await logServer("warn", "操作记录超出上限，最老的记录将被丢弃", { count: entries.length, keep: MAX_AUDIT_ENTRIES });
    entries = entries.slice(0, MAX_AUDIT_ENTRIES);
  }
  await atomicWriteFile(auditPath(), JSON.stringify({ entries }, null, 2));
  return entries;
}

let auditQueue: Promise<unknown> = Promise.resolve();
function queueAudit<T>(task: () => Promise<T>): Promise<T> {
  // then 在调用方的台账上下文中注册，排队不改变 runWithBook 的 AsyncLocalStorage。
  const next = auditQueue.then(task, task);
  auditQueue = next.catch(() => {});
  return next;
}

/** 兼容整份写入入口；业务读改写必须使用 withAuditTransaction，不能在入队前读快照。 */
export function writeAudit(entries: AuditEntry[]): Promise<void> {
  return queueAudit(async () => { await writeAuditNow(entries); });
}

interface AuditTransaction {
  readonly entries: readonly AuditEntry[];
  readonly unreadable: boolean;
  append(row: Partial<AuditEntry>): Promise<AuditEntry>;
  replace(entries: AuditEntry[]): Promise<void>;
}

/**
 * 追加/修改/删除共用的读改写事务入口。回调内只使用 tx.append/replace，
 * 不调用排队版 appendAudit/writeAudit（嵌套等待会死锁）。
 * 每次写入成功后才更新事务内视图，DELETE 可先持久化留痕，再过滤目标。
 * 这里只保证进程内串行与每次原子写，不提供多次写入的自动回滚；
 * 后续写入失败时，先前已落盘的删除留痕仍保留。tx 仅在回调内使用并 await。
 */
export function withAuditTransaction<T>(fn: (tx: AuditTransaction) => Promise<T>): Promise<T> {
  return queueAudit(async () => {
    const snapshot = await readAuditSnapshot();
    auditBrokenByPath.set(auditPath(), snapshot.unreadable);
    let entries = snapshot.entries;
    const replace = async (next: AuditEntry[]): Promise<void> => {
      if (snapshot.unreadable) throw new Error("操作记录文件读取失败，已拒绝覆盖历史");
      entries = await writeAuditNow(next);
    };
    return fn({
      get entries() { return entries; },
      unreadable: snapshot.unreadable,
      replace,
      async append(row) {
        const entry = auditEntry(row);
        await replace([entry, ...entries]);
        return entry;
      },
    });
  });
}

function auditEntry(row: Partial<AuditEntry>): AuditEntry {
  return {
    id: row.id || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    at: row.at || new Date().toISOString(),
    userId: row.userId || "",
    userName: row.userName || "",
    action: row.action || "",
    detail: row.detail || "",
    module: row.module || "",
  };
}

export function appendAudit(row: Partial<AuditEntry>): Promise<AuditEntry> {
  return withAuditTransaction(async (tx) => {
    if (tx.unreadable) {
      // 兼容账户操作的尽力留痕语义；坏文件必须保持原状。
      await logServer("error", "操作记录写入被拒：文件读不出来", { path: auditPath() });
      return { ...auditEntry(row), id: row.id || "" };
    }
    return tx.append(row);
  });
}
/**
 * 备份保留策略（1.8.7）。
 *
 * 背景（A 组逐项测试报告第 46 项，实测复现）：`data/backups/` 只增不减 —— 日志有
 * `LOG_KEEP_DAYS`、操作记录有 2 万条上限，备份什么策略都没有，点几次「立即备份 Excel」
 * 就多几份，长期运行会把数据盘写满。
 *
 * 每本台账独立保留最近 N 份（默认 **30**，`BACKUP_KEEP` 可覆盖，1–1000，非法回落默认）；
 * 固定名「考勤表.xlsx」是对应台账的最新备份。旧版直接放在 backups 下的文件原样保留。
 * 删除范围用 `isManagedBackupFile` 卡死 —— 只删这个程序自己生成的名字形状，
 * 用户手放进 backups 目录的其它文件（自己的对账表等）一个都不动。
 */
export const DEFAULT_BACKUP_KEEP = 30;

export function backupKeepCount(): number {
  const raw = Number(process.env.BACKUP_KEEP);
  if (!Number.isFinite(raw) || raw < 1) return DEFAULT_BACKUP_KEEP;
  return Math.min(Math.floor(raw), 1000);
}

const LATEST_BACKUP = "考勤表.xlsx";

function backupDir(bookId: string): string {
  return join(dataDir(), "backups", safeBookId(bookId));
}

/** 识别旧版和当前格式，但清理范围只在指定台账的新目录内。 */
export function isManagedBackupFile(name: string): boolean {
  return name === LATEST_BACKUP || /^\d{8}_\d{6}(?:_\d{3}_\d{8})?_考勤表\.xlsx$/.test(name);
}

/** 按保留份数清理旧备份，返回删掉的份数。只删自己生成的时间戳备份，固定名不动。 */
export async function pruneBackups(bookId: string, keep = backupKeepCount(), justSaved = ""): Promise<number> {
  if (!persistOn()) return 0;
  const dir = backupDir(bookId);
  const files = (await listDirSafe(dir)).filter((f) => isManagedBackupFile(f) && f !== LATEST_BACKUP);
  if (files.length <= keep) return 0;
  // 文件名按时间与同毫秒序号排序；时钟倒调也保留刚保存且即将返回给用户的那一份。
  const doomed = files.sort().filter((name) => name !== justSaved).slice(0, files.length - keep);
  let removed = 0;
  for (const f of doomed) {
    try {
      await rm(join(dir, f), { force: true });
      removed += 1;
    } catch (err) {
      await logServer("warn", "旧备份删除失败", { file: f, error: String(err) });
    }
  }
  if (removed) await logServer("info", "备份保留策略：清理旧备份", { removed, keep });
  return removed;
}

const backupQueues = new Map<string, Promise<unknown>>();

async function availableBackupName(dir: string, at: Date): Promise<string> {
  const pad = (n: number, width = 2) => String(n).padStart(width, "0");
  const stamp = `${at.getFullYear()}${pad(at.getMonth() + 1)}${pad(at.getDate())}_${pad(at.getHours())}${pad(at.getMinutes())}${pad(at.getSeconds())}_${pad(at.getMilliseconds(), 3)}`;
  const prefix = `${stamp}_`;
  const existing = (await listDirSafe(dir)).filter((name) => name.startsWith(prefix) && isManagedBackupFile(name));
  const after = existing.reduce((next, name) => Math.max(next, Number(name.slice(prefix.length, prefix.length + 8)) + 1), 0);
  return `${prefix}${pad(after, 8)}_${LATEST_BACKUP}`;
}

export async function saveBackup(buf: Buffer, bookId: string, at?: Date): Promise<{ filename: string; path: string } | null> {
  if (!persistOn()) return null;
  const id = safeBookId(bookId);
  const dir = backupDir(id);
  if (buf.length === 0) {
    await logServer("warn", "备份写入被拒：内容为 0 字节", { bookId: id });
    return null;
  }
  const write = async () => {
    await mkdir(dir, { recursive: true });
    const filename = await availableBackupName(dir, at || new Date());
    // 先保存可恢复的历史文件，再更新本册最新备份。
    await atomicWriteFile(join(dir, filename), buf);
    await atomicWriteFile(join(dir, LATEST_BACKUP), buf);
    await pruneBackups(id, backupKeepCount(), filename);
    return { filename, path: `data/backups/${id}/${filename}` };
  };
  const previous = backupQueues.get(dir) || Promise.resolve();
  const next = previous.then(write, write);
  backupQueues.set(dir, next);
  try {
    return await next;
  } finally {
    if (backupQueues.get(dir) === next) backupQueues.delete(dir);
  }
}
export async function listBookIds(): Promise<string[]> {
  const dir = join(dataDir(), "books");
  if (!dir || !existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of await listDirSafe(dir)) {
    if (name.startsWith(".")) continue;
    const p = join(dir, name);
    if (existsSync(join(p, "ledger.json")) || existsSync(join(p, "book.json"))) out.push(name);
  }
  return out;
}

export interface BookMeta {
  id: string;
  name: string;
  ownerId?: string;
}

export async function readBookMeta(id: string): Promise<BookMeta | null> {
  const p = join(dataDir(), "books", safeBookId(id), "book.json");
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(await readFile(p, "utf8"));
  } catch {
    return null;
  }
}

export async function writeBookMeta(book: BookMeta): Promise<void> {
  const root = dataDir();
  if (!root) return;
  const dir = join(root, "books", safeBookId(book.id));
  await mkdir(dir, { recursive: true });
  await writeFile(
    join(dir, "book.json"),
    JSON.stringify({ id: book.id, name: book.name, ownerId: book.ownerId || "" }, null, 2),
    "utf8",
  );
}

export async function removeBookDir(id: string): Promise<void> {
  const sid = safeBookId(id);
  if (sid === "default") return;
  const dir = join(dataDir(), "books", sid);
  if (existsSync(dir)) await rm(dir, { recursive: true, force: true });
  // 这本台账自己的影像目录也要删掉，否则「删了台账但证件照还在」
  const assets = photosRoot();
  if (assets) {
    const assetsDir = join(assets, sid);
    if (existsSync(assetsDir)) await rm(assetsDir, { recursive: true, force: true });
  }
}

export async function readVersionText(): Promise<string> {
  // 只读程序目录内的 VERSION.txt；data/ 里的旧文件不再读取（防旧版本号带偏）
  const candidates = [join(process.cwd(), "VERSION.txt"), "/app/VERSION.txt"];
  for (const p of candidates)
    try {
      if (!existsSync(p)) continue;
      if (!statSync(p).isFile()) continue;
      return await readFile(p, "utf8");
    } catch {}
  return "";
}
