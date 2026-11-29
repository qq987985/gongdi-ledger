import { useBookResourceHref } from "./use-book-resource-href";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { NamedImportPreview } from "./named-import-preview";
import { useImportPreview } from "./use-import-preview";
import { planNamedImport, applyNamedImport, type NamedImportPlan } from "~/lib/named-import";
import { FilePick } from "~/components/file-pick";
import { PaymentImportPreview } from "~/components/payment-import-preview";
import { planPaymentImport, paymentImportSummary, type PaymentImportMode } from "~/lib/payment-import";
import {
  contractKey,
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
  planInsuranceRestore,
  inspectPaymentSheet,
  parsePeopleSheet,
  planAttendanceImport,
  replaceAttendanceRows,
} from "~/lib/excel";
import { isValidYear } from "~/lib/dates";
import { uid } from "~/lib/utils";
// 只读账号的写入兜底（工作包 C）：7 个导入入口（人员/考勤/发放/报销/合同/保险人员/整本）写的是
// 整本台账（服务端 ledger.manage），而页面门槛只有 import.use —— 账号只勾了「导入」时界面会弹
// 「导入完成」而服务端 403（与 A17 同一类假成功）。守卫的唯一实现是 lib/readonly.ts 的 blockedImport。
import { blockedImport } from "~/lib/readonly";
// 姓名比较键的唯一实现（A-1）：导入时按姓名匹配人员/考勤，比较两侧都要 trim
import { nameKey } from "~/lib/receiver";
import { useApp } from "~/lib/store";
import { ledgerContextSnapshot, subscribeLedgerContext } from "~/lib/nas-sync";
import type { AttendanceRow, ContractRecord, ContractEntry, Expense, InsuranceMember, InsurancePolicy, Payment, Person } from "~/lib/types";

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
    <a className="btn inline-flex items-center rounded-sm border border-line text-xs hover:bg-accent-soft" href={useBookResourceHref(href)} download={filename}>
      {label}
    </a>
  );
}

/* ───────────── 人员导入 ───────────── */
export function PeopleImport() {
  const picker = useImportPreview<{ file: string; base: Person[]; plan: NamedImportPlan<Person> }>();
  const { preview } = picker;
  function onFile(file: File) {
    if (blockedImport()) return;
    return picker.read(file, (bytes) => {
      const base = useApp.getState().people;
      const rows = parsePeopleSheet(bytes, base);
      if (!rows.length) throw new Error("没有读到人员，请检查姓名列。");
      return { file: file.name, base, plan: planNamedImport(base, rows) };
    });
  }
  function apply(selected: ReadonlySet<string>) {
    if (!preview || blockedImport()) return;
    const store = useApp.getState();
    if (!picker.isCurrent() || store.people !== preview.base) {
      picker.cancel();
      toast.error("人员或台账已改变，请重新选择文件核对");
      return;
    }
    store.replacePeople(applyNamedImport(store.people, preview.plan, selected));
    toast.success(`人员已导入，新增 ${preview.plan.fresh.length} 人，覆盖 ${selected.size} 人`);
    picker.cancel();
  }
  return <>
    <ExcelBtn label="导入人员" onFile={onFile} />
    {preview && <NamedImportPreview key={picker.key} title="人员导入确认" file={preview.file} plan={preview.plan}
      describe={(row) => row.team || "未分班组"} onApply={apply} onCancel={picker.cancel} />}
  </>;
}

