import { ExportLink } from "~/components/export-link";
import * as React from "react";
import { shallow } from "zustand/vanilla/shallow";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Badge } from "~/components/ui/badge";
import { WideTable, usePager, ThHint } from "~/components/wide-table";
import { Need, ReadonlyNotice, useCan, useCanSave } from "~/components/can";
import { ContractImport } from "~/components/excel-import";
import { ContractEditor } from "~/components/contract-editor";
import { useApp } from "~/lib/store";
import { ledgerDraftIdentitySnapshot, ledgerIdentitySnapshot, subscribeLedgerContext } from "~/lib/nas-sync";
import { contractRollup, emptyContract, CONTRACT_STATUSES } from "~/lib/contracts";
import { sumContractRollups } from "~/lib/contracts-totals";

/** 完成类状态（绿） */
const CONTRACT_DONE = new Set(["完工", "结算完成", "结算已开票", "退质保金", "完成"]);

import { buildContractWorkbook } from "~/lib/excel";
import { logOp } from "~/lib/audit";
import { captureBookRequest, captureResourceRead } from "~/lib/book-request";
import { downloadBlob } from "~/lib/download";
import { filePermissions } from "~/lib/export-permissions";
import { money, confirmBatchDelete, toggleSel } from "~/lib/utils";
import { localToday } from "~/lib/dates";
import { hasPerm, livePerms, permLabel } from "~/lib/perms";
import { blockedWrite } from "~/lib/readonly";
import type { ContractRecord, ContractEntry } from "~/lib/types";

function sortByDate(a: any, b: any) {
  return (a.date || "").localeCompare(b.date || "") || a.id.localeCompare(b.id);
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="shrink-0 text-neutral-600">{label}</span>
      <span>{value || "—"}</span>
    </div>
  );
}

