import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveTenant, type Tenant } from "./accounts.server";
import { readBookCredentials } from "./assets.server";
import { indexPeopleByName } from "./attendance-summary";
import { appendAudit, ledgerRevision, ledgerRevisionValue, readStoredLedger } from "./nas-fs.server";
import { atomicWriteFile, dataDir, persistOn, runWithBook, safeBookId } from "./paths.server";
import { workerAttendance } from "./query-data";
import type { Person } from "./types";
import { nameKey } from "./receiver";
import { checkSameOrigin } from "./same-origin";

export type LookupKind = "ic" | "kq";
type Grant = { book: string; identities: string[] };
type Config = Record<LookupKind, Grant | null> & { revision: string };
const configFile = () => join(dataDir(), "accounts", "self-service.json");
const tooOften = "查询次数过多，请稍后再试。";
const noMatch = "无法核对身份，请检查姓名与身份证后四位，或联系管理员。";
const unavailable = "此查询暂未开放，请联系管理员。";

export function reply(data: object, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
const fail = (error: string, status: number) => reply({ error }, status);

async function config(): Promise<Config> {
  let text: string;
  try {
    text = await readFile(configFile(), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return { ic: null, kq: null, revision: "" };
    throw e;
  }
  const c = JSON.parse(text);
  if (!c || typeof c.revision !== "string" || !c.revision ||
      ![c.ic, c.kq].every((v) => v === null || (typeof v?.book === "string" && v.book &&
        safeBookId(v.book) === v.book && Array.isArray(v.identities) && v.identities.every((id: unknown) => typeof id === "string" && /^[a-f0-9]{64}$/.test(id))))) throw new Error("查询设置损坏");
  return { revision: c.revision, ic: c.ic, kq: c.kq };
}

export function validSource(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  return (!site || site === "same-origin") && request.headers.get("x-self-service") === "1" &&
    checkSameOrigin(request.headers);
}

async function readInput(request: Request): Promise<Record<string, unknown> | Response> {
  if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") ?? "")) return fail("请求格式不正确", 400);
  const limit = 1024;
  if (Number(request.headers.get("content-length")) > limit) return fail("输入过长", 413);
  try {
    const reader = request.body?.getReader();
    if (!reader) return fail("请填写信息", 400);
    const bytes = new Uint8Array(limit);
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.byteLength > limit) {
        await reader.cancel();
        return fail("输入过长", 413);
      }
      bytes.set(value, size);
      size += value.byteLength;
    }
    const input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
    if (input && typeof input === "object" && !Array.isArray(input)) return input;
  } catch { /* 不回显姓名、证号或解析异常 */ }
  return fail("输入格式不正确", 400);
}

function cardNumber(person: Person) {
  return typeof person.idCard === "string" ? person.idCard.trim().toUpperCase() : "";
}

function identity(person: Person) {
  const card = cardNumber(person);
  if (typeof person.id !== "string" || !person.id.trim() || !/^(?:\d{15}|\d{17}[\dX])$/.test(card)) return "";
  return createHash("sha256").update(JSON.stringify([person.id, nameKey(person.name), card])).digest("hex");
}

async function roster() {
  const data = await readStoredLedger();
  if (data.unreadable) throw new Error("台账不可读");
  const people = data.people ?? [];
  const ids = Array.from(indexPeopleByName(people).values(), (p) => p ? identity(p) : "").filter(Boolean).sort();
  return { ids, total: people.length, stamp: createHash("sha256").update(JSON.stringify(ids)).digest("hex") };
}

async function adminView(c: Config, tenant: Tenant) {
  const list = await roster().catch(() => null);
  const describe = (grant: Grant | null) => !grant ? null : {
    current: grant.book === tenant.bookId,
    book: tenant.all.books.find((b) => b.id === grant.book)?.name || "台账已移除",
    otherBook: grant.book !== tenant.bookId && tenant.all.books.some(b => b.id === grant.book),
    changed: !!list && grant.book === tenant.bookId && JSON.stringify(grant.identities) !== JSON.stringify(list.ids),
  };
  return reply({ revision: c.revision, book: tenant.book?.name, ic: describe(c.ic), kq: describe(c.kq),
    eligible: list?.ids.length, total: list?.total, stamp: list?.stamp });
}

export async function readLookupSettings(tenant: Tenant): Promise<Response> {
  if (!persistOn() || tenant.user?.role !== "admin" || !tenant.book) return fail("仅管理员可管理手机查询", 403);
  return adminView(await config(), tenant);
}

