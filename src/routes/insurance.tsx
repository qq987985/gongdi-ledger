import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Input, Label } from "~/components/ui/input";
import { WideTable, usePager } from "~/components/wide-table";
import { Need, useCanSave } from "~/components/can";
import { useApp } from "~/lib/store";
import { captureBookRequest, currentBookOwnerKey } from "~/lib/book-request";
import { ledgerDraftIdentitySnapshot, ledgerIdentitySnapshot, subscribeLedgerContext } from "~/lib/nas-sync";
import { daysBetween, localToday } from "~/lib/dates";
import { uid, money } from "~/lib/utils";
import { round2 } from "~/lib/wage";
import { TplLink, InsuranceMemberImport } from "~/components/excel-import";
import { DocActions, setDoc, renameFile } from "~/components/doc-actions";
import { useGuardedClose } from "~/lib/confirm-close";
import type { InsuranceMember, InsurancePolicy } from "~/lib/types";
import {
  COMBINED_POLICY_NOTE,
  datePart,
  emptyMember,
  emptyPolicy,
  isActive,
  memberDays,
  periodUnsetNotice,
  prevDayEnd,
} from "~/lib/insurance";
import { permLabel } from "~/lib/perms";
import { blockedWrite } from "~/lib/readonly";
import { ALL_BUCKETS, bucketRaw } from "~/lib/buckets";
import {
  filterMembers,
  groupTotals,
  leaderBuckets,
  leaderSummary as leaderSummaryOf,
  linkedPolicyTargets,
  policyPairs,
  canPairPolicies,
  type PolicyPair,
  memberCalc,
  memberStats,
} from "~/lib/insurance-stats";

// 统一用 dates.ts 的 localToday()，不再各自手写当天日期
const today = localToday;
const PAIR_CONFLICT_HINT = "组合险关系有冲突，人员改动和导入仅保存在当前保单。请编辑保单，选「不组合（单独保单）」并保存，再选择搭档。";

/**
 * 打印件的**单据抬头**（1.8.11）：哪一张保单、哪个班组、什么在保状态。
 * 它被写进打印表格 `thead` 的第一行 —— 表头跨页重复，所以被裁开分发的**续页也认得出是哪张单**
 * （原来这行只印在第 1 页的页头，第 2 页顶上只剩列标题）。唯一实现，明细表与「按班组汇总」共用。
 */
function policyCaption(policy: Pick<InsurancePolicy, "policyNo" | "name">, leader: string, status: string): string {
  const statusText = status === "active" ? "在保" : status === "ended" ? "已结束" : "";
  return [
    "团体保险人员清单",
    `${policy.policyNo}${policy.name ? ` · ${policy.name}` : ""}`,
    leader !== ALL_BUCKETS ? `队长：${bucketRaw(leader) || "未分班组"}` : "",
    statusText,
  ]
    .filter(Boolean)
    .join(" · ");
}

