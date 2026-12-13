import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { u as permLabel } from "./perms-W-YPSXy6.js";
import { a as money, s as uid } from "./utils-ByBPGW40.js";
import { d as daysBetween, h as localToday, s as round2 } from "./wage-Bs1wF8aN.js";
import "./teams-BN6TcUbE.js";
import { _ as prevDayEnd, d as datePart, f as emptyMember, g as periodUnsetNotice, h as memberDays, m as isActive, p as emptyPolicy, u as COMBINED_POLICY_NOTE } from "./excel-1w7KPAH0.js";
import { S as inBucket, b as bucketRaw, x as groupBuckets, y as ALL_BUCKETS } from "./payments-stats-D3CVaUZy.js";
import { D as currentBookOwnerKey, T as captureBookRequest, v as toast } from "./audit-diff-Be8toFei.js";
import { n as useApp } from "./store-ChHHNVSJ.js";
import { d as ledgerDraftIdentitySnapshot, f as ledgerIdentitySnapshot, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
import { d as setDoc, l as renameFile, n as DocActions } from "./doc-actions-WzMna4wM.js";
import "./file-pick-D1-DWYrK.js";
import { t as Button } from "./button-CLvf1Swa.js";
import { n as Label, t as Input } from "./input-BeXhE7i4.js";
import { a as useCanSave, n as Need, s as blockedWrite } from "./can-mkD7IjQl.js";
import { t as Route } from "./insurance-BJZj0HzF.js";
import { n as WideTable, r as usePager } from "./wide-table-ChGvt-FX.js";
import "./use-book-resource-href-BBO5swbq.js";
import { a as InsuranceMemberImport, c as TplLink } from "./excel-import-BTOhy2P-.js";
import { t as useGuardedClose } from "./confirm-close-CgFwPLF0.js";
var import_react = /* @__PURE__ */ __toESM(require_react());
function memberCalc(policy) {
	const clamp = {
		start: policy?.periodStart || "",
		end: policy?.periodEnd || ""
	};
	const periodDays = policy ? daysBetween(policy.periodStart, policy.periodEnd) : 0;
	const perPersonDaily = periodDays > 0 ? (policy?.premiumPerPerson || 0) / periodDays : 0;
	const days = (m) => memberDays(m, clamp);
	return {
		days,
		settle: (m) => round2(perPersonDaily * days(m))
	};
}
function filterMembers(members, f) {
	let list = members;
	if (f.leader !== "__all__") list = list.filter((m) => inBucket(m.leader, f.leader));
	if (f.status === "active") list = list.filter((m) => isActive(m));
	if (f.status === "ended") list = list.filter((m) => !isActive(m));
	return list;
}
function memberStats(members, calc) {
	return {
		count: members.length,
		activeCount: members.filter((m) => isActive(m)).length,
		endedCount: members.filter((m) => !isActive(m)).length,
		personDays: round2(members.reduce((s, m) => s + calc.days(m), 0)),
		settle: round2(members.reduce((s, m) => s + calc.settle(m), 0))
	};
}
function leaderSummary(members, calc) {
	const map = /* @__PURE__ */ new Map();
	for (const m of members) {
		const k = (m.leader || "").trim() || "未分班组";
		const cur = map.get(k) ?? {
			leader: k,
			count: 0,
			days: 0,
			settle: 0
		};
		cur.count += 1;
		cur.days += calc.days(m);
		cur.settle += calc.settle(m);
		map.set(k, cur);
	}
	return [...map.values()].sort((a, b) => {
		if (a.leader === "未分班组") return 1;
		if (b.leader === "未分班组") return -1;
		return a.leader.localeCompare(b.leader, "zh");
	});
}
function leaderBuckets(members) {
	return groupBuckets(members.map((m) => m.leader), "未分班组");
}
function groupTotals(groups) {
	return {
		count: groups.reduce((s, g) => s + g.count, 0),
		days: round2(groups.reduce((s, g) => s + g.days, 0)),
		settle: round2(groups.reduce((s, g) => s + g.settle, 0))
	};
}
function policyPairs(policies) {
	const neighbors = new Map(policies.map((p) => [p.id, /* @__PURE__ */ new Set()]));
	for (const { id, linkedPolicyId } of policies) {
		if (!linkedPolicyId) continue;
		neighbors.get(id).add(linkedPolicyId);
		neighbors.get(linkedPolicyId)?.add(id);
	}
	const pairs = /* @__PURE__ */ new Map();
	for (const [id, links] of neighbors) {
		const [other] = links;
		const valid = links.size === 1 && other !== id && neighbors.get(other)?.size === 1;
		pairs.set(id, {
			partnerId: valid ? other : "",
			conflict: links.size > 0 && !valid
		});
	}
	return pairs;
}
function canPairPolicies(pairs, sourceId, targetId) {
	const target = pairs.get(targetId);
	return !!target && sourceId !== targetId && !pairs.get(sourceId)?.conflict && !target.conflict && (!target.partnerId || target.partnerId === sourceId);
}
function linkedPolicyTargets(policies, fromId) {
	const partner = policyPairs(policies).get(fromId)?.partnerId;
	return partner ? [partner] : [];
}
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
var today = localToday;
var PAIR_CONFLICT_HINT = "组合险关系有冲突，人员改动和导入仅保存在当前保单。请编辑保单，选「不组合（单独保单）」并保存，再选择搭档。";
function policyCaption(policy, leader, status) {
	const statusText = status === "active" ? "在保" : status === "ended" ? "已结束" : "";
	return [
		"团体保险人员清单",
		`${policy.policyNo}${policy.name ? ` · ${policy.name}` : ""}`,
		leader !== "__all__" ? `队长：${bucketRaw(leader) || "未分班组"}` : "",
		statusText
	].filter(Boolean).join(" · ");
}
function safeFileBase(s) {
	return (s || "").replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "").trim();
}
function Field({ label, children, required }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: [label, required ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ml-0.5 text-danger",
		children: "*"
	}) : null] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-1",
		children
	})] });
}
function DateTimeField({ label, value, defaultTime, onChange, required }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
		label,
		required,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			type: "date",
			value: datePart(value),
			onChange: (e) => {
				const d = e.target.value;
				onChange(d ? `${d} ${defaultTime}` : "");
			}
		})
	});
}
var ModalCloseCtx = import_react.createContext(() => {});
function ModalCancelButton({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		variant: "outline",
		type: "button",
		onClick: import_react.useContext(ModalCloseCtx),
		children: children || "取消"
	});
}
function Modal({ title, onClose, children, dirty = false }) {
	const { markDirty, requestClose } = useGuardedClose(onClose);
	import_react.useEffect(() => {
		if (dirty) markDirty();
	}, [dirty, markDirty]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalCloseCtx.Provider, {
		value: requestClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 md:items-center md:p-6",
			onClick: requestClose,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-h-[calc(100dvh-4rem)] w-full max-w-md overflow-y-auto rounded-t-xl border border-line bg-surface p-5 shadow-panel md:max-h-[calc(100dvh-3rem)] md:rounded-xl",
				onClick: (e) => e.stopPropagation(),
				onChange: markDirty,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-semibold",
						children: title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm text-muted hover:text-ink",
						onClick: requestClose,
						children: "关闭"
					})]
				}), children]
			})
		})
	});
}
function InsurancePage() {
	const { policyId, policyBook } = Route.useSearch();
	const identity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
	const draftIdentity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerDraftIdentitySnapshot, () => 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsuranceLedger, {
		identity,
		policyId,
		policyBook
	}, JSON.stringify([
		draftIdentity,
		policyId,
		policyBook
	]));
}
function InsuranceLedger({ identity, policyId, policyBook }) {
	const policies = useApp((s) => s.insurancePolicies || []);
	const members = useApp((s) => s.insuranceMembers || []);
	const pairs = import_react.useMemo(() => policyPairs(policies), [policies]);
	const upsertPolicy = useApp((s) => s.upsertPolicy);
	const removePolicies = useApp((s) => s.removePolicies);
	const upsertMember = useApp((s) => s.upsertMember);
	const removeMembers = useApp((s) => s.removeMembers);
	useApp((s) => s.replaceMembers);
	const canEdit = useCanSave("insurance.edit");
	function mayWrite() {
		if (!identity || ledgerIdentitySnapshot() !== identity) {
			toast.error("台账已切换或正在加载，请稍后重新核对保单。");
			return false;
		}
		return !blockedWrite("insurance.edit", permLabel("insurance.edit"));
	}
	function syncLinked(fromPolicyId) {
		if (!identity || ledgerIdentitySnapshot() !== identity) return;
		const st = useApp.getState();
		const all = st.insurancePolicies || [];
		const members$1 = st.insuranceMembers || [];
		const fromMembers = members$1.filter((m) => m.policyId === fromPolicyId);
		const targets = new Set(linkedPolicyTargets(all, fromPolicyId));
		if (!targets.size) return;
		const result = [...members$1.filter((m) => m.policyId !== fromPolicyId && !targets.has(m.policyId)), ...fromMembers];
		for (const linkedId of targets) for (const m of fromMembers) result.push({
			...m,
			id: uid(),
			policyId: linkedId
		});
		st.setInsuranceMembers(result);
	}
	const [selectedId, setSelectedId] = import_react.useState("");
	const [leader, setLeader] = import_react.useState(ALL_BUCKETS);
	const [statusFilter, setStatusFilter] = import_react.useState("");
	const [policyEdit, setPolicyEdit] = import_react.useState(null);
	const policySession = import_react.useRef(0);
	import_react.useEffect(() => () => {
		policySession.current++;
	}, []);
	const originalPolicy = import_react.useRef(null);
	const openedPair = import_react.useRef(void 0);
	const [unlinkConflict, setUnlinkConflict] = import_react.useState(false);
	const pendingFiles = import_react.useRef(/* @__PURE__ */ new Map());
	const [savingPolicy, setSavingPolicy] = import_react.useState(false);
	const savingSession = import_react.useRef(null);
	function openPolicy(value) {
		policySession.current++;
		originalPolicy.current = value;
		openedPair.current = value ? pairs.get(value.id) : void 0;
		setUnlinkConflict(false);
		pendingFiles.current.clear();
		savingSession.current = null;
		setSavingPolicy(false);
		setPolicyEdit(value ? {
			...value,
			contracts: Array.isArray(value.contracts) ? value.contracts : [],
			linkedPolicyId: openedPair.current?.partnerId || value.linkedPolicyId || ""
		} : null);
	}
	function stageContract(file, previousId) {
		if (!policyEdit || !mayWrite()) return;
		if (!file.size) {
			toast.error("文件为空，请选择有内容的文件");
			return;
		}
		const parts = [
			policyEdit.policyNo,
			policyEdit.buyer,
			datePart(policyEdit.periodStart).replace(/-/g, "")
		].map(safeFileBase).filter(Boolean);
		const named = previousId ? file : renameFile(file, parts.join("-") || "保险合同");
		const contract = {
			id: uid(),
			fileName: named.name
		};
		if (previousId) pendingFiles.current.delete(previousId);
		pendingFiles.current.set(contract.id, named);
		setPolicyEdit({
			...policyEdit,
			contracts: previousId ? policyEdit.contracts.map((c) => c.id === previousId ? contract : c) : [...policyEdit.contracts, contract]
		});
	}
	const [memberEdit, setMemberEdit] = import_react.useState(null);
	const [replaceState, setReplaceState] = import_react.useState(null);
	const linkedPolicy = identity && policyBook && policyBook === currentBookOwnerKey() ? policies.find((p) => p.id === policyId) : void 0;
	const selected = policies.find((p) => p.id === selectedId) || (policyId ? linkedPolicy : policies[0]) || null;
	const selId = selected?.id || "";
	const policyMembers = import_react.useMemo(() => members.filter((m) => m.policyId === selId), [members, selId]);
	const leaders = import_react.useMemo(() => leaderBuckets(policyMembers), [policyMembers]);
	const shownMembers = import_react.useMemo(() => filterMembers(policyMembers, {
		leader,
		status: statusFilter
	}), [
		policyMembers,
		leader,
		statusFilter
	]);
	const memberPager = usePager("insurance-members", shownMembers, [
		selId,
		leader,
		statusFilter
	].join("|"));
	const periodDays = selected ? daysBetween(selected.periodStart, selected.periodEnd) : 0;
	const premiumPerPerson = selected?.premiumPerPerson || 0;
	const headcount = selected?.headcount || 0;
	const coverage = selected?.coverage || 0;
	const totalPremium = premiumPerPerson * headcount;
	const perPersonDaily = periodDays > 0 ? premiumPerPerson / periodDays : 0;
	const periodNotice = periodUnsetNotice(selected);
	const calc = import_react.useMemo(() => memberCalc(selected), [
		selected?.id,
		selected?.periodStart,
		selected?.periodEnd,
		premiumPerPerson
	]);
	const md = calc.days;
	const settleOf = calc.settle;
	const stats = import_react.useMemo(() => memberStats(shownMembers, calc), [shownMembers, calc]);
	const shownPersonDays = stats.personDays;
	const shownSettle = stats.settle;
	const activeCount = stats.activeCount;
	const endedCount = stats.endedCount;
	const leaderSummary$1 = import_react.useMemo(() => leaderSummary(shownMembers, calc), [shownMembers, calc]);
	const grouped = import_react.useMemo(() => groupTotals(leaderSummary$1), [leaderSummary$1]);
	async function savePolicy() {
		const session = policySession.current;
		if (!policyEdit || savingSession.current === session) return;
		if (!policyEdit.policyNo.trim()) {
			toast.error("保单号必填");
			return;
		}
		const pno = policyEdit.policyNo.trim();
		if (!mayWrite()) return;
		if (policyEdit.id && !policies.some((p) => p.id === policyEdit.id)) {
			toast.error("这份保单已移除，请重新核对。");
			return;
		}
		const linkedId = policyEdit.linkedPolicyId || "";
		const sourceId = policyEdit.id;
		function checkPair() {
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
				const { id: id$1, fileName } = contract;
				const file = pendingFiles.current.get(id$1);
				const savedName = file ? await setDoc(id$1, "insurance", file, { request }) : fileName;
				if (ledgerIdentitySnapshot() !== identity || policySession.current !== session) return;
				contracts.push({
					...contract,
					fileName: savedName
				});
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
		upsertPolicy({
			...policyEdit,
			contracts,
			id,
			policyNo: pno,
			linkedPolicyId: linkedId
		});
		const st = useApp.getState();
		const all = st.insurancePolicies || [];
		for (const p of all) if (p.id !== id && p.linkedPolicyId === id && p.id !== linkedId) st.upsertPolicy({
			...p,
			linkedPolicyId: ""
		});
		if (linkedId) {
			const target = all.find((p) => p.id === linkedId);
			if (target && target.linkedPolicyId !== id) st.upsertPolicy({
				...target,
				linkedPolicyId: id
			});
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
		if (memberEdit.policyId !== selId || memberEdit.id && !policyMembers.some((m) => m.id === memberEdit.id)) {
			toast.error("原保单或被保人已变更，请重新打开核对。");
			return;
		}
		upsertMember({
			...memberEdit,
			id: memberEdit.id || uid()
		});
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
		if (!source || source.policyId !== target.policyId || source.name !== target.name || source.startDate !== target.startDate || source.endDate !== target.endDate) {
			toast.error("原保单或被替换人的记录已变更，请重新打开核对。");
			return;
		}
		const startDay = datePart(replaceState.startDate);
		const policy = policies.find((p) => p.id === target.policyId);
		const newEnd = prevDayEnd(replaceState.startDate);
		const origEnd = target.endDate || "";
		const endDate = origEnd && origEnd < newEnd ? origEnd : newEnd;
		if (origEnd && origEnd.slice(0, 10) < startDay) toast.warning(`「${target.name}」已于 ${datePart(origEnd)} 结束保险，本次替换不会延长其保险段；新人员从 ${startDay} 起算。`);
		upsertMember({
			...source,
			endDate
		});
		upsertMember({
			id: uid(),
			policyId: target.policyId,
			name: replaceState.name.trim(),
			leader: replaceState.leader,
			startDate: `${startDay} 00:00`,
			endDate: policy?.periodEnd || "",
			remark: replaceState.remark
		});
		syncLinked(target.policyId);
		setReplaceState(null);
		toast.success(`已用「${replaceState.name.trim()}」替换「${target.name}」`);
	}
	function delPolicy(p) {
		if (!mayWrite()) return;
		if (!confirm(`删除保单「${p.policyNo}」？\n\n会同时删除该保单下的所有保险人员。`)) return;
		removePolicies([p.id]);
		toast.success("已删除保单");
	}
	function delMember(m) {
		if (!mayWrite()) return;
		if (!confirm(`删除被保人「${m.name}」？`)) return;
		removeMembers([m.id]);
		syncLinked(m.policyId);
		toast.success("已删除");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Need, {
		perm: "insurance.view",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "no-print space-y-5",
			inert: identity === null,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "flex flex-wrap items-end justify-between gap-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-2xl font-semibold",
							children: "团体保险"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "保单、被保人、替换与天数统计。这里的人员与「人员」模块完全隔离。"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 max-w-3xl text-xs text-subtle",
							children: COMBINED_POLICY_NOTE
						})
					] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border border-line bg-surface p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: "保单"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "点一张保单查看它的被保人。一个保单一个保险期，天数 = 结束 − 开始 + 1。"
							})] }), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								type: "button",
								onClick: () => openPolicy(emptyPolicy()),
								children: "＋ 新增保单"
							}) : null]
						}),
						identity && policyId && !selectedId && !linkedPolicy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-warn",
							role: "status",
							children: "此保单已移除或属于其他台账。请核对当前台账，或从下方重新选择保单。"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid gap-4 md:grid-cols-2",
							children: [policies.map((p) => {
								const pm = members.filter((m) => m.policyId === p.id);
								const active = pm.filter((m) => isActive(m)).length;
								const ended = pm.length - active;
								const polActive = p.periodEnd ? p.periodEnd.slice(0, 10) >= today() : true;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `cursor-pointer rounded-xl border bg-surface p-5 transition-colors ${selId === p.id ? "border-accent bg-accent-soft/50" : "border-line hover:border-accent"}`,
									onClick: () => setSelectedId(p.id),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "icon-c flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg",
													style: {
														background: "var(--color-accent-soft)",
														color: "var(--color-accent-strong)"
													},
													children: "🛡️"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[15px] font-bold",
														children: p.policyNo
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-0.5 truncate text-xs text-muted",
														children: p.company || p.name || "未命名保单"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `pill ${polActive ? "pill-ok" : "pill-gray"}`,
													children: polActive ? "在保" : "已结束"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-4 space-y-1 text-sm text-muted",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													"保险期 ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
														className: "tabular-nums text-ink",
														children: [
															datePart(p.periodStart) || "—",
															" → ",
															datePart(p.periodEnd) || "—"
														]
													}),
													" · ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "tabular-nums text-ink",
														children: daysBetween(p.periodStart, p.periodEnd) || "-"
													}),
													" 天"
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													"每人保费 ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "tabular-nums text-ink",
														children: money(p.premiumPerPerson || 0)
													}),
													" × ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "tabular-nums text-ink",
														children: p.headcount || 0
													}),
													" 人 = 总保费 ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "tabular-nums text-ink",
														children: money((p.premiumPerPerson || 0) * (p.headcount || 0))
													})
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													"在保 ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "tabular-nums text-ink",
														children: active
													}),
													" 人 · 已结束 ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "tabular-nums text-ink",
														children: ended
													}),
													" 人 · 累计人天 ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "tabular-nums text-ink",
														children: pm.reduce((s, m) => s + memberDays(m, {
															start: p.periodStart,
															end: p.periodEnd
														}), 0) || 0
													})
												] }),
												pairs.get(p.id)?.conflict ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs text-warn",
													children: "组合险关系冲突"
												}) : pairs.get(p.id)?.partnerId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs text-subtle",
													children: ["↔ 组合险：", policies.find((x) => x.id === pairs.get(p.id)?.partnerId)?.policyNo]
												}) : null
											]
										}),
										canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-4 flex gap-2",
											onClick: (e) => e.stopPropagation(),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												className: "flex-1",
												type: "button",
												onClick: () => openPolicy(p),
												children: "编辑"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "ghost",
												className: "flex-1",
												type: "button",
												onClick: () => delPolicy(p),
												children: "删除"
											})]
										}) : null
									]
								}, p.id);
							}), !policies.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted md:col-span-2",
								children: ["还没有保单。", canEdit ? "点「新增保单」开始。" : "等有保单后这里会显示，需要新增请让管理员开通「团体保险」编辑权限。"]
							}) : null]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "rounded-xl border border-line bg-surface p-5",
					children: selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 grid gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-2 lg:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["保险期天数 ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "tabular-nums text-ink",
									children: periodDays || "—"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"每人保费 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "tabular-nums text-ink",
										children: money(premiumPerPerson)
									}),
									" 元"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["人数 ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "tabular-nums text-ink",
									children: headcount
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"保额/人 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "tabular-nums text-ink",
										children: money(coverage)
									}),
									" 元"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"总保费 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "tabular-nums text-ink",
										children: money(totalPremium)
									}),
									" 元"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"每人每天 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "tabular-nums text-ink",
										children: money(round2(perPersonDaily))
									}),
									" 元"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"在保 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "tabular-nums text-ink",
										children: activeCount
									}),
									" 人 · 已结束 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "tabular-nums text-ink",
										children: endedCount
									}),
									" 人"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["累计人天 ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "tabular-nums text-ink",
									children: round2(shownPersonDays)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"保费合计 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "tabular-nums text-ink",
										children: money(round2(shownSettle))
									}),
									" 元"
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: "每人每天 = 每人保费 ÷ 保险期天数；每人保费 = 每人每天 × 使用天数。"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: "同一人被替换后又回来会分成多段，各段实际天数、保费自动累加（下表按段显示）。"
						}),
						periodNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-warn",
							children: periodNotice
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field-select h-9 w-auto",
									value: leader,
									onChange: (e) => setLeader(e.target.value),
									"aria-label": "按队长筛选",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: ALL_BUCKETS,
										children: "全部队长"
									}), leaders.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: b.value,
										children: b.label
									}, b.value))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field-select h-9 w-auto",
									value: statusFilter,
									onChange: (e) => setStatusFilter(e.target.value),
									"aria-label": "按在保状态筛选",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "全部状态"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "active",
											children: "在保"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ended",
											children: "已结束"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									type: "button",
									onClick: () => window.print(),
									children: "打印清单"
								}),
								canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										type: "button",
										onClick: () => setMemberEdit(emptyMember(selId)),
										children: "新增人员"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TplLink, {
										href: "/api/file/insurance-member-template",
										filename: "保险人员导入模板.xlsx"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsuranceMemberImport, {
										policyId: selId,
										beforeApply: () => !policyPairs(useApp.getState().insurancePolicies).get(selId)?.conflict || confirm(`${PAIR_CONFLICT_HINT}\n\n继续导入当前保单？`),
										onImported: () => syncLinked(selId)
									}, selId)
								] }) : null
							]
						}),
						pairs.get(selId)?.conflict ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "mt-3 text-sm text-warn",
							children: PAIR_CONFLICT_HINT
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "mt-4 font-semibold",
							children: [
								"参保人员（保单号：",
								selected.policyNo,
								"）"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WideTable, {
							id: "insurance-members",
							pager: memberPager,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "wide-table text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "border-b border-line text-xs text-muted",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "序号"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "姓名"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "队长"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "开始日期"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "结束日期"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "使用天数"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "保费(元)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "备注"
										}),
										canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "操作"
										}) : null
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [memberPager.rows.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b border-line last:border-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 tabular-nums text-muted",
											children: (memberPager.page - 1) * memberPager.size + i + 1
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 font-medium",
											children: m.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3",
											children: m.leader
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 whitespace-nowrap",
											children: datePart(m.startDate) || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 whitespace-nowrap",
											children: m.endDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [datePart(m.endDate), isActive(m) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-1 text-ok",
												children: "在保"
											}) : null] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-ok",
												children: "在保"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 tabular-nums",
											children: md(m) || ""
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 tabular-nums",
											children: money(settleOf(m))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-muted",
											children: m.remark
										}),
										canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "whitespace-nowrap p-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													type: "button",
													onClick: () => setMemberEdit(m),
													children: "编辑"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													type: "button",
													onClick: () => setReplaceState({
														target: m,
														name: "",
														leader: m.leader,
														startDate: today(),
														remark: ""
													}),
													children: "替换"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													type: "button",
													onClick: () => delMember(m),
													children: "删除"
												})
											]
										}) : null
									]
								}, m.id)), !shownMembers.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: canEdit ? 9 : 8,
									className: "py-8 text-center text-sm text-muted",
									children: leader !== "__all__" ? "这个队长下面还没有人" : "还没有被保人。点「新增人员」或「导入人员」。"
								}) }) : null] })]
							})
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: policies.length ? "请选择要查看的保单。" : "先新增保单，再往保单里加被保人。"
					})
				}),
				policyEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
					title: policyEdit.id ? "编辑保单" : "新增保单",
					onClose: () => openPolicy(null),
					dirty: policyEdit.contracts.length !== (originalPolicy.current?.contracts?.length || 0),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "space-y-3",
						disabled: savingPolicy,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "保单号",
								required: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: policyEdit.policyNo,
									onChange: (e) => setPolicyEdit({
										...policyEdit,
										policyNo: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "购买保险的公司",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: policyEdit.buyer,
									onChange: (e) => setPolicyEdit({
										...policyEdit,
										buyer: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "名称（团体/项目）",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: policyEdit.name,
									onChange: (e) => setPolicyEdit({
										...policyEdit,
										name: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "保险公司",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: policyEdit.company,
									onChange: (e) => setPolicyEdit({
										...policyEdit,
										company: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "组合险保单（选一次即互相挂钩，换人一起换）",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field-select w-full",
									value: openedPair.current?.conflict && !unlinkConflict ? "__conflict__" : policyEdit.linkedPolicyId,
									onChange: (e) => {
										setUnlinkConflict(openedPair.current?.conflict === true && !e.target.value);
										setPolicyEdit({
											...policyEdit,
											linkedPolicyId: e.target.value
										});
									},
									children: [
										openedPair.current?.conflict && !unlinkConflict ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "__conflict__",
											disabled: true,
											children: "关系冲突，请先解除组合"
										}) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "不组合（单独保单）"
										}),
										policies.filter((p) => canPairPolicies(pairs, policyEdit.id, p.id)).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: p.id,
											children: [p.policyNo, p.name ? ` · ${p.name}` : ""]
										}, p.id))
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "每人保费(元)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											min: 0,
											value: policyEdit.premiumPerPerson || "",
											onChange: (e) => setPolicyEdit({
												...policyEdit,
												premiumPerPerson: Number(e.target.value)
											})
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "人数",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											min: 0,
											value: policyEdit.headcount || "",
											onChange: (e) => setPolicyEdit({
												...policyEdit,
												headcount: Number(e.target.value)
											})
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "保额/人(元)",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											min: 0,
											value: policyEdit.coverage || "",
											onChange: (e) => setPolicyEdit({
												...policyEdit,
												coverage: Number(e.target.value)
											})
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateTimeField, {
								label: "保险期开始",
								value: policyEdit.periodStart,
								defaultTime: "00:00",
								onChange: (v) => setPolicyEdit({
									...policyEdit,
									periodStart: v
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateTimeField, {
								label: "保险期结束",
								value: policyEdit.periodEnd,
								defaultTime: "23:59",
								onChange: (v) => setPolicyEdit({
									...policyEdit,
									periodEnd: v
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "保险合同（可多份）",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [policyEdit.contracts.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "w-full break-all text-xs",
												children: [c.fileName, pendingFiles.current.has(c.id) ? "（待保存）" : ""]
											}),
											pendingFiles.current.has(c.id) ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
												id: c.id,
												kind: "insurance",
												fileName: c.fileName,
												readOnly: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "btn cursor-pointer text-xs",
												children: ["替换", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "file",
													className: "sr-only",
													accept: ".pdf,.ofd,.xml,.jpg,.jpeg,.png,.webp,.xlsx,.xls",
													onChange: (e) => {
														const file = e.target.files?.[0];
														e.target.value = "";
														if (file) stageContract(file, c.id);
													}
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												size: "sm",
												variant: "ghost",
												onClick: () => {
													if (!mayWrite()) return;
													pendingFiles.current.delete(c.id);
													setPolicyEdit({
														...policyEdit,
														contracts: policyEdit.contracts.filter((x) => x.id !== c.id)
													});
												},
												children: "解除关联"
											})
										]
									}, c.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "btn inline-flex cursor-pointer items-center rounded-sm border border-line bg-surface text-xs hover:bg-accent-soft",
										children: ["上传合同", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: ".pdf,.ofd,.xml,.jpg,.jpeg,.png,.webp",
											className: "sr-only",
											onChange: (e) => {
												const file = e.target.files?.[0];
												e.target.value = "";
												if (file) stageContract(file);
											}
										})]
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "备注",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: policyEdit.remark,
									onChange: (e) => setPolicyEdit({
										...policyEdit,
										remark: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalCancelButton, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									onClick: savePolicy,
									children: savingPolicy ? "保存中…" : "保存"
								})]
							})
						]
					})
				}) : null,
				memberEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
					title: memberEdit.id ? "编辑被保人" : "新增被保人",
					onClose: () => setMemberEdit(null),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "姓名",
								required: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: memberEdit.name,
									onChange: (e) => setMemberEdit({
										...memberEdit,
										name: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
								label: "队长",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									list: "ins-leader-list",
									value: memberEdit.leader,
									onChange: (e) => setMemberEdit({
										...memberEdit,
										leader: e.target.value
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
									id: "ins-leader-list",
									children: leaders.filter((b) => !b.empty).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: b.label }, b.value))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateTimeField, {
								label: "开始日期",
								value: memberEdit.startDate,
								defaultTime: "00:00",
								onChange: (v) => setMemberEdit({
									...memberEdit,
									startDate: v
								}),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateTimeField, {
								label: "结束日期（空=在保）",
								value: memberEdit.endDate,
								defaultTime: "23:59",
								onChange: (v) => setMemberEdit({
									...memberEdit,
									endDate: v
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "备注",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: memberEdit.remark,
									onChange: (e) => setMemberEdit({
										...memberEdit,
										remark: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalCancelButton, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									onClick: saveMember,
									children: "保存"
								})]
							})
						]
					})
				}) : null,
				replaceState ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
					title: `替换「${replaceState.target.name}」`,
					onClose: () => setReplaceState(null),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							"新加入的人从「",
							replaceState.startDate || "所选日期",
							" 00:00」起保，到保险到期结束；原「",
							replaceState.target.name,
							"」的结束时间自动填成前一天 23:59。"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "新姓名",
								required: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: replaceState.name,
									onChange: (e) => setReplaceState({
										...replaceState,
										name: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
								label: "队长",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									list: "ins-leader-list",
									value: replaceState.leader,
									onChange: (e) => setReplaceState({
										...replaceState,
										leader: e.target.value
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
									id: "ins-leader-list",
									children: leaders.filter((b) => !b.empty).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: b.label }, b.value))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "替换生效日期（当天 00:00 起）",
								required: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "date",
									value: datePart(replaceState.startDate),
									onChange: (e) => setReplaceState({
										...replaceState,
										startDate: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "备注",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: replaceState.remark,
									onChange: (e) => setReplaceState({
										...replaceState,
										remark: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalCancelButton, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									onClick: confirmReplace,
									children: "确认替换"
								})]
							})
						]
					})]
				}) : null
			]
		}), identity !== null && selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "print-only text-black",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "p-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "border-b-2 border-black pb-2 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xl font-semibold",
								children: "团体保险人员清单"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-0.5 text-[11px]",
								children: COMBINED_POLICY_NOTE
							}),
							periodNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-0.5 text-[11px] font-semibold",
								children: periodNotice
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "mt-3 w-full border-collapse text-center text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("thead", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "border border-black px-2 py-1 text-left font-semibold",
								colSpan: 7,
								children: policyCaption(selected, leader, statusFilter)
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [
								"序号",
								"姓名",
								"队长",
								"开始日期",
								"结束日期",
								"使用天数",
								"保费(元)"
							].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "border border-black px-2 py-1 font-semibold",
								children: h
							}, h)) })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: [...shownMembers].sort((a, b) => (a.startDate || "").localeCompare(b.startDate || "") || a.name.localeCompare(b.name, "zh")).map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-2 py-1",
									children: i + 1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-2 py-1",
									children: m.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-2 py-1",
									children: m.leader
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-2 py-1 whitespace-nowrap",
									children: datePart(m.startDate) || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-2 py-1 whitespace-nowrap",
									children: datePart(m.endDate) || "在保"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-2 py-1",
									children: md(m) || ""
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-2 py-1",
									children: money(settleOf(m))
								})
							] }, m.id)) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tfoot", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "font-semibold",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-2 py-1 text-right",
										colSpan: 5,
										children: "合计"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-2 py-1",
										children: round2(shownPersonDays)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-2 py-1",
										children: money(round2(shownSettle))
									})
								]
							}) })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "print-title text-center text-sm font-semibold",
							children: "按班组汇总（保费）"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "mt-2 w-full border-collapse text-center text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("thead", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "border border-black px-2 py-0.5 text-left font-semibold",
									colSpan: 4,
									children: policyCaption(selected, leader, statusFilter)
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [
									"班组（队长）",
									"人数",
									"累计人天",
									"保费(元)"
								].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "border border-black px-2 py-0.5 font-semibold",
									children: h
								}, h)) })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: leaderSummary$1.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-2 py-0.5",
										children: g.leader
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-2 py-0.5",
										children: g.count
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-2 py-0.5",
										children: round2(g.days)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-2 py-0.5",
										children: money(round2(g.settle))
									})
								] }, g.leader)) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tfoot", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "font-semibold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "border border-black px-2 py-0.5 text-right",
											children: "合计"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "border border-black px-2 py-0.5",
											children: grouped.count
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "border border-black px-2 py-0.5",
											children: round2(grouped.days)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "border border-black px-2 py-0.5",
											children: money(round2(grouped.settle))
										})
									]
								}) })
							]
						})]
					})
				]
			})
		}) : null]
	});
}
export { InsurancePage as component };