/* ───────────── 考勤导入 ───────────── */
export function AttendanceImport() {
  const [mode, setMode] = React.useState<ImportMode>("add");
  const picker = useImportPreview<{
    fileName: string; rows: AttendanceRow[]; base: AttendanceRow[]; targetYear: number; targetMonth: number;
    keepMonths: boolean; keepYears: boolean;
  }>();
  const { preview } = picker;
  function onFile(file: File) {
    if (blockedImport()) return;
    setMode("add");
    return picker.read(file, (bytes) => {
      const store = useApp.getState();
      const rows = parseAttendanceSheet(bytes, store.year);
      if (!rows.length) throw new Error("没有读到考勤行，请检查姓名、出勤天数和加班小时列。");
      const months = [...new Set(rows.map((row) => row.month).filter(Boolean))];
      const years = [...new Set(rows.map((row) => row.year))];
      const today = new Date();
      const targetYear = years.length === 1 ? years[0] : store.year;
      const fallbackMonth = targetYear === today.getFullYear() ? today.getMonth() + 1 : 1;
      return {
        fileName: file.name, rows, base: store.attendance, targetYear,
        targetMonth: months.length === 1 ? months[0] : fallbackMonth,
        keepMonths: months.length > 1, keepYears: years.length > 1,
      };
    });
  }
  const plan = React.useMemo(() => preview ? planAttendanceImport(preview.rows, preview.base,
    preview.targetYear, preview.targetMonth, preview.keepMonths, preview.keepYears) : [], [preview]);
  const conflicts = plan.filter((p) => p.conflict);
  function apply() {
    if (!preview || blockedImport()) return;
    const store = useApp.getState();
    if (!picker.isCurrent() || store.attendance !== preview.base) {
      picker.cancel();
      toast.error("考勤或台账已改变，请重新选择文件核对");
      return;
    }
    if (!isValidYear(preview.targetYear)) {
      toast.error("年份须在 2000 到 2100 之间");
      return;
    }
    const teamByName = new Map(store.people.map((person) => [nameKey(person.name), person.team]));
    const mapped = plan.filter((p) => mode === "replace" || !p.conflict).map(({ row, year, month }) => ({
      ...row, year, month, team: row.team || teamByName.get(nameKey(row.name)) || "",
    }));
    if (mapped.length) {
      for (const year of new Set(mapped.map((row) => row.year))) store.addYear(year);
      const next = mode === "replace" ? replaceAttendanceRows(store.attendance, mapped) : [...store.attendance, ...mapped];
      store.replaceAttendance(next);
      store.setYear(preview.targetYear);
    }
    toast.success(`已导入 ${mapped.length} 条考勤${mode === "add" ? `，跳过 ${conflicts.length} 条已存在记录` : ""}`);
    picker.cancel();
  }
  return (
    <>
      <ExcelBtn label="导入考勤" onFile={onFile} />
      {preview ? (
        <section className="basis-full mt-3 rounded-xl border border-accent bg-surface p-4">
          <h2 className="font-semibold">确认考勤导入</h2>
          <p className="mt-1 text-sm text-muted">
            {preview.fileName} · {preview.rows.length} 条
            {conflicts.length > 0 ? ` · 冲突 ${conflicts.length} 条` : ""}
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
              <span className="text-xs text-muted">{preview.keepYears ? "跨年文件，保留各行的年份" : "导入到哪一年"}</span>
              <Input className="mt-1" type="number" disabled={preview.keepYears} value={preview.targetYear} onChange={(e) => picker.update({ ...preview, targetYear: Number(e.target.value) })} />
            </label>
            <label className="text-sm">
              <span className="text-xs text-muted">导入到哪一个月</span>
              <select className="field-select mt-1 w-full" value={preview.targetMonth} disabled={preview.keepMonths} onChange={(e) => picker.update({ ...preview, targetMonth: Number(e.target.value) })}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option value={m} key={m}>{m} 月</option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={preview.keepMonths} onChange={(e) => picker.update({ ...preview, keepMonths: e.target.checked })} />
            表里有多个月份时，按原月份分别写入
          </label>
          {conflicts.length > 0 ? (
            <div className="mt-3 rounded-md border border-warn bg-warn-bg p-3 text-sm">
              <p className="font-medium">以下人员在该月已有考勤记录，导入时会{mode === "replace" ? "被替换" : "冲突跳过"}：</p>
              <p className="mt-1 text-muted">{conflicts.map((p) => `${p.row.name}（${p.year}-${p.month}）`).join("、")}</p>
            </div>
          ) : null}
          <div className="mt-4 flex gap-2">
            <Button onClick={apply}>确认导入</Button>
            <Button variant="outline" onClick={picker.cancel}>取消</Button>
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
  const [mode, setMode] = React.useState<ImportMode>("add");
  const picker = useImportPreview<ReturnType<typeof parseContractWorkbook> & {
    base: ContractRecord[]; baseEntries: ContractEntry[]; fileName: string;
    conflicts: { existing: ContractRecord; incoming: ContractRecord }[];
  }>();
  const { preview } = picker;
  function onFile(file: File) {
    if (blockedImport()) return;
    setMode("add");
    return picker.read(file, (bytes) => {
      const store = useApp.getState();
      const parsed = parseContractWorkbook(bytes);
      if (!parsed.contracts.length) throw new Error("没有读到合同，请检查项目名称列。");
      const byKey = new Map(store.contracts.map((c) => [contractKey(c), c]));
      const conflicts = parsed.contracts.flatMap((incoming) => {
        const existing = byKey.get(contractKey(incoming));
        return existing ? [{ existing, incoming }] : [];
      });
      return { ...parsed, base: store.contracts, baseEntries: store.contractEntries, conflicts, fileName: file.name };
    });
  }
  function apply() {
    if (!preview || blockedImport()) return;
    const store = useApp.getState();
    if (!picker.isCurrent() || store.contracts !== preview.base || store.contractEntries !== preview.baseEntries) {
      picker.cancel();
      toast.error("合同、明细或台账已改变，请重新选择文件");
      return;
    }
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
    if (merged.added) store.replaceContracts(merged.contracts, merged.entries);
    toast.success(
      mode === "replace"
        ? `导入合同 ${merged.added} 个，替换冲突 ${conflicts.length} 个`
        : `导入合同 ${merged.added} 个，跳过重复 ${merged.skipped} 个`,
    );
    picker.cancel();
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
            <Button variant="outline" onClick={picker.cancel}>取消</Button>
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
        const haveNames = new Set(store.people.map((p) => nameKey(p.name)));
        // 整本恢复保留空册中同名的独立档案。已有同名档案时整组跳过，绝不推断对应关系。
        const merged = store.people.slice();
        let added = 0;
        for (const p of parsed.people)
          if (!haveNames.has(nameKey(p.name))) {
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
          for (const year of new Set(parsed.attendance.map((row) => row.year))) store.addYear(year);
          store.replaceAttendance(replaceAttendanceRows(store.attendance, parsed.attendance));
          store.setYear(parsed.year || store.year);
        }
        // 保险：保单按保单号去重；成员按保单号挂回本地保单（组合险随保单一起恢复）
        let polAdded = 0;
        let memAdded = 0;
        if ((parsed.policies || []).length || (parsed.members || []).length) {
          const st = useApp.getState();
          const mergedInsurance = planInsuranceRestore(st.insurancePolicies, st.insuranceMembers, parsed.policies, parsed.members);
          for (const policy of mergedInsurance.policies) st.upsertPolicy(policy);
          if (mergedInsurance.members.length) st.setInsuranceMembers([...st.insuranceMembers, ...mergedInsurance.members]);
          polAdded = mergedInsurance.policies.length;
          memAdded = mergedInsurance.members.length;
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
export function InsuranceMemberImport({ policyId, beforeApply, onImported }: { policyId: string; beforeApply?: () => boolean; onImported?: () => void }) {
  const picker = useImportPreview<{
    file: string; base: InsuranceMember[]; policy: InsurancePolicy; plan: NamedImportPlan<InsuranceMember>;
  }>();
  const { preview } = picker;
  function onFile(file: File) {
    if (blockedImport()) return;
    return picker.read(file, (bytes) => {
      const store = useApp.getState();
      const base = store.insuranceMembers;
      const policy = store.insurancePolicies.find((p) => p.id === policyId);
      if (!policy) throw new Error("保单已改变，请重新选择保单");
      const members = base.filter((m) => m.policyId === policyId);
      const rows = parseInsuranceMembersSheet(bytes, members, policy).map((m) => ({ ...m, policyId }));
      if (!rows.length) throw new Error("没有读到保险人员，请检查姓名列。");
      return { file: file.name, base, policy, plan: planNamedImport(members, rows) };
    });
  }
  function apply(selected: ReadonlySet<string>) {
    if (!preview || blockedImport()) return;
    const store = useApp.getState();
    if (!picker.isCurrent() || store.insuranceMembers !== preview.base ||
        store.insurancePolicies.find((p) => p.id === policyId) !== preview.policy) {
      picker.cancel();
      toast.error("保单、参保人员或台账已改变，请重新选择文件");
      return;
    }
    if (beforeApply && !beforeApply()) return;
    store.replaceMembers(applyNamedImport(store.insuranceMembers, preview.plan, selected));
    onImported?.();
    toast.success(`参保人员已导入，新增 ${preview.plan.fresh.length} 人，覆盖 ${selected.size} 人`);
    picker.cancel();
  }
  return <>
    <ExcelBtn label="导入人员" onFile={onFile} />
    {preview && <NamedImportPreview key={picker.key} title="保险人员导入确认" file={preview.file} plan={preview.plan}
      describe={(row) => row.leader || "无队长"} onApply={apply} onCancel={picker.cancel} />}
  </>;
}