function safeFileBase(s: string): string {
  return (s || "").replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "").trim();
}

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <Label>
        {label}
        {required ? <span className="ml-0.5 text-danger">*</span> : null}
      </Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function DateTimeField({
  label,
  value,
  defaultTime,
  onChange,
  required,
}: {
  label: string;
  value: string;
  defaultTime: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  const date = datePart(value);
  return (
    <Field label={label} required={required}>
      <Input
        type="date"
        value={date}
        onChange={(e) => {
          const d = e.target.value;
          onChange(d ? `${d} ${defaultTime}` : "");
        }}
      />
    </Field>
  );
}

/** 弹窗内部的「取消」按钮通过 context 拿到带脏检查的关闭，保证所有出口口径一致 */
const ModalCloseCtx = React.createContext<() => void>(() => {});

function ModalCancelButton({ children }: { children?: React.ReactNode }) {
  const requestClose = React.useContext(ModalCloseCtx);
  return (
    <Button variant="outline" type="button" onClick={requestClose}>
      {children || "取消"}
    </Button>
  );
}

function Modal({ title, onClose, children, dirty = false }: { title: string; onClose: () => void; children: React.ReactNode; dirty?: boolean }) {
  const { markDirty, requestClose } = useGuardedClose(onClose);
  React.useEffect(() => { if (dirty) markDirty(); }, [dirty, markDirty]);
  return (
    <ModalCloseCtx.Provider value={requestClose}>
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 md:items-center md:p-6" onClick={requestClose}>
        <div
          // 1.8.8 D6：小屏不再用 max-h-screen（100vh 会超出可视区、顶部按钮被裁）
          className="max-h-[calc(100dvh-4rem)] w-full max-w-md overflow-y-auto rounded-t-xl border border-line bg-surface p-5 shadow-panel md:max-h-[calc(100dvh-3rem)] md:rounded-xl"
          onClick={(e) => e.stopPropagation()}
          onChange={markDirty}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{title}</h2>
            <button type="button" className="text-sm text-muted hover:text-ink" onClick={requestClose}>
              关闭
            </button>
          </div>
          {children}
        </div>
      </div>
    </ModalCloseCtx.Provider>
  );
}

function InsurancePage() {
  const { policyId, policyBook } = Route.useSearch();
  const identity = React.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
  const draftIdentity = React.useSyncExternalStore(subscribeLedgerContext, ledgerDraftIdentitySnapshot, () => 0);
  // 同册拉取时保留草稿，换册后重新选择保单和人员。
  return <InsuranceLedger key={JSON.stringify([draftIdentity, policyId, policyBook])} identity={identity} policyId={policyId} policyBook={policyBook} />;
}

function InsuranceLedger({ identity, policyId, policyBook }: { identity: string | null; policyId?: string; policyBook?: string }) {
  const policies = useApp((s) => s.insurancePolicies || []);
  const members = useApp((s) => s.insuranceMembers || []);
  const pairs = React.useMemo(() => policyPairs(policies), [policies]);
  const upsertPolicy = useApp((s) => s.upsertPolicy);
  const removePolicies = useApp((s) => s.removePolicies);
  const upsertMember = useApp((s) => s.upsertMember);
  const removeMembers = useApp((s) => s.removeMembers);
  const replaceMembers = useApp((s) => s.replaceMembers);
  const canEdit = useCanSave("insurance.edit");

  function mayWrite() {
    if (!identity || ledgerIdentitySnapshot() !== identity) {
      toast.error("台账已切换或正在加载，请稍后重新核对保单。");
      return false;
    }
    return !blockedWrite("insurance.edit", permLabel("insurance.edit"));
  }

  // 挂钩的保单共用一套名单：把某个保单的人员清单同步到所有与之挂钩的保单（双向）
  // 互挂目标的计算（唯一实现）在 lib/insurance-stats.ts 的 linkedPolicyTargets，页面只调不算
  function syncLinked(fromPolicyId: string) {
    if (!identity || ledgerIdentitySnapshot() !== identity) return;
    const st = useApp.getState();
    const all = st.insurancePolicies || [];
    const members = st.insuranceMembers || [];
    const fromMembers = members.filter((m) => m.policyId === fromPolicyId);
    const targets = new Set(linkedPolicyTargets(all, fromPolicyId));
    if (!targets.size) return;
    const others = members.filter((m) => m.policyId !== fromPolicyId && !targets.has(m.policyId));
    // 保留来源保单的成员，再把副本同步到挂钩保单
    const result = [...others, ...fromMembers];
    for (const linkedId of targets) {
      for (const m of fromMembers) result.push({ ...m, id: uid(), policyId: linkedId });
    }
    st.setInsuranceMembers(result);
  }

  const [selectedId, setSelectedId] = React.useState("");
  const [leader, setLeader] = React.useState(ALL_BUCKETS);
  const [statusFilter, setStatusFilter] = React.useState("");
  const [policyEdit, setPolicyEdit] = React.useState<InsurancePolicy | null>(null);
  const policySession = React.useRef(0);
  React.useEffect(() => () => { policySession.current++; }, []);
  const originalPolicy = React.useRef<InsurancePolicy | null>(null);
  const openedPair = React.useRef<PolicyPair | undefined>(undefined);
  const [unlinkConflict, setUnlinkConflict] = React.useState(false);
  const pendingFiles = React.useRef(new Map<string, File>());
  const [savingPolicy, setSavingPolicy] = React.useState(false);
  const savingSession = React.useRef<number | null>(null);

  function openPolicy(value: InsurancePolicy | null) {
    policySession.current++;
    originalPolicy.current = value;
    openedPair.current = value ? pairs.get(value.id) : undefined;
    setUnlinkConflict(false);
    pendingFiles.current.clear();
    savingSession.current = null;
    setSavingPolicy(false);
    setPolicyEdit(value ? {
      ...value, contracts: Array.isArray(value.contracts) ? value.contracts : [],
      linkedPolicyId: openedPair.current?.partnerId || value.linkedPolicyId || "",
    } : null);
  }

  function stageContract(file: File, previousId?: string) {
    if (!policyEdit || !mayWrite()) return;
    if (!file.size) { toast.error("文件为空，请选择有内容的文件"); return; }
    const parts = [policyEdit.policyNo, policyEdit.buyer, datePart(policyEdit.periodStart).replace(/-/g, "")]
      .map(safeFileBase).filter(Boolean);
    const named = previousId ? file : renameFile(file, parts.join("-") || "保险合同");
    const contract = { id: uid(), fileName: named.name };
    if (previousId) pendingFiles.current.delete(previousId);
    pendingFiles.current.set(contract.id, named);
    setPolicyEdit({ ...policyEdit, contracts: previousId
      ? policyEdit.contracts.map((c) => c.id === previousId ? contract : c)
      : [...policyEdit.contracts, contract] });
  }
  const [memberEdit, setMemberEdit] = React.useState<InsuranceMember | null>(null);
  const [replaceState, setReplaceState] = React.useState<{ target: InsuranceMember; name: string; leader: string; startDate: string; remark: string } | null>(null);

  const linkedPolicy = identity && policyBook && policyBook === currentBookOwnerKey() ? policies.find((p) => p.id === policyId) : undefined;
  const selected = policies.find((p) => p.id === selectedId) || (policyId ? linkedPolicy : policies[0]) || null;
  const selId = selected?.id || "";

  const policyMembers = React.useMemo(() => members.filter((m) => m.policyId === selId), [members, selId]);
  // 下拉来自**当前保单**的真实分组（含「未分班组」），不再从所有保单里取非空队长
  const leaders = React.useMemo(() => leaderBuckets(policyMembers), [policyMembers]);
  const shownMembers = React.useMemo(
    () => filterMembers(policyMembers, { leader, status: statusFilter }),
    [policyMembers, leader, statusFilter],
  );
  const memberPager = usePager("insurance-members", shownMembers, [selId, leader, statusFilter].join("|"));

  const periodDays = selected ? daysBetween(selected.periodStart, selected.periodEnd) : 0;
  const premiumPerPerson = selected?.premiumPerPerson || 0;
  const headcount = selected?.headcount || 0;
  const coverage = selected?.coverage || 0;
  const totalPremium = premiumPerPerson * headcount;
  const perPersonDaily = periodDays > 0 ? premiumPerPerson / periodDays : 0;
  // B-12①（1.8.14）：保险期没填好 → 保险期天数 0 → 本单每人保费静默为 0。
  // 口径不改，只在屏幕上把原因写出来（打印件表头也带一句，见下方 print-only）。
  const periodNotice = periodUnsetNotice(selected);
  // 使用天数统一夹紧到保单期，手填越界不参与结算（唯一实现在 lib/insurance.ts）
  const calc = React.useMemo(() => memberCalc(selected), [selected?.id, selected?.periodStart, selected?.periodEnd, premiumPerPerson]);
  const md = calc.days;
  const settleOf = calc.settle;
  // 人数/人天/保费全部按**当前筛选后的名单**统计（以前在保人数是全量、人天是筛选后，同一行里两个口径），
  // 与下面的表格、打印件同源
  const stats = React.useMemo(() => memberStats(shownMembers, calc), [shownMembers, calc]);
  const shownPersonDays = stats.personDays;
  const shownSettle = stats.settle;
  const activeCount = stats.activeCount;
  const endedCount = stats.endedCount;

  // 打印清单下边的按班组（队长）汇总：人数 / 累计人天 / 保费金额
  const leaderSummary = React.useMemo(() => leaderSummaryOf(shownMembers, calc), [shownMembers, calc]);
  // 分组表表尾合计 = 分组各行之和（同一个数组算出来的，不会与明细/屏幕对不上）
  const grouped = React.useMemo(() => groupTotals(leaderSummary), [leaderSummary]);

  async function savePolicy() {
    const session = policySession.current;
    if (!policyEdit || savingSession.current === session) return;
    if (!policyEdit.policyNo.trim()) {
      toast.error("保单号必填");
      return;
    }
    const pno = policyEdit.policyNo.trim();
    // 只读账号：服务端 PUT 台账会 403，本机改了也存不下去，不许弹「已保存」
    if (!mayWrite()) return;
    if (policyEdit.id && !policies.some((p) => p.id === policyEdit.id)) {
      toast.error("这份保单已移除，请重新核对。");
      return;
    }
    const linkedId = policyEdit.linkedPolicyId || "";
    const sourceId = policyEdit.id;
    function checkPair(): boolean {
      const live = policyPairs(useApp.getState().insurancePolicies || []);
      const source = live.get(sourceId);
      if (source?.partnerId !== openedPair.current?.partnerId || source?.conflict !== openedPair.current?.conflict) {
        toast.error("组合险关系已改变，请重新打开保单核对。");
        return false;
      }
      if (source?.conflict && !unlinkConflict) {
        toast.error(PAIR_CONFLICT_HINT);
        return false;
      }
      if (linkedId && !canPairPolicies(live, sourceId, linkedId)) {
        toast.error("该保单已与其他保单组合或已移除，请重新选择未组合的保单。");
        return false;
      }
      return true;
    }
    if (!checkPair()) return;
    const request = captureBookRequest();
    const contracts = [];
    savingSession.current = session;
    setSavingPolicy(true);
    try {
      for (const contract of policyEdit.contracts) {
        const { id, fileName } = contract;
        const file = pendingFiles.current.get(id);
        const savedName = file ? await setDoc(id, "insurance", file, { request }) : fileName;
        if (ledgerIdentitySnapshot() !== identity || policySession.current !== session) return;
        contracts.push({ ...contract, fileName: savedName });
      }
    } catch (err) {
      if (policySession.current === session) toast.error(err instanceof Error ? err.message : "合同上传失败，请重试。");
      return;
    } finally {
      if (policySession.current === session) {
        savingSession.current = null;
        setSavingPolicy(false);
      }
    }
    if (!mayWrite() || !checkPair()) return;
    const current = useApp.getState().insurancePolicies || [];
    if (policyEdit.id && JSON.stringify(current.find((p) => p.id === policyEdit.id)) !== JSON.stringify(originalPolicy.current)) {
      toast.error("保单已变动，请重新打开保单核对后再保存。");
      return;
    }
    const dup = current.find((p) => p.policyNo === pno && p.id !== policyEdit.id);
    if (dup) {
      toast.error(`保单号「${pno}」已经用在另一张保单上（${dup.company || dup.name || "未命名"}）。`);
      return;
    }
    const id = policyEdit.id || uid();
    upsertPolicy({ ...policyEdit, contracts, id, policyNo: pno, linkedPolicyId: linkedId });
    // 组合险互相挂：只在一个保单上选一次，另一个保单自动反向挂上
    const st = useApp.getState();
    const all = st.insurancePolicies || [];
    for (const p of all) {
      if (p.id !== id && p.linkedPolicyId === id && p.id !== linkedId) {
        st.upsertPolicy({ ...p, linkedPolicyId: "" });
      }
    }
    if (linkedId) {
      const target = all.find((p) => p.id === linkedId);
      if (target && target.linkedPolicyId !== id) {
        st.upsertPolicy({ ...target, linkedPolicyId: id });
      }
    }
    setSelectedId(id);
    openPolicy(null);
    toast.success(linkedId ? "已保存保单，两张保单已互相挂钩为组合险" : "已保存保单");
  }

  function saveMember() {
    if (!memberEdit) return;
    if (!mayWrite()) return;
    if (!memberEdit.name.trim()) {
      toast.error("姓名必填");
      return;
    }
    if (memberEdit.policyId !== selId || (memberEdit.id && !policyMembers.some((m) => m.id === memberEdit.id))) {
      toast.error("原保单或被保人已变更，请重新打开核对。");
      return;
    }
    upsertMember({ ...memberEdit, id: memberEdit.id || uid() });
    syncLinked(memberEdit.policyId);
    setMemberEdit(null);
    toast.success("已保存人员");
  }

  function confirmReplace() {
    if (!replaceState) return;
    if (!mayWrite()) return;
    if (!replaceState.name.trim()) {
      toast.error("新姓名必填");
      return;
    }
    if (!replaceState.startDate) {
      toast.error("开始日期必填");
      return;
    }
    const { target } = replaceState;
    const source = policyMembers.find((m) => m.id === target.id);
    if (!source || source.policyId !== target.policyId || source.name !== target.name ||
      source.startDate !== target.startDate || source.endDate !== target.endDate) {
      toast.error("原保单或被替换人的记录已变更，请重新打开核对。");
      return;
    }
    const startDay = datePart(replaceState.startDate);
    const policy = policies.find((p) => p.id === target.policyId);
    const newEnd = prevDayEnd(replaceState.startDate);
    const origEnd = target.endDate || "";
    // 已结束（或结束早于替换日）的人员不延长保险段：结束时间取「原结束」和「替换日前一天 23:59」中较早者
    const endDate = origEnd && origEnd < newEnd ? origEnd : newEnd;
    if (origEnd && origEnd.slice(0, 10) < startDay) {
      toast.warning(`「${target.name}」已于 ${datePart(origEnd)} 结束保险，本次替换不会延长其保险段；新人员从 ${startDay} 起算。`);
    }
    // 被替换人：结束 = 前一天 23:59（不晚于原结束时间）
    upsertMember({ ...source, endDate });
    // 替换人：开始 = 当天 00:00，结束 = 保险到期时间
    upsertMember({
      id: uid(),
      policyId: target.policyId,
      name: replaceState.name.trim(),
      leader: replaceState.leader,
      startDate: `${startDay} 00:00`,
      endDate: policy?.periodEnd || "",
      remark: replaceState.remark,
    });
    syncLinked(target.policyId);
    setReplaceState(null);
    toast.success(`已用「${replaceState.name.trim()}」替换「${target.name}」`);
  }

  function delPolicy(p: InsurancePolicy) {
    if (!mayWrite()) return;
    if (!confirm(`删除保单「${p.policyNo}」？\n\n会同时删除该保单下的所有保险人员。`)) return;
    removePolicies([p.id]);
    toast.success("已删除保单");
  }

  function delMember(m: InsuranceMember) {
    if (!mayWrite()) return;
    if (!confirm(`删除被保人「${m.name}」？`)) return;
    removeMembers([m.id]);
    syncLinked(m.policyId);
    toast.success("已删除");
  }

  return (
    <Need perm="insurance.view">
      <div className="no-print space-y-5" inert={identity === null}>
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold">团体保险</h1>
            <p className="mt-1 text-sm text-muted">
              保单、被保人、替换与天数统计。这里的人员与「人员」模块完全隔离。
            </p>
            <p className="mt-1 max-w-3xl text-xs text-subtle">{COMBINED_POLICY_NOTE}</p>
          </div>
        </header>

        <section className="rounded-xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">保单</h2>
              <p className="mt-1 text-sm text-muted">点一张保单查看它的被保人。一个保单一个保险期，天数 = 结束 − 开始 + 1。</p>
            </div>
            {canEdit ? (
              <Button size="sm" type="button" onClick={() => openPolicy(emptyPolicy())}>
                ＋ 新增保单
              </Button>
            ) : null}
          </div>
          {identity && policyId && !selectedId && !linkedPolicy ? (
            <p className="mt-3 text-sm text-warn" role="status">此保单已移除或属于其他台账。请核对当前台账，或从下方重新选择保单。</p>
          ) : null}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {policies.map((p) => {
              const pm = members.filter((m) => m.policyId === p.id);
              const active = pm.filter((m) => isActive(m)).length;
              const ended = pm.length - active;
              const polActive = p.periodEnd ? p.periodEnd.slice(0, 10) >= today() : true;
              return (
                <div
                  key={p.id}
                  className={`cursor-pointer rounded-xl border bg-surface p-5 transition-colors ${selId === p.id ? "border-accent bg-accent-soft/50" : "border-line hover:border-accent"}`}
                  onClick={() => setSelectedId(p.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="icon-c flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg" style={{ background: "var(--color-accent-soft)", color: "var(--color-accent-strong)" }}>
                      🛡️
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-bold">{p.policyNo}</div>
                      <div className="mt-0.5 truncate text-xs text-muted">{p.company || p.name || "未命名保单"}</div>
                    </div>
                    <span className={`pill ${polActive ? "pill-ok" : "pill-gray"}`}>{polActive ? "在保" : "已结束"}</span>
                  </div>
                  <div className="mt-4 space-y-1 text-sm text-muted">
                    <div>
                      保险期 <b className="tabular-nums text-ink">{datePart(p.periodStart) || "—"} → {datePart(p.periodEnd) || "—"}</b> · <b className="tabular-nums text-ink">{daysBetween(p.periodStart, p.periodEnd) || "-"}</b> 天
                    </div>
                    <div>
                      每人保费 <b className="tabular-nums text-ink">{money(p.premiumPerPerson || 0)}</b> × <b className="tabular-nums text-ink">{p.headcount || 0}</b> 人 = 总保费 <b className="tabular-nums text-ink">{money((p.premiumPerPerson || 0) * (p.headcount || 0))}</b>
                    </div>
                    <div>
                      在保 <b className="tabular-nums text-ink">{active}</b> 人 · 已结束 <b className="tabular-nums text-ink">{ended}</b> 人 · 累计人天 <b className="tabular-nums text-ink">{pm.reduce((s, m) => s + memberDays(m, { start: p.periodStart, end: p.periodEnd }), 0) || 0}</b>
                    </div>
                    {pairs.get(p.id)?.conflict ? <div className="text-xs text-warn">组合险关系冲突</div> : pairs.get(p.id)?.partnerId ? (
                      <div className="text-xs text-subtle">
                        ↔ 组合险：{policies.find((x) => x.id === pairs.get(p.id)?.partnerId)?.policyNo}
                      </div>
                    ) : null}
                  </div>
                  {canEdit ? (
                    <div className="mt-4 flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" variant="outline" className="flex-1" type="button" onClick={() => openPolicy(p)}>
                        编辑
                      </Button>
                      <Button size="sm" variant="ghost" className="flex-1" type="button" onClick={() => delPolicy(p)}>
                        删除
                      </Button>
                    </div>
                  ) : null}
                </div>
              );
            })}
            {!policies.length ? (
              <div className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted md:col-span-2">
                还没有保单。
                {/* 只读账号看不到「新增保单」按钮：别再指着不存在的按钮，免得用户以为软件坏了 */}
                {canEdit ? "点「新增保单」开始。" : "等有保单后这里会显示，需要新增请让管理员开通「团体保险」编辑权限。"}
              </div>
            ) : null}
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5">
          {selected ? (
            <>
              <div className="mt-2 grid gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-2 lg:grid-cols-3">
                <span>保险期天数 <b className="tabular-nums text-ink">{periodDays || "—"}</b></span>
                <span>每人保费 <b className="tabular-nums text-ink">{money(premiumPerPerson)}</b> 元</span>
                <span>人数 <b className="tabular-nums text-ink">{headcount}</b></span>
                <span>保额/人 <b className="tabular-nums text-ink">{money(coverage)}</b> 元</span>
                <span>总保费 <b className="tabular-nums text-ink">{money(totalPremium)}</b> 元</span>
                <span>每人每天 <b className="tabular-nums text-ink">{money(round2(perPersonDaily))}</b> 元</span>
                <span>在保 <b className="tabular-nums text-ink">{activeCount}</b> 人 · 已结束 <b className="tabular-nums text-ink">{endedCount}</b> 人</span>
                <span>累计人天 <b className="tabular-nums text-ink">{round2(shownPersonDays)}</b></span>
                <span>保费合计 <b className="tabular-nums text-ink">{money(round2(shownSettle))}</b> 元</span>
              </div>
              <p className="mt-1 text-xs text-subtle">
                每人每天 = 每人保费 ÷ 保险期天数；每人保费 = 每人每天 × 使用天数。
              </p>
              <p className="mt-1 text-xs text-subtle">
                同一人被替换后又回来会分成多段，各段实际天数、保费自动累加（下表按段显示）。
              </p>
              {/* B-12①：保险期算不出天数时，保费全为 0 不是「本来就该 0」，必须写明原因 */}
              {periodNotice ? <p className="mt-2 text-sm text-warn">{periodNotice}</p> : null}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select className="field-select h-9 w-auto" value={leader} onChange={(e) => setLeader(e.target.value)} aria-label="按队长筛选">
                  <option value={ALL_BUCKETS}>全部队长</option>
                  {leaders.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <select className="field-select h-9 w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="按在保状态筛选">
                  <option value="">全部状态</option>
                  <option value="active">在保</option>
                  <option value="ended">已结束</option>
                </select>
                <Button size="sm" variant="outline" type="button" onClick={() => window.print()}>
                  打印清单
                </Button>
                {canEdit ? <>
                  <Button size="sm" variant="outline" type="button" onClick={() => setMemberEdit(emptyMember(selId))}>
                    新增人员
                  </Button>
                  <TplLink href="/api/file/insurance-member-template" filename="保险人员导入模板.xlsx" />
                  <InsuranceMemberImport key={selId} policyId={selId}
                    beforeApply={() => !policyPairs(useApp.getState().insurancePolicies).get(selId)?.conflict || confirm(`${PAIR_CONFLICT_HINT}\n\n继续导入当前保单？`)}
                    onImported={() => syncLinked(selId)} />
                </> : null}
              </div>
              {pairs.get(selId)?.conflict ? <p role="status" className="mt-3 text-sm text-warn">{PAIR_CONFLICT_HINT}</p> : null}
              <h3 className="mt-4 font-semibold">参保人员（保单号：{selected.policyNo}）</h3>
              <WideTable id="insurance-members" pager={memberPager as any}>
                <table className="wide-table text-sm">
                  <thead className="border-b border-line text-xs text-muted">
                    <tr>
                      <th className="p-3">序号</th>
                      <th className="p-3">姓名</th>
                      <th className="p-3">队长</th>
                      <th className="p-3">开始日期</th>
                      <th className="p-3">结束日期</th>
                      <th className="p-3">使用天数</th>
                      <th className="p-3">保费(元)</th>
                      <th className="p-3">备注</th>
                      {canEdit ? (
                        <th className="p-3">操作</th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody>
                    {memberPager.rows.map((m: InsuranceMember, i: number) => (
                      <tr key={m.id} className="border-b border-line last:border-0">
                        <td className="p-3 tabular-nums text-muted">{(memberPager.page - 1) * memberPager.size + i + 1}</td>
                        <td className="p-3 font-medium">{m.name}</td>
                        <td className="p-3">{m.leader}</td>
                        <td className="p-3 whitespace-nowrap">{datePart(m.startDate) || "—"}</td>
                        <td className="p-3 whitespace-nowrap">
                          {m.endDate ? (
                            <>
                              {datePart(m.endDate)}
                              {isActive(m) ? <span className="ml-1 text-ok">在保</span> : null}
                            </>
                          ) : (
                            <span className="text-ok">在保</span>
                          )}
                        </td>
                        <td className="p-3 tabular-nums">{md(m) || ""}</td>
                        <td className="p-3 tabular-nums">{money(settleOf(m))}</td>
                        <td className="p-3 text-muted">{m.remark}</td>
                        {canEdit ? (
                          <td className="whitespace-nowrap p-3">
                            <Button size="sm" variant="outline" type="button" onClick={() => setMemberEdit(m)}>
                              编辑
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              type="button"
                              onClick={() => setReplaceState({ target: m, name: "", leader: m.leader, startDate: today(), remark: "" })}
                            >
                              替换
                            </Button>
                            <Button size="sm" variant="ghost" type="button" onClick={() => delMember(m)}>
                              删除
                            </Button>
                          </td>
                        ) : null}
                      </tr>
                    ))}
                    {!shownMembers.length ? (
                      <tr>
                        <td colSpan={canEdit ? 9 : 8} className="py-8 text-center text-sm text-muted">
                          {leader !== ALL_BUCKETS ? "这个队长下面还没有人" : "还没有被保人。点「新增人员」或「导入人员」。"}
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </WideTable>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted">{policies.length ? "请选择要查看的保单。" : "先新增保单，再往保单里加被保人。"}</p>
          )}
        </section>

        {policyEdit ? (
          <Modal title={policyEdit.id ? "编辑保单" : "新增保单"} onClose={() => openPolicy(null)} dirty={policyEdit.contracts.length !== (originalPolicy.current?.contracts?.length || 0)}>
            <fieldset className="space-y-3" disabled={savingPolicy}>
              <Field label="保单号" required>
                <Input value={policyEdit.policyNo} onChange={(e) => setPolicyEdit({ ...policyEdit, policyNo: e.target.value })} />
              </Field>
              <Field label="购买保险的公司">
                <Input value={policyEdit.buyer} onChange={(e) => setPolicyEdit({ ...policyEdit, buyer: e.target.value })} />
              </Field>
              <Field label="名称（团体/项目）">
                <Input value={policyEdit.name} onChange={(e) => setPolicyEdit({ ...policyEdit, name: e.target.value })} />
              </Field>
              <Field label="保险公司">
                <Input value={policyEdit.company} onChange={(e) => setPolicyEdit({ ...policyEdit, company: e.target.value })} />
              </Field>
              <Field label="组合险保单（选一次即互相挂钩，换人一起换）">
                <select
                  className="field-select w-full"
                  value={openedPair.current?.conflict && !unlinkConflict ? "__conflict__" : policyEdit.linkedPolicyId}
                  onChange={(e) => {
                    setUnlinkConflict(openedPair.current?.conflict === true && !e.target.value);
                    setPolicyEdit({ ...policyEdit, linkedPolicyId: e.target.value });
                  }}
                >
                  {openedPair.current?.conflict && !unlinkConflict ? <option value="__conflict__" disabled>关系冲突，请先解除组合</option> : null}
                  <option value="">不组合（单独保单）</option>
                  {policies
                    .filter((p) => canPairPolicies(pairs, policyEdit.id, p.id))
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.policyNo}{p.name ? ` · ${p.name}` : ""}
                      </option>
                    ))}
                </select>
              </Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="每人保费(元)">
                  <Input type="number" min={0} value={policyEdit.premiumPerPerson || ""} onChange={(e) => setPolicyEdit({ ...policyEdit, premiumPerPerson: Number(e.target.value) })} />
                </Field>
                <Field label="人数">
                  <Input type="number" min={0} value={policyEdit.headcount || ""} onChange={(e) => setPolicyEdit({ ...policyEdit, headcount: Number(e.target.value) })} />
                </Field>
                <Field label="保额/人(元)">
                  <Input type="number" min={0} value={policyEdit.coverage || ""} onChange={(e) => setPolicyEdit({ ...policyEdit, coverage: Number(e.target.value) })} />
                </Field>
              </div>
              <DateTimeField
                label="保险期开始"
                value={policyEdit.periodStart}
                defaultTime="00:00"
                onChange={(v) => setPolicyEdit({ ...policyEdit, periodStart: v })}
              />
              <DateTimeField
                label="保险期结束"
                value={policyEdit.periodEnd}
                defaultTime="23:59"
                onChange={(v) => setPolicyEdit({ ...policyEdit, periodEnd: v })}
              />
              <Field label="保险合同（可多份）">
                <div className="space-y-2">
                  {policyEdit.contracts.map((c) => (
                    <div key={c.id} className="flex flex-wrap items-center gap-2">
                      <span className="w-full break-all text-xs">{c.fileName}{pendingFiles.current.has(c.id) ? "（待保存）" : ""}</span>
                      {pendingFiles.current.has(c.id) ? null : <DocActions id={c.id} kind="insurance" fileName={c.fileName} readOnly />}
                      <label className="btn cursor-pointer text-xs">替换
                        <input type="file" className="sr-only" accept=".pdf,.ofd,.xml,.jpg,.jpeg,.png,.webp,.xlsx,.xls" onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) stageContract(file, c.id);
                        }} />
                      </label>
                      <Button type="button" size="sm" variant="ghost" onClick={() => {
                        if (!mayWrite()) return;
                        pendingFiles.current.delete(c.id);
                        setPolicyEdit({ ...policyEdit, contracts: policyEdit.contracts.filter((x) => x.id !== c.id) });
                      }}>解除关联</Button>
                    </div>
                  ))}
                  <label className="btn inline-flex cursor-pointer items-center rounded-sm border border-line bg-surface text-xs hover:bg-accent-soft">
                    上传合同
                    <input type="file" accept=".pdf,.ofd,.xml,.jpg,.jpeg,.png,.webp" className="sr-only" onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) stageContract(file);
                    }} />
                  </label>
                </div>
              </Field>
              <Field label="备注">
                <Input value={policyEdit.remark} onChange={(e) => setPolicyEdit({ ...policyEdit, remark: e.target.value })} />
              </Field>
              <div className="flex justify-end gap-2 pt-1">
                <ModalCancelButton />
                <Button type="button" onClick={savePolicy}>
                  {savingPolicy ? "保存中…" : "保存"}
                </Button>
              </div>
            </fieldset>
          </Modal>
        ) : null}

        {memberEdit ? (
          <Modal title={memberEdit.id ? "编辑被保人" : "新增被保人"} onClose={() => setMemberEdit(null)}>
            <div className="space-y-3">
              <Field label="姓名" required>
                <Input value={memberEdit.name} onChange={(e) => setMemberEdit({ ...memberEdit, name: e.target.value })} />
              </Field>
              <Field label="队长">
                <Input list="ins-leader-list" value={memberEdit.leader} onChange={(e) => setMemberEdit({ ...memberEdit, leader: e.target.value })} />
                <datalist id="ins-leader-list">
                  {leaders
                    .filter((b) => !b.empty)
                    .map((b) => (
                      <option key={b.value} value={b.label} />
                    ))}
                </datalist>
              </Field>
              <DateTimeField
                label="开始日期"
                value={memberEdit.startDate}
                defaultTime="00:00"
                onChange={(v) => setMemberEdit({ ...memberEdit, startDate: v })}
                required
              />
              <DateTimeField
                label="结束日期（空=在保）"
                value={memberEdit.endDate}
                defaultTime="23:59"
                onChange={(v) => setMemberEdit({ ...memberEdit, endDate: v })}
              />
              <Field label="备注">
                <Input value={memberEdit.remark} onChange={(e) => setMemberEdit({ ...memberEdit, remark: e.target.value })} />
              </Field>
              <div className="flex justify-end gap-2 pt-1">
                <ModalCancelButton />
                <Button type="button" onClick={saveMember}>
                  保存
                </Button>
              </div>
            </div>
          </Modal>
        ) : null}

        {replaceState ? (
          <Modal title={`替换「${replaceState.target.name}」`} onClose={() => setReplaceState(null)}>
            <p className="text-sm text-muted">
              新加入的人从「{replaceState.startDate || "所选日期"} 00:00」起保，到保险到期结束；原「{replaceState.target.name}」的结束时间自动填成前一天 23:59。
            </p>
            <div className="mt-3 space-y-3">
              <Field label="新姓名" required>
                <Input value={replaceState.name} onChange={(e) => setReplaceState({ ...replaceState, name: e.target.value })} />
              </Field>
              <Field label="队长">
                <Input list="ins-leader-list" value={replaceState.leader} onChange={(e) => setReplaceState({ ...replaceState, leader: e.target.value })} />
                <datalist id="ins-leader-list">
                  {leaders
                    .filter((b) => !b.empty)
                    .map((b) => (
                      <option key={b.value} value={b.label} />
                    ))}
                </datalist>
              </Field>
              <Field label="替换生效日期（当天 00:00 起）" required>
                <Input
                  type="date"
                  value={datePart(replaceState.startDate)}
                  onChange={(e) => setReplaceState({ ...replaceState, startDate: e.target.value })}
                />
              </Field>
              <Field label="备注">
                <Input value={replaceState.remark} onChange={(e) => setReplaceState({ ...replaceState, remark: e.target.value })} />
              </Field>
              <div className="flex justify-end gap-2 pt-1">
                <ModalCancelButton />
                <Button type="button" onClick={confirmReplace}>
                  确认替换
                </Button>
              </div>
            </div>
          </Modal>
        ) : null}
      </div>

      {identity !== null && selected ? (
        <div className="print-only text-black">
          <article className="p-2">
            <header className="border-b-2 border-black pb-2 text-center">
              <div className="text-xl font-semibold">团体保险人员清单</div>
              <div className="mt-0.5 text-[11px]">{COMBINED_POLICY_NOTE}</div>
              {/* B-12①：纸面上也要写清「保费为什么全是 0」（保险期没填好），不能只有一串 0 */}
              {periodNotice ? <div className="mt-0.5 text-[11px] font-semibold">{periodNotice}</div> : null}
            </header>
            <table className="mt-3 w-full border-collapse text-center text-sm">
              <thead>
                {/* 1.8.11：单据抬头（哪张保单/哪个班组/什么状态）放进表头第一行 ——
                    明细表跨页时第 2 页顶上也会重复，用户裁开分发也认得出（见 styles.css 打印分页协议） */}
                <tr>
                  <th className="border border-black px-2 py-1 text-left font-semibold" colSpan={7}>
                    {policyCaption(selected, leader, statusFilter)}
                  </th>
                </tr>
                <tr>
                  {["序号", "姓名", "队长", "开始日期", "结束日期", "使用天数", "保费(元)"].map((h) => (
                    <th key={h} className="border border-black px-2 py-1 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...shownMembers]
                  .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || "") || a.name.localeCompare(b.name, "zh"))
                  .map((m, i) => (
                    <tr key={m.id}>
                      <td className="border border-black px-2 py-1">{i + 1}</td>
                      <td className="border border-black px-2 py-1">{m.name}</td>
                      <td className="border border-black px-2 py-1">{m.leader}</td>
                      <td className="border border-black px-2 py-1 whitespace-nowrap">{datePart(m.startDate) || "—"}</td>
                      <td className="border border-black px-2 py-1 whitespace-nowrap">{datePart(m.endDate) || "在保"}</td>
                      <td className="border border-black px-2 py-1">{md(m) || ""}</td>
                      <td className="border border-black px-2 py-1">{money(settleOf(m))}</td>
                    </tr>
                  ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <td className="border border-black px-2 py-1 text-right" colSpan={5}>
                    合计
                  </td>
                  <td className="border border-black px-2 py-1">{round2(shownPersonDays)}</td>
                  <td className="border border-black px-2 py-1">{money(round2(shownSettle))}</td>
                </tr>
              </tfoot>
            </table>

            {/* 1.8.10：容器级 `break-inside-avoid` 已删（明细表长时整块"按班组汇总"被推走、
                上一页留白）；改为标题 `print-title` + 行级不拆（styles.css 打印分页协议） */}
            <div className="mt-6">
              <div className="print-title text-center text-sm font-semibold">按班组汇总（保费）</div>
              <table className="mt-2 w-full border-collapse text-center text-sm">
                <thead>
                  {/* 汇总表也可能单独落在续页上：同样把保单抬头带在表头里 */}
                  <tr>
                    <th className="border border-black px-2 py-0.5 text-left font-semibold" colSpan={4}>
                      {policyCaption(selected, leader, statusFilter)}
                    </th>
                  </tr>
                  <tr>
                    {["班组（队长）", "人数", "累计人天", "保费(元)"].map((h) => (
                      <th key={h} className="border border-black px-2 py-0.5 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leaderSummary.map((g) => (
                    <tr key={g.leader}>
                      <td className="border border-black px-2 py-0.5">{g.leader}</td>
                      <td className="border border-black px-2 py-0.5">{g.count}</td>
                      <td className="border border-black px-2 py-0.5">{round2(g.days)}</td>
                      <td className="border border-black px-2 py-0.5">{money(round2(g.settle))}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-semibold">
                    <td className="border border-black px-2 py-0.5 text-right">合计</td>
                    <td className="border border-black px-2 py-0.5">{grouped.count}</td>
                    <td className="border border-black px-2 py-0.5">{round2(grouped.days)}</td>
                    <td className="border border-black px-2 py-0.5">{money(round2(grouped.settle))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </article>
        </div>
      ) : null}
    </Need>
  );
}

export const Route = createFileRoute("/insurance")({
  validateSearch: (search: Record<string, unknown>): { policyId?: string; policyBook?: string } => {
    if (typeof search.policyId !== "string" || !search.policyId.trim()) return {};
    return { policyId: search.policyId, policyBook: typeof search.policyBook === "string" ? search.policyBook : undefined };
  },
  component: InsurancePage,
});
