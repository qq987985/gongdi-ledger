import * as React from "react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { WideTable, usePager } from "~/components/wide-table";
import { Need, useCan } from "~/components/can";
import { fetchAudit, logOp } from "~/lib/audit";
import { authStatus } from "~/lib/auth";
import { bookFetch } from "~/lib/book-request";
// B17（1.8.15）：改动前后值的反解与展示都走 lib/audit-diff.ts（唯一实现）——
// 页面自己拼「改动前 → 改动后」会让格式分叉，反解就失效了
import { detailPlain, parseDetail } from "~/lib/audit-diff";
import type { AuditEntry } from "~/lib/types";

function fmt(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function datePart(iso: string) {
  return fmt(iso).slice(0, 10);
}

/**
 * 「内容」列的渲染（B17，1.8.15）。
 *
 * 关键改写类操作的 detail 里带了「改动前 → 改动后」（格式见 lib/audit-diff.ts）：
 * 这里把它折成一行可展开的明细 —— 不展开时与以前完全一样（不破坏现有列与排版），
 * 展开后逐条列「字段：改动前 → 改动后」，误改之后能凭它对照着改回来。
 * 没有前后值的历史记录（旧数据只写了摘要）原样显示，不做任何包装。
 */
function DetailCell({ detail }: { detail: string }) {
  const parsed = React.useMemo(() => parseDetail(detail), [detail]);
  if (!parsed.changes.length) return <>{detail}</>;
  return (
    <div className="space-y-1">
      <div>{parsed.summary}</div>
      <details className="text-xs text-muted">
        <summary className="cursor-pointer select-none">
          改动前 → 改动后（{parsed.changes.length} 项）
        </summary>
        <ul className="mt-1 space-y-0.5">
          {parsed.changes.map((c, i) => (
            <li key={`${c.label}-${i}`} className="tabular-nums">
              {c.label}：{c.before} → {c.after}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function exportAudit(rows: AuditEntry[], from: string, to: string) {
  const aoa: unknown[][] = [
    ["操作记录"],
    ["序号", "时间", "操作人", "模块", "操作", "内容"],
  ];
  [...rows]
    .sort((a, b) => (a.at || "").localeCompare(b.at || ""))
    .forEach((e, i) => {
      aoa.push([i + 1, fmt(e.at), e.userName, e.module, e.action, detailPlain(e.detail)]);
    });
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [{ wch: 6 }, { wch: 20 }, { wch: 12 }, { wch: 12 }, { wch: 16 }, { wch: 60 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "操作记录");
  const name = from || to ? `操作记录_${from || "起始"}_${to || "至今"}.xlsx` : "操作记录_全部.xlsx";
  XLSX.writeFile(wb, name);
}

function AuditPage() {
  const [rows, setRows] = React.useState<AuditEntry[]>([]);
  const [q, setQ] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [admin, setAdmin] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [edit, setEdit] = React.useState<AuditEntry | null>(null);
  /** 批量删除的勾选（管理员）：接口早支持 ?ids=，界面一直没入口（A 组报告第 41 项） */
  const [selected, setSelected] = React.useState<string[]>([]);
  const canView = useCan("audit.view");
  async function load() {
    const next = await fetchAudit();
    setRows(next);
    // 记录被删/被筛掉后，勾选里不能留着不存在的 id
    setSelected((s) => s.filter((id) => next.some((e) => e.id === id)));
    const s = await authStatus();
    setAdmin(s.user?.role === "admin");
  }
  React.useEffect(() => {
    load();
  }, []);
  const list = React.useMemo(() => {
    const s = q.trim();
    let out = rows;
    if (from) out = out.filter((e) => datePart(e.at) >= from);
    if (to) out = out.filter((e) => datePart(e.at) <= to);
    if (s) out = out.filter((e) => [e.userName, e.action, e.detail, e.module, fmt(e.at)].some((x) => x.includes(s)));
    return out;
  }, [rows, q, from, to]);
  const pager = usePager("audit", list, [q, from, to].join("|"));
  const pageRows = pager.rows;
  function doExport() {
    if (!list.length) {
      toast.error("当前没有可导出的记录");
      return;
    }
    exportAudit(list, from, to);
  }
  return (
    <Need perm="audit.view">
      <div className="space-y-5">
        <header>
          <h1 className="font-display text-2xl font-semibold">操作记录</h1>
          <p className="mt-1 text-sm text-muted">
            人员、考勤、发放、合同、登录、权限都会记下来。
            {admin ? "只有管理员能改或删记录。" : "不能改记录，有问题找管理员。"}
          </p>
        </header>
        <div className="flex flex-wrap items-center gap-2">
          <Input className="max-w-xs" placeholder="搜姓名 / 操作 / 内容" value={q} onChange={(e) => setQ(e.target.value)} />
          <Input
            type="date"
            className="h-9 w-40"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="开始日期"
          />
          <span className="text-sm text-muted">至</span>
          <Input
            type="date"
            className="h-9 w-40"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label="结束日期"
          />
          {(from || to) && (
            <button type="button" className="text-xs text-muted hover:text-ink" onClick={() => { setFrom(""); setTo(""); }}>
              清除区间
            </button>
          )}
          <Button variant="outline" type="button" onClick={() => void load()}>
            刷新
          </Button>
          <Button type="button" onClick={doExport}>
            导出
          </Button>
        </div>
        {admin ? (
          <div className="flex flex-wrap gap-2">
            <Input className="max-w-sm" placeholder="管理员补记一条说明" value={note} onChange={(e) => setNote(e.target.value)} />
            <Button
              type="button"
              onClick={async () => {
                if (!note.trim()) return;
                await logOp("备注", note.trim(), "操作记录");
                setNote("");
                await load();
                toast.success("已记下");
              }}
            >
              补记
            </Button>
            {/* 批量删：接口 DELETE /api/audit?ids=a,b 早就支持（实测 76→74），界面上一直没有入口 */}
            <Button
              variant="danger"
              type="button"
              disabled={!selected.length}
              onClick={async () => {
                if (!selected.length) return;
                if (
                  !confirm(
                    `删除选中的 ${selected.length} 条操作记录？\n\n删除后无法恢复，之后查不到这些操作。`,
                  )
                )
                  return;
                const r = await bookFetch(`/api/audit?ids=${encodeURIComponent(selected.join(","))}`, {
                  method: "DELETE",
                  credentials: "include",
                });
                if (!r.ok) {
                  toast.error(`删除失败（${r.status}）`);
                  return;
                }
                const n = selected.length;
                setSelected([]);
                await load();
                toast.success(`已删除 ${n} 条操作记录`);
              }}
            >
              删除所选（{selected.length}）
            </Button>
          </div>
        ) : null}
        <WideTable id="audit" pager={pager as any}>
          <table className="wide-table text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                {admin ? (
                  <th className="w-10 p-3">
                    <input
                      type="checkbox"
                      className="size-4"
                      aria-label="全选本页操作记录"
                      checked={pageRows.length > 0 && pageRows.every((e) => selected.includes(e.id))}
                      onChange={(ev) => {
                        const ids = pageRows.map((e) => e.id);
                        setSelected((s) => (ev.target.checked ? [...new Set([...s, ...ids])] : s.filter((id) => !ids.includes(id))));
                      }}
                    />
                  </th>
                ) : null}
                <th className="p-3">时间</th>
                <th className="p-3">操作人</th>
                <th className="p-3">模块</th>
                <th className="p-3">操作</th>
                <th className="p-3">内容</th>
                {admin ? <th className="p-3">管理</th> : null}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((e) => (
                <tr key={e.id} className="border-b border-line last:border-0">
                  {admin ? (
                    <td className="p-3">
                      <input
                        type="checkbox"
                        className="size-4"
                        aria-label={`选择 ${fmt(e.at)} 的操作记录`}
                        checked={selected.includes(e.id)}
                        onChange={(ev) =>
                          setSelected((s) => (ev.target.checked ? [...s, e.id] : s.filter((id) => id !== e.id)))
                        }
                      />
                    </td>
                  ) : null}
                  <td className="whitespace-nowrap p-3">{fmt(e.at)}</td>
                  <td className="p-3">{e.userName}</td>
                  <td className="p-3">{e.module}</td>
                  <td className="p-3">
                    {edit?.id === e.id ? (
                      <Input className="h-8" value={edit.action} onChange={(ev) => setEdit({ ...edit, action: ev.target.value })} />
                    ) : (
                      e.action
                    )}
                  </td>
                  <td className="p-3">
                    {edit?.id === e.id ? (
                      <Input className="h-8" value={edit.detail} onChange={(ev) => setEdit({ ...edit, detail: ev.target.value })} />
                    ) : (
                      // B17：关键改写类操作的「改动前 → 改动后」在这里可展开查看（不展开时与以前一样）
                      <DetailCell detail={e.detail} />
                    )}
                  </td>
                  {admin ? (
                    <td className="whitespace-nowrap p-3">
                      {edit?.id === e.id ? (
                        <>
                          <Button
                            size="sm"
                            type="button"
                            onClick={async () => {
                              const r = await bookFetch("/api/audit", {
                                method: "PUT",
                                credentials: "include",
                                headers: { "content-type": "application/json" },
                                body: JSON.stringify(edit),
                              });
                              // 以前不看 res.ok：保存失败（如权限不够）也会提示「已保存」
                              if (!r.ok) {
                                toast.error(`保存失败（${r.status}）`);
                                return;
                              }
                              setEdit(null);
                              await load();
                              toast.success("已保存");
                            }}
                          >
                            保存
                          </Button>
                          <Button size="sm" variant="ghost" type="button" onClick={() => setEdit(null)}>
                            取消
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button size="sm" variant="outline" type="button" onClick={() => setEdit(e)}>
                            编辑
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={async () => {
                              // 确认框要写清「删哪条、删了会怎样」：列表里每行都有删除按钮，
                              // 只问一句「删除这条记录？」极易删错行，而操作记录是追溯谁改了什么的唯一凭据
                              if (
                                !confirm(
                                  `删除这条操作记录？\n\n${fmt(e.at)}  ${e.userName}  ${e.action}\n\n删除后无法恢复，之后查不到这次操作。`,
                                )
                              )
                                return;
                              const r = await bookFetch(`/api/audit?id=${encodeURIComponent(e.id)}`, { method: "DELETE", credentials: "include" });
                              if (!r.ok) {
                                toast.error(`删除失败（${r.status}）`);
                                return;
                              }
                              await load();
                            }}
                          >
                            删除
                          </Button>
                        </>
                      )}
                    </td>
                  ) : null}
                </tr>
              ))}
              {!list.length ? (
                <tr>
                  <td colSpan={admin ? 6 : 5} className="py-8 text-center text-sm text-muted">
                    {canView ? "还没有操作记录。" : ""}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </WideTable>
      </div>
    </Need>
  );
}

export const Route = createFileRoute("/audit")({
  component: AuditPage,
});
