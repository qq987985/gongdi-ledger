import * as React from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { FilePick } from "~/components/file-pick";
import { PaymentImportPreview } from "~/components/payment-import-preview";
import { planPaymentImport, paymentImportSummary, type PaymentImportMode } from "~/lib/payment-import";
import {
  duplicateNotice,
  findDuplicatePayments,
  mergeContracts,
  mergeExpenses,
  mergePayments,
  parseAttendanceSheet,
  parseContractWorkbook,
  parseExpenseSheet,
  parseFullAttendanceWorkbook,
  parseInsuranceMembersSheet,
  inspectPaymentSheet,
  parsePeopleSheet,
  planAttendanceImport,
} from "~/lib/excel";
import { uid } from "~/lib/utils";
// 只读账号的写入兜底（工作包 C）：7 个导入入口（人员/考勤/发放/报销/合同/保险人员/整本）写的是
// 整本台账（服务端 ledger.manage），而页面门槛只有 import.use —— 账号只勾了「导入」时界面会弹
// 「导入完成」而服务端 403（与 A17 同一类假成功）。守卫的唯一实现是 lib/readonly.ts 的 blockedImport。
import { blockedImport } from "~/lib/readonly";
// 姓名比较键的唯一实现（A-1）：导入时按姓名匹配人员/考勤，比较两侧都要 trim
import { nameKey } from "~/lib/receiver";
import { useApp } from "~/lib/store";
import { ledgerContextSnapshot, subscribeLedgerContext } from "~/lib/nas-sync";
import type { AttendanceRow, Expense, InsuranceMember, Payment, Person } from "~/lib/types";

type ImportMode = "add" | "replace";

function ExcelBtn({ label, onFile }: { label: string; onFile: (f: File) => void }) {
  return (
    <label className="btn inline-flex cursor-pointer items-center rounded-sm border border-line text-xs hover:bg-accent-soft">
      {label}
      <input
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          // 只读 / 缺 import.use：连确认框都不弹，直接说明原因（写盘前拦截的唯一实现）
          if (blockedImport()) return;
          if (confirm(`确认上传「${f.name}」？`)) onFile(f);
        }}
      />
    </label>
  );
}

export function TplLink({ href, filename, label = "下载模板" }: { href: string; filename: string; label?: string }) {
  return (
    <a className="btn inline-flex items-center rounded-sm border border-line text-xs hover:bg-accent-soft" href={href} download={filename}>
      {label}
    </a>
  );
}