function MiniTable({
  caption,
  title,
  heads,
  rows,
  empty,
}: {
  /** 单据抬头（哪份合同，如「合同对账单 GD-2026-001」）—— 写在 thead 第一行，跨页每页重复 */
  caption: string;
  title: string;
  heads: string[];
  rows: any[][];
  empty: string;
}) {
  const label = `${caption} · ${title}`;
  return (
    /* 1.8.10：容器级 `break-inside-avoid` 已删（页底放不下会把整张小表推走、上页留白）；
       改为抬头进表头 + 行级不拆，规则见 styles.css 打印分页协议。
       1.8.11：抬头从「表外的小标题」改进 thead（跨页续页也认得出是哪份合同）。 */
    <section className="mt-4">
      {rows.length ? (
        <table className="w-full border-collapse text-center text-xs">
          <thead>
            <tr>
              <th className="border border-black px-1 py-1 text-left font-semibold" colSpan={heads.length}>
                {label}
              </th>
            </tr>
            <tr>
              {heads.map((h) => (
                <th key={h} className="border border-black px-1 py-1 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((cell, j) => (
                  <td key={j} className={`border border-black px-1 py-1 ${j === r.length - 1 ? "text-left" : ""}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          <div className="print-title text-sm font-semibold">{label}</div>
          <p className="mt-1 text-xs">（{empty}）</p>
        </>
      )}
    </section>
  );
}

function ContractStatementSheets({ items }: { items: { contract: ContractRecord; entries: ContractEntry[] }[] }) {
  if (!items.length) return null;
  const today = localToday();
  return (
    <div className="print-only space-y-8 text-black">
      {items.map(({ contract: c, entries }) => {
        const roll = contractRollup(c, entries);
        const reportInclMode = c.reportTaxMode === "incl";
        const reportLabel = reportInclMode ? "含税金额" : "不含税金额";
        const reportVal = reportInclMode ? roll.reportIncl : roll.reportExcl;
        const reports = entries.filter((e) => e.kind === "report").slice().sort(sortByDate);
        const invoices = entries.filter((e) => e.kind === "invoice").slice().sort(sortByDate);
        const receipts = entries.filter((e) => e.kind === "receipt").slice().sort(sortByDate);
        return (
          /* 1.8.10：整张对账单不再用容器级 `break-inside-avoid`（一张单放不进当前页时
             整张跳页，上一页留一大片空白；多张单也无法同页）。跨页可读性靠
             thead 每页重复 + 行/小单元不拆（styles.css 打印分页协议） */
          <article key={c.id} className="statement print-doc border border-black p-4">
            {/* 单据抬头是很小的「小单元」：允许用 print-keep 整体不拆（最多推十几毫米），
                单据正文则照常跨页 */}
            <header className="print-keep border-b border-black pb-2 text-center">
              <div className="text-2xl font-semibold tracking-widest">合同对账单</div>
              <div className="mt-1 text-xs">
                {c.code} · {c.name}
              </div>
            </header>
            <div className="mt-3 space-y-2 text-sm">
              <Row label="年份" value={c.year} />
              <Row label="项目号" value={c.code} />
              <Row label="项目名称" value={c.name} />
              <Row label="总包" value={c.contractor} />
              <Row label="分包" value={c.subcontractor} />
              <Row label="合同金额" value={`¥${money(c.contractAmount || 0)}`} />
              <Row label="税率" value={`${c.taxRate || 0}%`} />
              <Row label="付款比例" value={`${c.payRatio || 0}%`} />
              <Row label="质保" value={`${c.warrantyStart || "—"} 至 ${c.warrantyEnd || "—"}`} />
              <Row label="经理" value={c.manager} />
            </div>
            <MiniTable
              caption={`合同对账单 ${c.code}`}
              title={reportLabel}
              heads={["日期", reportLabel, "期次", "备注"]}
              rows={reports.map((e) => [e.date, money(e.amount), e.no || "", e.remark || ""])}
              empty="无报量"
            />
            <MiniTable
              caption={`合同对账单 ${c.code}`}
              title="开票"
              heads={["日期", "开票金额", "不含税", "税率", "发票号", "备注"]}
              rows={invoices.map((e) => [e.date, money(e.amount), money(e.amountExcl || 0), `${e.taxRate || 0}%`, e.no || "", e.remark || ""])}
              empty="无开票"
            />
            <MiniTable
              caption={`合同对账单 ${c.code}`}
              title="收款"
              heads={["日期", "金额", "类型", "备注"]}
              rows={receipts.map((e) => [e.date, money(e.amount), e.payTo === "worker" ? "代付农民工" : "到分包", e.remark || ""])}
              empty="无收款"
            />
            <div className="mt-4 space-y-1 text-sm">
              <div>
                <strong>{reportLabel}合计：</strong>¥{money(reportVal)}
              </div>
              <div>
                <strong>应收：</strong>¥{money(roll.payable)}
              </div>
              <div>
                <strong>开票合计：</strong>¥{money(roll.invoice)}（不含税¥{money(roll.invoiceExcl)}）
              </div>
              <div>
                <strong>已付：</strong>¥{money(roll.receipt)}（代付¥{money(roll.workerPay)} + 到分包¥{money(roll.subPay)}）
              </div>
              <div>
                <strong>合同未付：</strong>¥{money(roll.dueRemain)}
              </div>
              <div>
                <strong>剩余款：</strong>¥{money(roll.remain)}
              </div>
            </div>
            <p className="mt-4 text-right text-xs">打印日期 {today}</p>
          </article>
        );
      })}
    </div>
  );
}

function ContractsPage() {
  const identity = React.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
  const draftIdentity = React.useSyncExternalStore(subscribeLedgerContext, ledgerDraftIdentitySnapshot, () => 0);
  return <ContractLedger key={draftIdentity} identity={identity} />;
}

function ContractLedger({ identity }: { identity: string | null }) {
  const { year, contracts, contractEntries, upsertContract, removeContracts, addContractEntry, updateContractEntry, removeContractEntries } = useApp();
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [scope, setScope] = React.useState("year");
  const [selected, setSelected] = React.useState<string[]>([]);
  const [editing, setEditing] = React.useState<ContractRecord | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const editorSession = React.useRef(0);
  const session = editorSession.current;
  React.useEffect(() => () => { editorSession.current++; }, []);
  // 只读账号：新增/编辑/保存/删除入口一律拦（A 组报告第 17 项同源）
  const canExportContract = useCan("export.use");
  const canEditContract = useCanSave("contracts.edit");
  const canDeleteContract = useCanSave("contracts.delete");
  const canPrintContract = useCan("contracts.print");
  const byId = React.useMemo(() => new Map(contracts.map((c) => [c.id, c])), [contracts]);
  const picked = React.useMemo(() => selected.flatMap((id) => byId.get(id) ?? []), [selected, byId]);
  if (identity !== null && picked.length < selected.length) setSelected(picked.map((c) => c.id));
  const list = React.useMemo(() => {
    let rows = contracts;
    if (scope === "year") rows = rows.filter((c) => c.year === year);
    if (status !== "all") rows = rows.filter((c) => c.status === status);
    if (q.trim()) {
      const s = q.trim();
      rows = rows.filter((c) => [c.name, c.code, c.contractor, c.subcontractor, c.manager].some((x) => x.includes(s)));
    }
    return rows.slice().sort((a, b) => a.year - b.year || a.code.localeCompare(b.code) || a.name.localeCompare(b.name));
  }, [contracts, year, scope, status, q]);
  const pager = usePager("contracts", list, [scope, status, q, year].join("|"));
  const pageRows = pager.rows;
  const allChecked = pageRows.length > 0 && pageRows.every((c) => selected.includes(c.id));
  const someChecked = pageRows.some((c) => selected.includes(c.id));
  const shownIds = React.useMemo(() => new Set(list.map((c) => c.id)), [list]);
  const hiddenCount = picked.filter((c) => !shownIds.has(c.id)).length;
  // 合计走 lib/contracts-totals.ts：与表格里逐行的 contractRollup 同一个算法，
  // 总览 KPI「应收」也用同一份实现（不再各写一遍加总）
  const totals = React.useMemo(() => sumContractRollups(list, contractEntries), [list, contractEntries]);
  function currentLedger() {
    return identity !== null && ledgerIdentitySnapshot() === identity;
  }
  function openEditor(c: ContractRecord, isNew: boolean) {
    if (!currentLedger() || blockedWrite("contracts.edit", permLabel("contracts.edit"))) return;
    editorSession.current++;
    setCreating(isNew);
    setEditing(c);
  }
  function closeEditor() {
    editorSession.current++;
    setEditing(null);
    setCreating(false);
  }
  function maySaveEditor(entry?: ContractEntry) {
    if (!editing || !currentLedger() || editorSession.current !== session ||
        blockedWrite("contracts.edit", permLabel("contracts.edit"))) return false;
    const state = useApp.getState();
    const current = state.contracts.find((c) => c.id === editing.id);
    if (creating ? Boolean(current) : !shallow(current, editing)) {
      toast.error("合同已变化，请关闭并重新打开后核对。");
      return false;
    }
    if (entry && (entry.contractId !== editing.id || !shallow(state.contractEntries.find((e) => e.id === entry.id), entry))) {
      toast.error("合同明细已变化，请重新选择明细后核对。");
      return false;
    }
    return true;
  }
  function dropContracts(rows: ContractRecord[]) {
    if (!rows.length || !currentLedger()) return;
    if (blockedWrite("contracts.delete", permLabel("contracts.delete"))) return;
    const current = new Map(useApp.getState().contracts.map((c) => [c.id, c]));
    if (rows.some((row) => !shallow(current.get(row.id), row))) {
      toast.error("待删除的合同已变化，请重新核对后删除。");
      return;
    }
    const ids = rows.map((c) => c.id);
    const hidden = rows.filter((c) => !shownIds.has(c.id)).length;
    const scope = hidden ? `其中 ${hidden} 份在当前筛选范围外，也会删除。\n` : "";
    const names = rows.slice(0, 5).map((c) => c.code ? `${c.code} ${c.name}` : c.name).join("、");
    const tip = `${names}${rows.length > 5 ? " 等" : ""}\n${scope}会同时删掉这些合同的报量、开票、收款流水。`;
    if (!confirmBatchDelete("合同", ids.length, tip)) return;
    removeContracts(ids);
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    if (editing && ids.includes(editing.id)) {
      closeEditor();
    }
    toast.success("已删除合同");
  }
  const printItems = React.useMemo(() => {
    if (!canPrintContract || identity === null) return [];
    const rows = editing && !creating ? [byId.get(editing.id)].filter((c): c is ContractRecord => Boolean(c)) : picked;
    return rows.map((contract) => ({
        contract,
        entries: contractEntries.filter((e) => e.contractId === contract.id),
      }));
  }, [canPrintContract, identity, picked, editing, creating, byId, contractEntries]);
  React.useEffect(() => {
    if (!editing) return;
    const t = window.setTimeout(() => document.getElementById("contract-scan")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
    return () => window.clearTimeout(t);
  }, [editing?.id]);
  function printStatement() {
    if (!canPrintContract || !currentLedger()) return;
    if (!printItems.length) {
      toast.error("先点开一个合同，或勾选要打印的合同");
      return;
    }
    window.print();
  }
  async function exportStatements() {
    if (!currentLedger() || !canExportContract || exporting) return;
    setExporting(true);
    try {
      const check = captureResourceRead();
      const request = captureBookRequest();
      const { writeCenteredXlsx } = await import("~/lib/xlsx-center");
      check();
      const buf = await writeCenteredXlsx(buildContractWorkbook({ contracts, entries: contractEntries }));
      check();
      if (!currentLedger() || filePermissions("contract-export").some((id) => !hasPerm(livePerms(), id))) {
        toast.error("台账或导出权限已变化，请重新核对。");
        return;
      }
      const filename = `合同台账-${year}.xlsx`;
      downloadBlob(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), filename);
      void logOp("导出合同对账表", filename, "导出", request);
      toast.success("已生成合同台账 Excel");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "导出对账表失败，请重试。");
    } finally {
      setExporting(false);
    }
  }
  return (
    <Need perm="contracts.view">
      <>
        <div className="no-print space-y-5" inert={identity === null}>
          <ReadonlyNotice perm="contracts.edit" />
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-semibold">合同管理</h1>
              <p className="mt-1 max-w-2xl text-sm text-muted">
                点项目名称编辑合同、上传合同电子版。点行可勾选，支持跨页、跨筛选打印对账单。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ExportLink className="btn inline-flex items-center rounded-sm border border-line text-xs hover:bg-accent-soft" kind="contract-export">
                导出合同表
              </ExportLink>
              <ContractImport />
              <Button
                type="button"
                disabled={!canExportContract || exporting}
                title={canExportContract ? "导出当前台账所有年份的合同和明细" : "需要导出权限"}
                onClick={exportStatements}
              >
                {exporting ? "正在导出…" : "导出对账表"}
              </Button>
              <Button type="button" variant="outline" disabled={!canPrintContract} title={canPrintContract ? undefined : "需要合同打印权限"} onClick={printStatement}>
                打印对账单{printItems.length ? `（${printItems.length}）` : ""}
              </Button>
              <Button
                type="button"
                disabled={!canEditContract}
                title={canEditContract ? undefined : `你是只读账号（缺「${permLabel("contracts.edit")}」权限），改动不会保存。`}
                onClick={() => openEditor(emptyContract(year), true)}
              >
                <Plus className="size-4" /> 新增合同
              </Button>
            </div>
          </header>
          <div className="flex flex-wrap items-end gap-2 rounded-xl border border-line bg-surface p-4">
            <label className="text-sm">
              <span className="text-xs text-muted">年份</span>
              <select className="field-select mt-1 w-auto" value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="year">{year}年</option>
                <option value="all">全部年份</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="text-xs text-muted">状态</span>
              <select className="field-select mt-1 w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">全部</option>
                {CONTRACT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-48 flex-1 text-sm">
              <span className="text-xs text-muted">搜索</span>
              <Input className="mt-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder="项目号 / 项目名称 / 总包 / 分包 / 经理" />
            </label>
          </div>
          {picked.length > 0 ? (
            <section aria-label="合同选择操作" className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface p-3 text-sm">
              <span>已选 {picked.length} 份{hiddenCount > 0 ? `，其中 ${hiddenCount} 份在当前筛选范围外` : ""}</span>
              {hiddenCount > 0 ? (
                <Button variant="outline" type="button" onClick={() => setSelected(selected.filter((id) => shownIds.has(id)))}>移除筛选外勾选</Button>
              ) : null}
              <Button variant="outline" type="button" onClick={() => setSelected([])}>清空勾选</Button>
              {canDeleteContract ? (
                <Button variant="danger" type="button" onClick={() => dropContracts(picked)}>删除所选（{picked.length}）</Button>
              ) : null}
            </section>
          ) : null}
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
            <Mini label="合同金额" value={totals.amount} />
            <Mini label="报量金额" value={totals.report} />
            <Mini label="应收" hint="含税报量×比例" value={totals.payable} />
            <Mini label="开票金额" value={totals.invoice} />
            <Mini label="已付" hint="代付+到分包" value={totals.receipt} />
            <Mini label="合同未付" hint="应收−已付" value={totals.dueRemain} />
            <Mini label="剩余款" hint="开票金额−已付" value={totals.remain} />
          </section>
          {editing ? (
            <ContractEditor
              key={editing.id}
              draft={editing}
              creating={creating}
              entries={contractEntries.filter((e) => e.contractId === editing.id)}
              onCancel={closeEditor}
              canPrint={canPrintContract}
              removed={!creating && !byId.has(editing.id)}
              onPrint={printStatement}
              canMutate={maySaveEditor}
              onSave={(c) => {
                if (!maySaveEditor()) return false;
                if (!upsertContract(c)) {
                  toast.error("同一年已有相同编号和名称的合同，请核对。");
                  return false;
                }
                setEditing(c);
                setCreating(false);
                toast.success("合同已保存");
              }}
              onAddEntry={(e) => {
                if (!maySaveEditor()) return;
                addContractEntry(e);
              }}
              onUpdateEntry={(e) => {
                if (!maySaveEditor()) return;
                updateContractEntry(e);
              }}
              onRemoveEntries={(ids) => {
                if (!maySaveEditor()) return;
                removeContractEntries(ids);
              }}
              onDelete={canDeleteContract ? () => dropContracts([editing]) : undefined}
            />
          ) : null}
          <WideTable id="contracts" pager={pager as any}>
            <table className="wide-table text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="w-10 p-3">
                    <input
                      type="checkbox"
                      className="size-4"
                      checked={allChecked}
                      ref={(node) => { if (node) node.indeterminate = someChecked && !allChecked; }}
                      onChange={({ target: { checked } }) => {
                        const ids = pageRows.map((c) => c.id);
                        setSelected((s) => (checked ? [...new Set([...s, ...ids])] : s.filter((id) => !ids.includes(id))));
                      }}
                      aria-label="全选本页合同"
                    />
                  </th>
                  <th className="p-3">操作</th>
                  <th className="sticky left-0 z-10 bg-bg-elevated p-3">序号</th>
                  <th className="p-3">年份</th>
                  <th className="p-3">项目号</th>
                  <th className="sticky left-14 z-10 bg-bg-elevated p-3 shadow-[2px_0_0_var(--color-line)]">项目名称</th>
                  <th className="min-w-[5.5rem] whitespace-nowrap p-3">扫描件</th>
                  <th className="p-3">总包</th>
                  <th className="p-3">分包</th>
                  <th className="p-3">合同金额</th>
                  <th className="p-3">税率</th>
                  <th className="p-3">报量计税</th>
                  <th className="p-3">报量金额</th>
                  <th className="p-3">付款比例</th>
                  <ThHint hint="含税报量×比例">应收</ThHint>
                  <th className="p-3">开票金额</th>
                  <ThHint hint="代付+到分包">已付</ThHint>
                  <th className="p-3">合同未付</th>
                  <th className="p-3">剩余款</th>
                  <th className="p-3">状态</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={20} className="py-8 text-center text-sm text-muted">
                      {contracts.length ? "当前筛选没有匹配的合同。" : "还没有合同。可点右上角「新增合同」，或导入合同表。"}
                    </td>
                  </tr>
                ) : null}
                {pageRows.map((c: ContractRecord, i: number) => {
                  const r = contractRollup(c, contractEntries);
                  const on = editing?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      className={`group border-b border-line last:border-0 hover:bg-accent-soft ${on || selected.includes(c.id) ? "bg-accent-soft" : ""}`}
                      onClick={() => setSelected((s) => toggleSel(s, c.id, !s.includes(c.id)))}
                    >
                      <td className="p-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          className="size-4"
                          checked={selected.includes(c.id)}
                          onChange={({ target: { checked } }) => setSelected((s) => toggleSel(s, c.id, checked))}
                          aria-label={`选择 ${c.name}`}
                        />
                      </td>
                      <td className="p-2" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          disabled={!canEditContract}
                          title={canEditContract ? undefined : `你是只读账号（缺「${permLabel("contracts.edit")}」权限），改动不会保存。`}
                          onClick={() => openEditor(c, false)}
                        >
                          编辑
                        </Button>
                      </td>
                      <td className="sticky left-0 z-10 bg-surface p-2 tabular-nums text-muted">{(pager.page - 1) * pager.size + i + 1}</td>
                      <td className="p-2">{c.year}</td>
                      <td className="p-2">{c.code}</td>
                      <td className="sticky left-14 z-10 bg-surface p-2">
                        <button
                          type="button"
                          disabled={!canEditContract}
                          className="text-left font-medium hover:text-accent"
                          onClick={(event) => {
                            event.stopPropagation();
                            openEditor(c, false);
                          }}
                        >
                          {c.name}
                        </button>
                        {c.remark ? <div className="text-[11px] text-muted">{c.remark}</div> : null}
                      </td>
                      <td className="p-2 text-center">
                        {c.scanFileName ? <Badge tone="ok">有</Badge> : <Badge>无</Badge>}
                      </td>
                      <td className="p-2">{c.contractor}</td>
                      <td className="p-2">{c.subcontractor}</td>
                      <td className="p-2 text-right tabular-nums">{money(c.contractAmount)}</td>
                      <td className="p-2 text-right tabular-nums">{c.taxRate}%</td>
                      <td className="p-2">{c.reportTaxMode === "incl" ? "含税" : "不含税"}</td>
                      <td className="p-2 text-right tabular-nums">
                        {c.reportTaxMode === "incl" ? money(r.reportIncl) : money(r.reportExcl)}
                      </td>
                      <td className="p-2 text-right tabular-nums">{c.payRatio}%</td>
                      <td className="p-2 text-right tabular-nums">{money(r.payable)}</td>
                      <td className="p-2 text-right tabular-nums">{money(r.invoice)}</td>
                      <td className="p-2 text-right tabular-nums">{money(r.receipt)}</td>
                      <td className="p-2 text-right tabular-nums">{money(r.dueRemain)}</td>
                      <td className="p-2 text-right tabular-nums">{money(r.remain)}</td>
                      <td className="p-2">
                        <Badge tone={CONTRACT_DONE.has(c.status) ? "ok" : "warn"}>
                          {CONTRACT_STATUSES.find((s) => s === c.status) || c.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {list.length ? (
                <tfoot>
                  <tr className="border-t-2 border-ink bg-bg-elevated text-sm font-medium">
                    <td className="p-2" colSpan={9}>
                      合计（{sumTip(list.length)}）
                    </td>
                    <td className="p-2 text-right tabular-nums">{money(totals.amount)}</td>
                    <td className="p-2" colSpan={2} />
                    <td className="p-2 text-right tabular-nums">
                      <div>
                        {money(totals.reportIncl)} <span className="text-xs text-muted">含税</span>
                      </div>
                      <div className="text-xs text-muted">不含税 {money(totals.reportExcl)}</div>
                    </td>
                    <td className="p-2" />
                    <td className="p-2 text-right tabular-nums">{money(totals.payable)}</td>
                    <td className="p-2 text-right tabular-nums">{money(totals.invoice)}</td>
                    <td className="p-2 text-right tabular-nums">{money(totals.receipt)}</td>
                    <td className="p-2 text-right tabular-nums">{money(totals.dueRemain)}</td>
                    <td className="p-2 text-right tabular-nums">{money(totals.remain)}</td>
                    <td className="p-2" />
                  </tr>
                </tfoot>
              ) : null}
            </table>
          </WideTable>
        </div>
        <ContractStatementSheets items={printItems} />
      </>
    </Need>
  );
}

function sumTip(n: number) {
  return `本表 ${n} 笔`;
}

function Mini({ label, hint, value }: { label: string; hint?: string; value: number }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="text-xs text-muted">{label}</div>
      {hint ? <div className="text-[10px] text-subtle">{hint}</div> : null}
      <div className="mt-1 font-display text-lg font-semibold tabular-nums">¥{money(value)}</div>
    </div>
  );
}


export const Route = createFileRoute("/contracts")({
  component: ContractsPage,
});
