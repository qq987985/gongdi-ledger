import * as React from "react";
import { toast } from "sonner";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Input } from "~/components/ui/input";
import { Need, useCan, useCanSave } from "~/components/can";
import {
  DocActions,
  DOC_KIND_LABEL,
  invoiceBase,
  reportBase,
  receiptSubBase,
  receiptWorkerBase,
  attendanceBase,
} from "~/components/doc-actions";
import { attendanceDocBelong, insuranceContractFiles, type PolicyFileOwner } from "~/lib/file-list";
import { useApp } from "~/lib/store";
import { ledgerIdentitySnapshot, subscribeLedgerContext } from "~/lib/nas-sync";
import { currentBookOwnerKey } from "~/lib/book-request";
import { blockedWrite } from "~/lib/readonly";

function safeBase(s: string) {
  return (s || "").replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "").trim() || "未命名";
}

function FilesPage() {
  // 只读账号：影像资料页只留查看/下载/复制，替换与删除按钮隐藏（1.8.7）
  const canEditFile = useCanSave("files.edit");
  const canViewAttendance = useCan("attendance.view");
  const canViewContracts = useCan("contracts.view");
  const canEditAttendance = useCanSave("attendance.edit");
  const canEditContracts = useCanSave("contracts.edit");
  const canViewInsurance = useCan("insurance.view");
  const identity = React.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
  const sourceBook = identity === null ? undefined : currentBookOwnerKey();
  const canViewExpense = useCan("expenses.view");
  const {
    year,
    attendanceDocs: allAttendanceDocs,
    contracts: allContracts,
    contractEntries: allContractEntries,
    expenses: allExpenses,
    insurancePolicies,
    patchAttendanceDoc,
    removeAttendanceDocs,
    patchContractEntry,
    upsertContract,
  } = useApp();
  const attendanceDocs = canViewAttendance ? allAttendanceDocs : [];
  const contracts = canViewContracts ? allContracts : [];
  const contractEntries = canViewContracts ? allContractEntries : [];
  const expenses = canViewExpense ? allExpenses : [];
  const [kind, setKind] = React.useState("all");
  if ((kind === "attendance" && !canViewAttendance) ||
      (["contract", "report", "invoice", "receipt"].includes(kind) && !canViewContracts) ||
      (["expense", "payout"].includes(kind) && !canViewExpense) ||
      (kind === "insurance" && !canViewInsurance)) setKind("all");
  const [scope, setScope] = React.useState("year");
  const [q, setQ] = React.useState("");
  function fileStillCurrent(row: { source: string; id: string; fileName: string; kind: string }) {
    if (!identity || identity !== ledgerIdentitySnapshot() || blockedWrite("files.edit", "影像资料")) return false;
    const state = useApp.getState();
    if (row.source === "attendance") {
      if (blockedWrite("attendance.edit", "考勤影像")) return false;
      if (state.attendanceDocs.some((d) => d.id === row.id && d.fileName === row.fileName)) return true;
    } else {
      if (blockedWrite("contracts.edit", "合同影像")) return false;
      if (row.source === "scan" && state.contracts.some((c) => c.id === row.id && c.scanFileName === row.fileName)) return true;
      if (row.source === "contract" && state.contractEntries.some((e) => e.id === row.id && e.kind === row.kind && e.fileName === row.fileName)) return true;
    }
    toast.error("这份影像的关联记录已变化，请重新核对。");
    return false;
  }
  const taken = [
    ...(attendanceDocs || []).map((d: any) => d.fileName),
    ...(contractEntries || []).map((e: any) => e.fileName),
    ...(contracts || []).map((c: any) => c.scanFileName),
    ...(expenses || []).map((e: any) => e.voucherFileName),
    ...(expenses || []).map((e: any) => e.payoutFileName),
  ].filter(Boolean);
  const filtered = React.useMemo(() => {
    const out: any[] = [];
    for (const d of attendanceDocs || []) {
      if (scope === "year" && d.year !== year) continue;
      out.push({
        id: d.id,
        kind: "attendance",
        fileName: d.fileName,
        belong: attendanceDocBelong(d),
        extra: d.remark,
        suggest: attendanceBase(d.year || 0, d.month || 0),
        source: "attendance",
      });
    }
    const cmap = Object.fromEntries(contracts.map((c: any) => [c.id, c]));
    for (const e of contractEntries || []) {
      if (e.kind !== "report" && e.kind !== "invoice" && e.kind !== "receipt") continue;
      const c = cmap[e.contractId];
      if (scope === "year" && c && c.year !== year) continue;
      if (!e.fileName) continue;
      const name = c?.name || "未命名";
      const suggest =
        e.kind === "invoice"
          ? invoiceBase(name, e.date, e.amount)
          : e.kind === "report"
            ? reportBase(name, e.date, e.amount)
            : e.payTo === "worker"
              ? receiptWorkerBase(name, e.date)
              : receiptSubBase(name, e.date);
      out.push({
        id: e.id,
        kind: e.kind,
        fileName: e.fileName,
        belong: c ? `${c.year} ${c.name}` : "合同",
        extra: [e.date, e.payTo === "worker" ? "代付农民工" : e.kind === "receipt" ? "到分包" : "", e.no, e.remark]
          .filter(Boolean)
          .join(" · "),
        suggest,
        source: "contract",
      });
    }
    for (const c of contracts || []) {
      if (!c.scanFileName) continue;
      if (scope === "year" && c.year !== year) continue;
      out.push({
        id: c.id,
        kind: "contract",
        fileName: c.scanFileName,
        belong: `${c.year} ${c.name}`,
        extra: "合同扫描件",
        suggest: `${safeBase(c.name)}-合同电子版`,
        source: "scan",
      });
    }
    const voucherRows = new Map<string, { id: string; name: string; year?: number }[]>();
    for (const e of expenses || []) {
      if (!e.voucherFileName) continue;
      if (scope === "year" && e.year !== year) continue;
      const voucherId = e.voucherId || e.id;
      const item = { id: e.id, name: e.name, year: e.year };
      const existing = voucherRows.get(voucherId);
      if (existing) { existing.push(item); continue; }
      const linkedRows = [item];
      voucherRows.set(voucherId, linkedRows);
      out.push({
        id: voucherId,
        linkedRows,
        kind: "expense",
        fileName: e.voucherFileName,
        belong: `${e.year} ${e.name}`,
        extra: [e.payMethod, e.status].filter(Boolean).join(" · "),
        suggest: `${safeBase(e.name)}-${e.amount}`,
        source: "expense",
      });
    }
    const seenP = new Set<string>();
    for (const e of expenses || []) {
      if (!e.payoutFileName || !e.payoutId) continue;
      if (scope === "year" && e.year !== year) continue;
      if (seenP.has(e.payoutId)) continue;
      seenP.add(e.payoutId);
      const group = (expenses || []).filter((x: any) => x.payoutId === e.payoutId);
      const sib = group.length;
      out.push({
        id: e.payoutId,
        kind: "payout",
        fileName: e.payoutFileName,
        belong: `${e.year} ${e.claimant || e.name}`,
        extra: [e.payAccount, e.forWhom || e.claimant, sib > 1 ? `${sib}笔一起` : "", e.payoutDate, e.status]
          .filter(Boolean)
          .join(" · "),
        source: "payout",
      });
    }
    if (canViewInsurance && sourceBook) {
      for (const file of insuranceContractFiles(insurancePolicies, scope === "year" ? year : undefined)) {
        const periods = new Set(file.owners.filter((p) => p.periodStart && p.periodEnd).map((p) => `${p.periodStart} ~ ${p.periodEnd}`));
        out.push({
          ...file, kind: "insurance", source: "insurance",
          belong: file.owners.map((p) => [p.policyNo, p.name].filter(Boolean).join(" ") || "未命名保单").join("、"),
          extra: Array.from(periods).join("、"),
        });
      }
    }
    return out;
  }, [attendanceDocs, contractEntries, contracts, expenses, insurancePolicies, canViewInsurance, sourceBook, year, scope]).filter((r) => {
    if (kind !== "all" && r.kind !== kind) return false;
    if (!q.trim()) return true;
    const s = q.trim();
    return [r.fileName, r.belong, r.extra, DOC_KIND_LABEL[r.kind]].some((x) => String(x || "").includes(s));
  });
  return (
    <Need perm="files.view">
      <div className="space-y-5">
        <header>
          <h1 className="font-display text-2xl font-semibold">影像资料</h1>
          <p className="mt-1 text-sm text-muted">
            可查看、下载各类影像。购买凭证可打开报销明细办理，收款回单可打开对应批次办理。
          </p>
        </header>
        <div className="flex flex-wrap items-end gap-2 rounded-xl border border-line bg-surface p-4">
          <label className="text-sm">
            <span className="text-xs text-muted">类型</span>
            <select className="field-select mt-1 w-auto" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="all">全部</option>
              {canViewAttendance && <option value="attendance">考勤影像</option>}
              {canViewContracts && <>
                <option value="report">报量单</option>
                <option value="invoice">电子发票</option>
                <option value="receipt">收款回单</option>
                <option value="contract">合同扫描件</option>
              </>}
              {canViewInsurance ? <option value="insurance">保险合同</option> : null}
              {canViewExpense && <>
                <option value="expense">报销凭证</option>
                <option value="payout">报销打款</option>
              </>}
            </select>
          </label>
          <label className="text-sm">
            <span className="text-xs text-muted">年份</span>
            <select className="field-select mt-1 w-auto" value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="year">{year}年</option>
              <option value="all">全部年份</option>
            </select>
          </label>
          <label className="min-w-48 flex-1 text-sm">
            <span className="text-xs text-muted">搜索</span>
            <Input className="mt-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder="文件名 / 项目 / 报销人 / 账户" />
          </label>
        </div>
        <p className="text-sm text-muted">共 {filtered.length} 份</p>
        <div className="relative overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="fit-table min-w-[48rem] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                <th className="p-3">类型</th>
                <th className="p-3">归属</th>
                <th className="p-3">文件</th>
                <th className="p-3">说明</th>
                <th className="p-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-muted">
                    还没有影像资料。到「月度考勤」传考勤影像、合同里传报量单/发票/收款回单/扫描件{canViewInsurance ? "、保单里传保险合同" : ""}、报销单里传凭证。
                  </td>
                </tr>
              ) : null}
              {filtered.map((r: any) => (
                <tr key={JSON.stringify([identity, r.kind, r.id])} className="border-b border-line last:border-0">
                  <td className="p-3">{DOC_KIND_LABEL[r.kind]}</td>
                  <td className="p-3">{r.belong}</td>
                  <td className="p-3 font-medium">{r.fileName}</td>
                  <td className="p-3 text-muted">{r.extra || "—"}</td>
                  <td className="p-3">
                    {r.source === "expense" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <DocActions id={r.id} kind="expense" fileName={r.fileName} readOnly />
                        {canViewExpense && sourceBook ? r.linkedRows.length === 1
                          ? <Link to="/expenses" search={{ expenseId: r.linkedRows[0].id, sourceBook }} className="text-xs text-accent underline underline-offset-2">打开报销明细</Link>
                          : <details className="text-xs"><summary className="cursor-pointer text-accent">查看关联的 {r.linkedRows.length} 笔报销</summary>
                              {r.linkedRows.map((row: { id: string; name: string; year?: number }) =>
                                <Link key={row.id} to="/expenses" search={{ expenseId: row.id, sourceBook }} className="block py-1 text-accent underline underline-offset-2">{row.year ? `${row.year}年 · ` : ""}{row.name}</Link>)}
                            </details> : null}
                      </div>
                    ) : r.source === "payout" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <DocActions id={r.id} kind="payout" fileName={r.fileName} readOnly allowCopy={false} />
                        {canViewExpense && sourceBook ? <Link to="/expenses" search={{ payoutBatch: r.id, sourceBook }} className="text-xs text-accent underline underline-offset-2">打开收款批次</Link> : null}
                      </div>
                    ) : r.source === "insurance" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <DocActions id={r.id} kind="insurance" fileName={r.fileName} readOnly allowCopy={false} />
                        {r.owners.map((p: PolicyFileOwner) =>
                          <Link key={p.id} to="/insurance" search={{ policyId: p.id, policyBook: sourceBook }} className="text-xs text-accent underline underline-offset-2">
                            {r.owners.length === 1 ? "打开所属保单" : `打开保单 ${p.policyNo || p.name || p.id}`}
                          </Link>)}
                      </div>
                    ) : <DocActions
                      id={r.id}
                      kind={r.kind}
                      fileName={r.fileName}
                      suggest={r.suggest}
                      taken={taken}
                      readOnly={!canEditFile || !identity || !(r.source === "attendance" ? canEditAttendance : canEditContracts)}
                      canMutate={() => fileStillCurrent(r)}
                      onReplaced={(name) => {
                        if (r.source === "attendance") patchAttendanceDoc(r.id, { fileName: name });
                        else if (r.source === "scan") {
                          const c = useApp.getState().contracts.find((x) => x.id === r.id);
                          if (c) upsertContract({ ...c, scanFileName: name });
                        } else patchContractEntry(r.id, { fileName: name });
                      }}
                      onDeleted={() => {
                        if (r.source === "attendance") removeAttendanceDocs([r.id]);
                        else if (r.source === "scan") {
                          const c = useApp.getState().contracts.find((x) => x.id === r.id);
                          if (c) upsertContract({ ...c, scanFileName: "" });
                        } else patchContractEntry(r.id, { fileName: "" });
                      }}
                    />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Need>
  );
}

export const Route = createFileRoute("/files")({
  component: FilesPage,
});