/* ───────────── 人员导入 ───────────── */
export function PeopleImport() {
  const store = useApp();
  const [mode, setMode] = React.useState<ImportMode>("add");
  const [conflicts, setConflicts] = React.useState<{ incoming: Person; existing: Person; action: "skip" | "overwrite" }[]>([]);
  const [fresh, setFresh] = React.useState<Person[]>([]);
  async function onFile(file: File) {
    if (!file) return;
    // 导入写的是整本台账（服务端 ledger.manage）：只读/缺权限在这里就拦下、不许再写盘。
    // 判据与文案的唯一实现是 lib/readonly.ts 的 blockedImport（别在每个入口各写一段）
    if (blockedImport()) return;
    const rows = parsePeopleSheet(await file.arrayBuffer());
    const byName = Object.fromEntries(store.people.map((p) => [p.name, p]));
    const c: { incoming: Person; existing: Person; action: "skip" | "overwrite" }[] = [];
    const f: Person[] = [];
    const seen = new Set<string>(); // 文件内重名：同名只留第一行，后面的按重复处理，避免同名档案
    for (const row of rows) {
      const ex = byName[row.name];
      const dupInFile = seen.has(row.name);
      seen.add(row.name);
      if (!ex && !dupInFile) f.push(row);
      else if (!ex && dupInFile) c.push({ incoming: row, existing: row, action: "skip" });
      else c.push({ incoming: row, existing: ex, action: "skip" });
    }
    setFresh(f);
    setConflicts(c);
    toast.message(`解析到 ${rows.length} 人：新增 ${f.length}，重复 ${c.length}${c.some((x) => x.incoming === x.existing) ? "（含文件内重名）" : ""}`);
  }
  function apply() {
    let people = store.people.slice();
    if (mode === "replace") {
      // 替换模式：只保留不在导入列表中的原有人员，然后全部重新导入
      const incomingNames = new Set([...fresh.map((p) => nameKey(p.name)), ...conflicts.filter((c) => c.action === "overwrite").map((c) => nameKey(c.incoming.name))]);
      people = people.filter((p) => !incomingNames.has(nameKey(p.name)));
    }
    for (const p of fresh) people.push({ ...p, id: uid() });
    for (const c of conflicts)
      if (c.action === "overwrite") people = people.map((x) => (nameKey(x.name) === nameKey(c.existing.name) ? { ...c.incoming, id: x.id } : x));
    store.replacePeople(people);
    toast.success(mode === "replace" ? "人员已替换导入" : "人员导入完成");
    setConflicts([]);
    setFresh([]);
  }
  return (
    <>
      <ExcelBtn label="导入人员" onFile={onFile} />
      {fresh.length || conflicts.length ? (
        <section className="basis-full mt-3 rounded-xl border border-line bg-surface p-4">
          <h2 className="font-semibold">人员导入确认</h2>
          <p className="mt-1 text-sm text-muted">
            新增 {fresh.length} 人，重复 {conflicts.length} 人。
            {mode === "replace" ? "替换模式：会清空原有重复人员后重新导入。" : "增加模式：在现有人员基础上追加。"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="people-mode" checked={mode === "add"} onChange={() => setMode("add")} /> 增加
            </label>
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="people-mode" checked={mode === "replace"} onChange={() => setMode("replace")} /> 替换
            </label>
          </div>
          {conflicts.length > 0 ? (
            <>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setConflicts((cs) => cs.map((c) => ({ ...c, action: "skip" })))}>
                  全部跳过
                </Button>
                <Button variant="outline" size="sm" onClick={() => setConflicts((cs) => cs.map((c) => ({ ...c, action: "overwrite" })))}>
                  全部覆盖
                </Button>
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {conflicts.map((c, i) => (
                  <li key={c.existing.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line px-3 py-2">
                    <span>
                      {c.incoming.name} · 现有 {c.existing.team || "空"} → 导入 {c.incoming.team || "空"}
                    </span>
                    <select
                      className="field-select h-9"
                      value={c.action}
                      onChange={(e) =>
                        setConflicts((cs) => {
                          const n = cs.slice();
                          n[i] = { ...n[i], action: e.target.value as "skip" | "overwrite" };
                          return n;
                        })
                      }
                    >
                      <option value="skip">跳过</option>
                      <option value="overwrite">覆盖</option>
                    </select>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <Button className="mt-4" onClick={apply}>
            确认导入
          </Button>
        </section>
      ) : null}
    </>
  );
}

/* ───────────── 考勤导入 ───────────── */
export function AttendanceImport() {
  const store = useApp();
  const [mode, setMode] = React.useState<ImportMode>("add");
  const [preview, setPreview] = React.useState<{
    fileName: string;
    rows: AttendanceRow[];
    targetYear: number;
    targetMonth: number;
    keepMonths: boolean;
    conflicts: { name: string; existing: AttendanceRow; incoming: AttendanceRow }[];
  } | null>(null);
  async function onFile(file: File) {
    if (!file) return;
    // 导入写的是整本台账（服务端 ledger.manage）：只读/缺权限在这里就拦下、不许再写盘。
    // 判据与文案的唯一实现是 lib/readonly.ts 的 blockedImport（别在每个入口各写一段）
    if (blockedImport()) return;
    const rows = parseAttendanceSheet(await file.arrayBuffer(), store.year);
    if (!rows.length) {
      toast.error("没有读到考勤行。模板列：姓名、出勤天数、加班小时、补助、扣款。");
      return;
    }
    const months = [...new Set(rows.map((r) => r.month).filter(Boolean))];
    const years = [...new Set(rows.map((r) => r.year).filter(Boolean))];
    // 行内带年份（如"2025年3月考勤"）时按行内年导入；单年文件预选该年
    const targetYear = years.length === 1 ? years[0] : store.year;
    const targetMonth = store.year === new Date().getFullYear() ? new Date().getMonth() + 1 : 1;
    const keepMonths = months.length > 1;

    // 检测冲突：按 姓名+年+月，不能只按姓名（同一人的其它月份也得导入）
    const conflicts: { name: string; existing: AttendanceRow; incoming: AttendanceRow }[] = [];
    for (const p of planAttendanceImport(rows, store.attendance, targetYear, targetMonth, keepMonths)) {
      if (!p.conflict) continue;
      const ex = store.attendance.find((a) => a.year === p.year && a.month === p.month && nameKey(a.name) === nameKey(p.row.name));
      if (ex) conflicts.push({ name: p.row.name, existing: ex, incoming: p.row });
    }

    setPreview({
      fileName: file.name,
      rows,
      targetYear,
      targetMonth,
      keepMonths,
      conflicts,
    });
  }
  function apply() {
    if (!preview) return;
    const { rows, targetYear, targetMonth, keepMonths } = preview;
    if (!targetYear || targetYear < 2e3) {
      toast.error("请选择导入到哪一年");
      return;
    }
    if (!keepMonths && !targetMonth) {
      toast.error("请选择导入到哪一个月");
      return;
    }

    // 替换模式下同名同月用导入值覆盖；增加模式按 姓名+年+月 跳过冲突行（保留原有），
    // 不能只按姓名跳过 —— 那样同一人的其它月份会跟着整人丢掉
    const plan = planAttendanceImport(rows, store.attendance, targetYear, targetMonth, keepMonths);
    const mapped = plan
      .filter((p) => mode === "replace" || !p.conflict)
      .map((p) => ({
        ...p.row,
        id: uid(),
        year: p.year,
        month: p.month,
        team: p.row.team || store.people.find((x) => nameKey(x.name) === nameKey(p.row.name))?.team || "",
      }));

    // 行内年份可能跨年，全部展开后再写入
    const allYears = [...new Set([...mapped.map((r) => r.year), targetYear])];
    for (const y of allYears) store.addYear(y);
    let att = store.attendance;

    if (mode === "replace") {
      // 替换模式：删除同月所有原有记录，只保留导入的
      const importNames = new Set(mapped.map((r) => r.name));
      const importMonths = new Set(mapped.map((r) => `${r.year}-${r.month}`));
      att = att.filter((a) => !(importMonths.has(`${a.year}-${a.month}`) && importNames.has(a.name)));
    }

    att = [...att, ...mapped];
    store.replaceAttendance(att);
    store.setYear(targetYear);
    toast.success(`已导入 ${mapped.length} 条${mode === "replace" ? "（替换模式）" : ""}`);
    setPreview(null);
  }
  return (
    <>
      <ExcelBtn label="导入考勤" onFile={onFile} />
      {preview ? (
        <section className="basis-full mt-3 rounded-xl border border-accent bg-surface p-4">
          <h2 className="font-semibold">确认考勤导入</h2>
          <p className="mt-1 text-sm text-muted">
            {preview.fileName} · {preview.rows.length} 条
            {preview.conflicts.length > 0 ? ` · 冲突 ${preview.conflicts.length} 人` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="att-mode" checked={mode === "add"} onChange={() => setMode("add")} /> 增加
            </label>
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="att-mode" checked={mode === "replace"} onChange={() => setMode("replace")} /> 替换
            </label>
          </div>
          <p className="mt-2 text-xs text-muted">
            {mode === "replace" ? "替换模式：同名同月原有记录会被删除，只保留导入的。" : "增加模式：在现有考勤基础上追加，同名同月会冲突。"}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="text-xs text-muted">导入到哪一年</span>
              <Input className="mt-1" type="number" value={preview.targetYear} onChange={(e) => setPreview({ ...preview, targetYear: Number(e.target.value) })} />
            </label>
            <label className="text-sm">
              <span className="text-xs text-muted">导入到哪一个月</span>
              <select className="field-select mt-1 w-full" value={preview.targetMonth} disabled={preview.keepMonths} onChange={(e) => setPreview({ ...preview, targetMonth: Number(e.target.value) })}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option value={m} key={m}>{m} 月</option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={preview.keepMonths} onChange={(e) => setPreview({ ...preview, keepMonths: e.target.checked })} />
            表里有多个月份时，按原月份分别写入
          </label>
          {preview.conflicts.length > 0 ? (
            <div className="mt-3 rounded-md border border-warn bg-warn-bg p-3 text-sm">
              <p className="font-medium">以下人员在该月已有考勤记录，导入时会{mode === "replace" ? "被替换" : "冲突跳过"}：</p>
              <p className="mt-1 text-muted">{preview.conflicts.map((c) => `${c.name}（${c.existing.year}-${c.existing.month}）`).join("、")}</p>
            </div>
          ) : null}
          <div className="mt-4 flex gap-2">
            <Button onClick={apply}>确认导入</Button>
            <Button variant="outline" onClick={() => setPreview(null)}>取消</Button>
          </div>
        </section>
      ) : null}
    </>
  );
}

/* ───────────── 发放导入 ───────────── */
export function PaymentImport() {
  const store = useApp();
  const context = React.useSyncExternalStore(subscribeLedgerContext, ledgerContextSnapshot, () => null);
  const [mode, setMode] = React.useState<PaymentImportMode>("add");
  const [preview, setPreview] = React.useState<{ rows: Payment[]; base: Payment[]; context: string; fileName: string; request: number } | null>(null);
  const loading = React.useRef(0);
  const dupNotice = duplicateNotice(findDuplicatePayments(store.payments), "发放记录");
  async function onFile(file: File) {
    if (blockedImport()) return;
    const origin = ledgerContextSnapshot();
    if (origin === null) { toast.error("台账正在切换或尚未就绪，请稍后再导入"); return; }
    const request = ++loading.current;
    const base = useApp.getState().payments;
    setPreview(null);
    try {
      const { rows, errors } = inspectPaymentSheet(await file.arrayBuffer());
      if (request !== loading.current) return;
      if (base !== useApp.getState().payments || origin !== ledgerContextSnapshot()) { toast.error("读取文件期间发放数据或台账已改变，请重新选择文件"); return; }
      if (errors.length) { toast.error(`${errors.slice(0, 3).join("\n")}${errors.length > 3 ? `\n另有 ${errors.length - 3} 项错误` : ""}；原有记录未改动`); return; }
      if (!rows.length) { toast.error("没有读到发放记录"); return; }
      setMode("add");
      setPreview({ rows, base, context: origin, fileName: file.name, request });
    } catch {
      if (request === loading.current) toast.error("无法读取 Excel 文件，请检查格式后重试；原有记录未改动");
    }
  }
  const plan = preview ? planPaymentImport(preview.base, preview.rows, mode) : null;
  function apply() {
    if (!preview || blockedImport()) return;
    const current = useApp.getState().payments;
    if (current !== preview.base || preview.context !== ledgerContextSnapshot()) { toast.error("预览后发放数据或台账已改变，请重新选择文件"); return; }
    const result = planPaymentImport(current, preview.rows, mode);
    if (result.errors.length) { toast.error(result.errors[0]); return; }
    if (mode === "replaceAll" && !confirm(`全部替换当前台账所有年份的发放记录？\n原有 ${current.length} 条 → 文件 ${preview.rows.length} 条。\n不在文件中的 ${result.removed} 条原记录将删除，此操作不受页面筛选限制。`)) return;
    // 确认时再次取当前快照；预览不能把新录入或切册后的数据覆盖掉。
    if (useApp.getState().payments !== current || preview.context !== ledgerContextSnapshot() || blockedImport()) return;
    const summary = paymentImportSummary(result, mode);
    store.replacePayments(result.rows, summary);
    toast.success(`${summary}；已载入，服务器保存状态请看同步提示`);
    setPreview(null);
  }
  return (
    <>
      <ExcelBtn label="导入发放" onFile={onFile} />
      {dupNotice ? <p className="basis-full mt-2 text-xs text-warn">{dupNotice}</p> : null}
      {preview && plan ? <PaymentImportPreview key={preview.request} fileName={preview.fileName} rows={preview.rows}
        existing={preview.base} mode={mode} plan={plan} stale={preview.base !== store.payments || preview.context !== context}
        onMode={setMode} onApply={apply} onCancel={() => { loading.current++; setPreview(null); }} /> : null}
    </>
  );
}

/* ───────────── 合同导入 ───────────── */
export function ContractImport() {
  const store = useApp();
  const [mode, setMode] = React.useState<ImportMode>("add");
  const [preview, setPreview] = React.useState<{ contracts: any[]; entries: any[]; conflicts: any[]; fileName: string } | null>(null);
  async function onFile(file: File) {
    if (!file) return;
    // 导入写的是整本台账（服务端 ledger.manage）：只读/缺权限在这里就拦下、不许再写盘。
    // 判据与文案的唯一实现是 lib/readonly.ts 的 blockedImport（别在每个入口各写一段）
    if (blockedImport()) return;
    const parsed = parseContractWorkbook(await file.arrayBuffer());
    if (!parsed.contracts.length) {
      toast.error("没有读到合同。需要「项目名称」列。");
      return;
    }
    // 检测冲突
    const conflicts: any[] = [];
    for (const c of parsed.contracts) {
      const ex = store.contracts.find((x) => x.year === c.year && x.name === c.name && x.code === c.code);
      if (ex) conflicts.push({ incoming: c, existing: ex });
    }
    setPreview({ contracts: parsed.contracts, entries: parsed.entries, conflicts, fileName: file.name });
  }
  function apply() {
    if (!preview) return;
    const { contracts, entries, conflicts } = preview;
    const skipIds = new Set(conflicts.map((c) => c.existing.id));

    let keep = store.contracts.slice();
    let keepE = store.contractEntries.slice();

    if (mode === "replace") {
      // 替换模式：删除冲突的合同和对应条目，然后导入新的
      keep = keep.filter((c) => !skipIds.has(c.id));
      keepE = keepE.filter((e) => !skipIds.has(e.contractId));
    }

    // 去重键（年份+项目号+项目名称）只有 excel/contracts.ts 的 mergeContracts 一处实现：
    // 替换模式下冲突项已先删掉，这里合并进来的就是全部；增加模式下同键自动跳过
    const merged = mergeContracts(keep, keepE, contracts, entries);
    store.replaceContracts(merged.contracts, merged.entries);
    toast.success(
      mode === "replace"
        ? `导入合同 ${merged.added} 个，替换冲突 ${conflicts.length} 个`
        : `导入合同 ${merged.added} 个，跳过重复 ${merged.skipped} 个`,
    );
    setPreview(null);
  }
  return (
    <>
      <ExcelBtn label="导入合同" onFile={onFile} />
      {preview ? (
        <section className="basis-full mt-3 rounded-xl border border-accent bg-surface p-4">
          <h2 className="font-semibold">合同导入确认</h2>
          <p className="mt-1 text-sm text-muted">
            {preview.fileName} · {preview.contracts.length} 个合同
            {preview.conflicts.length > 0 ? ` · 冲突 ${preview.conflicts.length} 个` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="contract-mode" checked={mode === "add"} onChange={() => setMode("add")} /> 增加
            </label>
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="contract-mode" checked={mode === "replace"} onChange={() => setMode("replace")} /> 替换
            </label>
          </div>
          <p className="mt-2 text-xs text-muted">
            {mode === "replace" ? "替换模式：同名同年的冲突合同会被删除后重新导入。" : "增加模式：跳过已有合同，只导入新的。"}
          </p>
          {preview.conflicts.length > 0 ? (
            <div className="mt-3 rounded-md border border-warn bg-warn-bg p-3 text-sm">
              <p className="font-medium">以下合同已存在，导入时会{mode === "replace" ? "被替换" : "跳过"}：</p>
              <ul className="mt-1 text-muted">
                {preview.conflicts.map((c) => (
                  <li key={c.existing.id}>{c.incoming.year} {c.incoming.name}（{c.incoming.code}）</li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="mt-4 flex gap-2">
            <Button onClick={apply}>确认导入</Button>
            <Button variant="outline" onClick={() => setPreview(null)}>取消</Button>
          </div>
        </section>
      ) : null}
    </>
  );
}

/* ───────────── 报销导入 ───────────── */
export function ExpenseImport() {
  const store = useApp();
  const [mode, setMode] = React.useState<ImportMode>("add");
  const [preview, setPreview] = React.useState<{ rows: Expense[]; fileName: string; context: string; skipped: number } | null>(null);
  const [error, setError] = React.useState("");
  const selection = React.useRef(0);
  const context = React.useSyncExternalStore(subscribeLedgerContext, ledgerContextSnapshot, () => null);
  React.useEffect(() => {
    setPreview(null);
    setError("");
  }, [context]);

  async function onFile(file: File) {
    if (!file) return;
    if (blockedImport()) return;
    const snapshot = ledgerContextSnapshot();
    if (snapshot === null) { toast.error("台账正在加载，请稍后重试"); return; }
    const request = ++selection.current;
    setPreview(null);
    setError("");
    setMode("add");
    try {
      const bytes = await file.arrayBuffer();
      if (request !== selection.current || ledgerContextSnapshot() !== snapshot) return;
      const current = useApp.getState();
      const rows = parseExpenseSheet(bytes, current.year);
      if (!rows.length) { setError("没有读到报销明细，请检查文件内容。"); return; }
      const { skipped } = mergeExpenses(current.expenses || [], rows);
      setPreview({ rows, fileName: file.name, context: snapshot, skipped });
    } catch (cause) {
      if (request !== selection.current || ledgerContextSnapshot() !== snapshot) return;
      setError(cause instanceof Error ? cause.message : "无法读取报销表，请检查文件格式。");
    }
  }
  const staged = preview && preview.context === context ? preview : null;
  function apply() {
    if (!staged || blockedImport()) return;
    if (ledgerContextSnapshot() !== staged.context) { setPreview(null); toast.error("台账已变更，请重新选择报销文件"); return; }
    const existing = useApp.getState().expenses || [];
    if (mode === "replace") {
      if (!confirm(`用文件中的 ${staged.rows.length} 条覆盖本台账全部年份的 ${existing.length} 条报销？Excel 无法恢复原收款批次和影像关联。`)) return;
      const rows = staged.rows.map((row) => row.id ? row : { ...row, id: uid() });
      store.replaceExpenses(rows);
      toast.success(`已替换为 ${rows.length} 条报销`);
    } else {
      const { merged, added, skipped } = mergeExpenses(existing, staged.rows);
      if (added) store.replaceExpenses(merged);
      toast.success(`已追加 ${added} 条报销${skipped ? `，跳过 ${skipped} 条重复` : ""}`);
    }
    setPreview(null);
  }
  return (
    <>
      <ExcelBtn label="导入报销" onFile={onFile} />
      {error ? <p role="alert" className="basis-full whitespace-pre-line rounded-md border border-warn p-3 text-sm text-warn">{error}</p> : null}
      {staged ? (
        <section className="basis-full mt-3 rounded-xl border border-accent bg-surface p-4">
          <h2 className="font-semibold">报销导入确认</h2>
          <p className="mt-1 text-sm text-muted">
            {staged.fileName} · {staged.rows.length} 条
            {mode === "add" && staged.skipped ? ` · 跳过 ${staged.skipped} 条已存在明细` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="exp-mode" checked={mode === "add"} onChange={() => setMode("add")} /> 增加
            </label>
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="exp-mode" checked={mode === "replace"} onChange={() => setMode("replace")} /> 替换
            </label>
          </div>
          <p className="mt-2 text-xs text-muted">
            {mode === "replace" ? "替换覆盖本台账全部年份的报销。Excel 中只有凭证文件名，无法还原收款批次和影像关联。" : "增加模式优先按编号识别已存在明细，旧文件没有编号时按同年同内容笔数核对。"}
          </p>
          <div className="mt-4 flex gap-2">
            <Button onClick={apply}>确认导入</Button>
            <Button variant="outline" onClick={() => setPreview(null)}>取消</Button>
          </div>
        </section>
      ) : null}
    </>
  );
}

/* ───────────── 整本导入（按内容键去重后合并写入） ───────────── */
export function FullBookImport() {
  const [importError, setImportError] = React.useState("");
  const selection = React.useRef(0);
  const picker = (
    <FilePick
      accept=".xlsx,.xls"
      label="选择整本台账 / 备份文件"
      hint="含班组、人员、各年月考勤、发放、报销、合同+明细、保险+参保人"
      onFile={async (file) => {
        if (!file) return;
        // 只读账号（缺 people.edit / attendance.edit / settings.* 任一）点得动、而服务端 PUT /api/ledger 必 403 ——
        // 先拦下，别让它弹「整本导入完成」（与 A17 是同一类「本机改了一下」的假成功）
        if (blockedImport()) return;
        const context = ledgerContextSnapshot();
        if (context === null) { toast.error("台账正在切换或加载，请稍后重试"); return; }
        const request = ++selection.current;
        setImportError("");
        let parsed: ReturnType<typeof parseFullAttendanceWorkbook>;
        let cparsed: ReturnType<typeof parseContractWorkbook>;
        try {
          const wbBuf = await file.arrayBuffer();
          if (request !== selection.current) return;
          if (ledgerContextSnapshot() !== context) { toast.error("台账已变更，请重新选择文件"); return; }
          parsed = parseFullAttendanceWorkbook(wbBuf, useApp.getState().year);
          // 恢复同时解析合同及其明细，使用与分项导入相同的解析器。
          cparsed = parseContractWorkbook(wbBuf);
        } catch (cause) {
          if (request !== selection.current || ledgerContextSnapshot() !== context) return;
          setImportError(cause instanceof Error ? cause.message : "无法读取整本台账，请检查文件格式。");
          return;
        }
        if (
          !parsed.people.length &&
          !parsed.teams.length &&
          !parsed.attendance.length &&
          !parsed.payments.length &&
          !(parsed.expenses || []).length &&
          !(parsed.policies || []).length &&
          !(parsed.members || []).length &&
          !cparsed.contracts.length
        ) {
          toast.error("没有读到班组、人员、考勤、发放、报销、保险或合同");
          return;
        }
        // 报销优先按稳定记录编号匹配，旧无编号文件再按已有笔数判断。
        const store = useApp.getState();
        const payMerge = mergePayments(store.payments, parsed.payments || []);
        const expMerge = mergeExpenses(store.expenses || [], parsed.expenses || []);
        const conMerge = mergeContracts(store.contracts, store.contractEntries, cparsed.contracts, cparsed.entries);
        // 1.8.8 D5 善后：历史重复只提示、不自动删（用户数据红线）
        const legacyDup = duplicateNotice(findDuplicatePayments(store.payments), "发放记录");
        // 整本导入直接合并写入，风险最大：先列出清单确认
        if (
          !confirm(
            `导入「${file.name}」？\n\n` +
              `班组 ${parsed.teams.length} 个 · ` +
              `人员 ${parsed.people.length} 人 · 考勤 ${parsed.attendance.length} 条 · 发放 ${parsed.payments.length} 条（跳过 ${payMerge.skipped} 条重复）· ` +
              `报销 ${(parsed.expenses || []).length} 条（跳过 ${expMerge.skipped} 条重复）· 保单 ${(parsed.policies || []).length} 份 · 保险人员 ${(parsed.members || []).length} 人 · ` +
              `合同 ${cparsed.contracts.length} 份（含 ${cparsed.entries.length} 条明细，跳过 ${conMerge.skipped} 份重复）。\n\n` +
              "同名班组、同名人员、同保单号保单以及已存在的发放、报销和合同会被跳过。同一人同一月的考勤用文件里的行覆盖，其余数据追加保留。" +
              (parsed.expenses.length ? "\n报销优先按编号匹配，旧无编号记录按同年同内容的已有笔数核对。Excel 不包含收款批次和影像关联。" : "") +
              (legacyDup ? `\n\n${legacyDup}` : ""),
          )
        )
          return;
        if (blockedImport()) return;
        if (ledgerContextSnapshot() !== context) { toast.error("台账已切换或重新加载，请重新选择文件"); return; }
        if (useApp.getState() !== store) { toast.error("台账有新改动，请重新选择文件核对合并范围"); return; }
        const teamsAdded = store.importTeams(parsed.teams);
        const byName = Object.fromEntries(store.people.map((p) => [p.name, p]));
        const merged = store.people.slice();
        let added = 0;
        for (const p of parsed.people)
          if (!byName[p.name]) {
            merged.push({ ...p, id: uid() });
            added += 1;
          }
        if (added) store.replacePeople(merged);
        if (parsed.payments.length) store.replacePayments(payMerge.merged);
        if (expMerge.added) store.replaceExpenses(expMerge.merged);
        // 合同：同键（年份+项目号+项目名称）跳过，新的连明细一起落（去重键的唯一实现在 excel/contracts.ts）
        if (cparsed.contracts.length || cparsed.entries.length)
          store.replaceContracts(conMerge.contracts, conMerge.entries);
        if (parsed.attendance.length) {
          store.addYear(parsed.year || store.year);
          const names = new Set(parsed.attendance.map((a) => a.name + a.year + a.month));
          const keep = store.attendance.filter((a) => !names.has(a.name + a.year + a.month));
          store.replaceAttendance([...keep, ...parsed.attendance.map((a) => ({ ...a, id: uid() }))]);
          store.setYear(parsed.year || store.year);
        }
        // 保险：保单按保单号去重；成员按保单号挂回本地保单（组合险随保单一起恢复）
        let polAdded = 0;
        let memAdded = 0;
        if ((parsed.policies || []).length || (parsed.members || []).length) {
          const st = useApp.getState();
          const existing = st.insurancePolicies || [];
          const byNo = new Map<string, string>();
          for (const p of existing) if (p.policyNo) byNo.set(p.policyNo, p.id);
          const fileNoOf = new Map<string, string>();
          for (const p of parsed.policies || []) fileNoOf.set(p.id, p.policyNo);
          for (const p of parsed.policies || []) {
            if (!p.policyNo || byNo.has(p.policyNo)) continue;
            st.upsertPolicy(p);
            byNo.set(p.policyNo, p.id);
            polAdded += 1;
          }
          const im = (parsed.members || [])
            .map((m) => {
              const no = fileNoOf.get(m.policyId) || "";
              return { ...m, id: uid(), policyId: byNo.get(no) || "" };
            })
            .filter((m) => m.policyId);
          if (im.length) {
            const now = st.insuranceMembers || [];
            const have = new Set(now.map((m) => `${m.policyId}:${m.name}`));
            const fresh = im.filter((m) => !have.has(`${m.policyId}:${m.name}`));
            if (fresh.length) {
              st.setInsuranceMembers([...now, ...fresh]);
              memAdded = fresh.length;
            }
          }
        }
        toast.success(
          `整本导入完成：班组新增 ${teamsAdded}，人员新增 ${added}，考勤 ${parsed.attendance.length} 条，发放新增 ${payMerge.added} 条（跳过 ${payMerge.skipped} 条重复），报销新增 ${expMerge.added} 条（跳过 ${expMerge.skipped} 条重复），合同新增 ${conMerge.added} 份（跳过 ${conMerge.skipped} 份重复），保单 ${polAdded} 份，保险人员 ${memAdded} 人`,
        );
      }}
    />
  );
  return (
    <>
      {picker}
      {importError ? <p role="alert" className="mt-2 whitespace-pre-line rounded-md border border-warn p-3 text-sm text-warn">{importError}</p> : null}
    </>
  );
}

/* ───────────── 保险人员导入 ───────────── */
export function InsuranceMemberImport({ policyId, onImported }: { policyId: string; onImported?: () => void }) {
  const store = useApp();
  const [mode, setMode] = React.useState<ImportMode>("add");
  const [conflicts, setConflicts] = React.useState<{ incoming: InsuranceMember; existing: InsuranceMember; action: "skip" | "overwrite" }[]>([]);
  const [fresh, setFresh] = React.useState<InsuranceMember[]>([]);
  async function onFile(file: File) {
    if (!file) return;
    // 导入写的是整本台账（服务端 ledger.manage）：只读/缺权限在这里就拦下、不许再写盘。
    // 判据与文案的唯一实现是 lib/readonly.ts 的 blockedImport（别在每个入口各写一段）
    if (blockedImport()) return;
    const policy = store.insurancePolicies.find((p) => p.id === policyId);
    const rows = parseInsuranceMembersSheet(await file.arrayBuffer()).map((m) => ({
      ...m,
      // 没填开始/结束日期的，默认用这个保单的保险期起止
      startDate: m.startDate || policy?.periodStart || "",
      endDate: m.endDate || policy?.periodEnd || "",
    }));
    if (!rows.length) {
      toast.error("没有读到保险人员。模板列：姓名、队长、备注。");
      return;
    }
    const byName = Object.fromEntries(
      store.insuranceMembers.filter((m) => m.policyId === policyId).map((m) => [m.name, m]),
    );
    const c: { incoming: InsuranceMember; existing: InsuranceMember; action: "skip" | "overwrite" }[] = [];
    const f: InsuranceMember[] = [];
    for (const row of rows) {
      const ex = byName[row.name];
      if (ex) c.push({ incoming: row, existing: ex, action: "skip" });
      else f.push(row);
    }
    setFresh(f);
    setConflicts(c);
    toast.message(`解析到 ${rows.length} 人：新增 ${f.length}，重复 ${c.length}`);
  }
  function apply() {
    const others = store.insuranceMembers.filter((m) => m.policyId !== policyId);
    let here = store.insuranceMembers.filter((m) => m.policyId === policyId);
    if (mode === "replace") {
      const incomingNames = new Set([
        ...fresh.map((m) => m.name),
        ...conflicts.filter((c) => c.action === "overwrite").map((c) => c.incoming.name),
      ]);
      here = here.filter((m) => !incomingNames.has(m.name));
    }
    const result = [...others, ...here];
    for (const m of fresh) result.push({ ...m, id: uid(), policyId });
    for (const c of conflicts)
      if (c.action === "overwrite")
        for (let i = 0; i < result.length; i++)
          if (result[i].id === c.existing.id) result[i] = { ...c.incoming, id: c.existing.id, policyId };
    store.replaceMembers(result);
    if (onImported) onImported();
    toast.success(mode === "replace" ? "保险人员已替换导入" : "保险人员导入完成");
    setConflicts([]);
    setFresh([]);
  }
  return (
    <>
      <ExcelBtn label="导入人员" onFile={onFile} />
      {fresh.length || conflicts.length ? (
        <section className="basis-full mt-3 rounded-xl border border-line bg-surface p-4">
          <h2 className="font-semibold">保险人员导入确认</h2>
          <p className="mt-1 text-sm text-muted">
            新增 {fresh.length} 人，重复 {conflicts.length} 人。
            {mode === "replace" ? "替换模式：会清空本保单重复人员后重新导入。" : "增加模式：在本保单现有人员基础上追加。"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="ins-member-mode" checked={mode === "add"} onChange={() => setMode("add")} /> 增加
            </label>
            <label className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="ins-member-mode" checked={mode === "replace"} onChange={() => setMode("replace")} /> 替换
            </label>
          </div>
          {conflicts.length > 0 ? (
            <>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setConflicts((cs) => cs.map((c) => ({ ...c, action: "skip" })))}>
                  全部跳过
                </Button>
                <Button variant="outline" size="sm" onClick={() => setConflicts((cs) => cs.map((c) => ({ ...c, action: "overwrite" })))}>
                  全部覆盖
                </Button>
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {conflicts.map((c, i) => (
                  <li key={c.existing.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line px-3 py-2">
                    <span>
                      {c.incoming.name} · 现有 {c.existing.leader || "无队长"} → 导入 {c.incoming.leader || "无队长"}
                    </span>
                    <select
                      className="field-select h-9"
                      value={c.action}
                      onChange={(e) =>
                        setConflicts((cs) => {
                          const n = cs.slice();
                          n[i] = { ...n[i], action: e.target.value as "skip" | "overwrite" };
                          return n;
                        })
                      }
                    >
                      <option value="skip">跳过</option>
                      <option value="overwrite">覆盖</option>
                    </select>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <Button className="mt-4" onClick={apply}>
            确认导入
          </Button>
        </section>
      ) : null}
    </>
  );
}