let updates = Promise.resolve();
export async function writeLookupSettings(request: Request, tenant: Tenant): Promise<Response> {
  if (!persistOn() || tenant.user?.role !== "admin" || !tenant.book) return fail("仅管理员可管理手机查询", 403);
  if (request.headers.get("x-expected-book") !== tenant.bookId ||
      request.headers.get("x-expected-user") !== tenant.user.id) return fail("请在原台账刷新后再操作", 403);
  const input = await readInput(request);
  if (input instanceof Response) return input;
  const { kind, enabled, revision } = input;
  if ((kind !== "ic" && kind !== "kq") || typeof enabled !== "boolean") return fail("设置不正确", 400);
  const admin = tenant.user;
  const next = updates.then(async () => {
    const c = await config();
    if (c.revision !== revision) return fail("查询设置已变化，请刷新后核对", 409);
    const previous = c[kind];
    if (enabled && previous && previous.book !== tenant.bookId) return fail("请先关闭原台账的入口", 409);
    if (!enabled && previous && previous.book !== tenant.bookId && tenant.all.books.some(b => b.id === previous.book))
      return fail("请先切换到已开启查询的台账", 409);
    const list = enabled ? await roster() : null;
    if (list && (!list.ids.length || list.stamp !== input.stamp)) return fail("可查询名单已变化或为空，请刷新后核对", 409);
    const grant = list ? { book: tenant.bookId, identities: list.ids } : null;
    const updated = { ...c, [kind]: grant, revision: randomUUID() };
    const log = () => appendAudit({ userId: admin.id, userName: admin.name, module: "设置",
      action: (enabled ? (previous ? "重新授权" : "授权") : "关闭") + (kind === "ic" ? "证件查询" : "考勤查询"),
      detail: "手机自助查询 /" + kind + (list ? "，核对名单 " + list.ids.length + " 人" : "") });
    if (enabled && !(await log()).id) return fail("无法记录授权，入口未变更", 503);
    await atomicWriteFile(configFile(), JSON.stringify(updated));
    if (!enabled && !(await log().catch(() => null))?.id) return fail("已关闭入口，但未能写入操作记录，请刷新核对", 503);
    return adminView(updated, tenant);
  });
  updates = next.then(() => {}, () => {});
  return next;
}

// 两个入口共用失败次数，不因切换入口或更换设备而绕过。只保留姓名摘要，窗口结束即清理。
const failures = new Map<string, { count: number; until: number }>();
let windowEnd = 0;
let requests = 0;
let active = 0;
function reserveAttempt(key: string) {
  const now = Date.now();
  for (const [id, state] of failures) if (state.until <= now) failures.delete(id);
  const state = failures.get(key) ?? { count: 0, until: now + 10 * 60_000 };
  if (state.count >= 5) return false;
  state.count++;
  failures.set(key, state);
  return true;
}

/** 独立只读门禁。只用管理员绑定的册，不接受请求指定人员 ID、册号、照片种类或字段。 */
export async function selfLookup(request: Request, kind: LookupKind): Promise<Response> {
  if (!persistOn()) return fail(unavailable, 403);
  if (!validSource(request)) return fail("请从查询页面提交", 403);
  if (Date.now() >= windowEnd) { windowEnd = Date.now() + 60_000; requests = 0; }
  if (++requests > 120 || active >= 6) return fail(tooOften, 429);
  active++;
  try {
    const c = await config();
    const grant = c[kind];
    if (!grant) return fail(unavailable, 403);
    const book = grant.book;
    const input = await readInput(request);
    if (input instanceof Response) return input;
    const name = typeof input.name === "string" ? nameKey(input.name) : "";
    const tail = typeof input.tail === "string" ? input.tail.trim().toUpperCase() : "";
    if (!name || name.length > 60 || /[\x00-\x1f]/.test(name) || !/^\d{3}[\dX]$/.test(tail)) return fail(noMatch, 400);
    const key = createHash("sha256").update(JSON.stringify([book, name])).digest("hex");
    if (!reserveAttempt(key)) return fail(tooOften, 429);
    // 仅核实该册仍存在。此处不继承浏览器的后台登录态或默认台账。
    const accounts = await resolveTenant(new Request(request.url));
    if (accounts.broken || accounts.needSetup || !accounts.all.books.some((b) => b.id === book)) return fail(unavailable, 403);
    return await runWithBook(book, async () => {
      const data = await readStoredLedger();
      if (data.unreadable) return fail("暂时无法读取，请稍后再试。", 503);
      const people = data.people ?? [];
      const person = indexPeopleByName(people).get(name);
      if (!person || !grant.identities.includes(identity(person)) || !cardNumber(person).endsWith(tail)) return fail(noMatch, 403);
      failures.delete(key);
      const result = kind === "ic"
        ? await readBookCredentials(name, people.map((p) => nameKey(p.name)))
        : workerAttendance(name, data.attendance ?? []);
      if (!result) return fail(noMatch, 403);
      const audit = await appendAudit({ userName: "手机自助查询", action: kind === "ic" ? "查看证件" : "查看考勤",
        module: "查询", detail: "身份核对通过" });
      if (!audit.id) return fail("暂时无法查询，请联系管理员。", 503);
      if (await ledgerRevision() !== ledgerRevisionValue(data)) return fail("台账已变化，请重新查询。", 409);
      if ((await config()).revision !== c.revision) return fail("入口设置已变化，请重新查询。", 409);
      return reply({ name, ...result });
    });
  } catch {
    return fail("暂时无法查询，请稍后再试。", 503);
  } finally {
    active--;
  }
}
