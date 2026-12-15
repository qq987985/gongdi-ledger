import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { u as permLabel } from "./perms-W-YPSXy6.js";
import { a as money, n as confirmBatchDelete, o as toggleSel } from "./utils-ByBPGW40.js";
import { b as ymKey, h as localToday, p as derivedYears, s as round2, u as dateYear, v as parseDateYmd, y as paymentsInYear } from "./wage-Bs1wF8aN.js";
import { D as indexRecordsById, F as ownerKey, I as receiverOf, N as isProxyReceiver, P as nameKey } from "./teams-BN6TcUbE.js";
import "./excel-1w7KPAH0.js";
import { _ as sectionTotals, b as bucketRaw, c as ownerTotals, d as paymentsInRange, f as printCaliberNote, g as scopeRows, h as printTotals, i as isPaid, l as panelRows, m as printSummary, n as detailSections, o as isPending, p as printOwnerBuckets, r as filterPayments, t as PROXY_INLINE_LABEL, u as paymentSummary, v as sourceBuckets, y as ALL_BUCKETS } from "./payments-stats-D3CVaUZy.js";
import { i as summarizeYear } from "./attendance-summary-CaIYbkaL.js";
import { v as toast } from "./audit-diff-Be8toFei.js";
import { n as useApp } from "./store-ChHHNVSJ.js";
import { d as ledgerDraftIdentitySnapshot, f as ledgerIdentitySnapshot, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
import { t as Button } from "./button-7B3wu_xv.js";
import "./file-pick-CSELwhVY.js";
import { n as Label, t as Input } from "./input-DszvlyM8.js";
import { a as useCanSave, n as Need, r as ReadonlyNotice, s as blockedWrite } from "./can-yO0vqn52.js";
import { i as withLedgerUndo } from "./ledger-undo-6sI8cuPL.js";
import { n as WideTable, r as usePager } from "./wide-table-SuwI9Tc0.js";
import "./use-book-resource-href-BBO5swbq.js";
import { c as TplLink, o as PaymentImport } from "./excel-import-BECktSY8.js";
import { t as ExportLink } from "./export-link-BI_x6JWc.js";
import { t as Badge } from "./badge-Dy3m8wkR.js";
import { t as useGuardedClose } from "./confirm-close-CgFwPLF0.js";
import { n as monthsInRange, r as rangeLabel, t as YmPick } from "./ym-pick-DydBBxLx.js";
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function PaymentSheets({ mode, label, filterText, sections, summary, totals, breakdown, pendingYear, printOwner }) {
	if (!totals.count) return null;
	const today = localToday();
	const heads = mode === "detail" ? [
		"序号",
		"发放日期",
		"状态",
		"实际收款人",
		"收款人",
		"发放方",
		"金额（元）",
		"备注"
	] : [
		"序号",
		"实际收款人",
		"笔数",
		"合计金额（元）",
		"备注"
	];
	const proxyNote = (count, amount) => `${PROXY_INLINE_LABEL} ${count} 笔 ¥${money(amount)}`;
	const sectionTitle = (s) => {
		const base = `实际收款人：${s.owner || "（未填）"} · ${s.count} 笔 · ¥${money(s.amount)}`;
		const bits = [`已发 ${s.paidCount} 笔 ¥${money(s.paidAmt)}`];
		if (s.proxyCount) bits.push(proxyNote(s.proxyCount, s.proxyAmt));
		if (s.pendingCount) bits.push(`待发 ${s.pendingCount} 笔 ¥${money(s.pendingAmt)}`);
		return `${base}（${bits.join(" · ")}）`;
	};
	const rowNote = (r) => {
		if (r.kind === "pending") return "待发放，不计入已发";
		return r.proxyCount ? `${proxyNote(r.proxyCount, r.proxyAmt)}（收款人非本人，已计入本行）` : "";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "print-only space-y-8 text-black",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "statement border border-black p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "border-b border-black pb-2 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xl font-semibold tracking-widest",
							children: ["发放记录 · ", mode === "detail" ? "明细清单" : "汇总清单"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 text-sm",
							children: [
								label,
								" · ",
								filterText
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-0.5 text-[11px]",
							children: ["口径：", printCaliberNote(mode)]
						}),
						breakdown.pendingCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-0.5 text-[11px]",
							children: [
								"无日期的待发放记录按当前年份（",
								pendingYear,
								"）显示。"
							]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 text-[11px] font-medium",
							children: [
								"已发 ",
								breakdown.paidCount,
								" 笔 ¥",
								money(breakdown.paidAmt),
								"（",
								PROXY_INLINE_LABEL,
								" ",
								breakdown.proxyCount,
								" 笔 ¥",
								money(breakdown.proxyAmt),
								"） · 待发放 ",
								breakdown.pendingCount,
								" 笔 ¥",
								money(breakdown.pendingAmt),
								" · 合计",
								" ",
								totals.count,
								" 笔 ¥",
								money(totals.amount)
							]
						})
					]
				}),
				mode === "detail" ? sections.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-3 print-doc",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-semibold",
						children: sectionTitle(s)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "mt-1 w-full border-collapse text-center text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: heads.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "border border-black px-1 py-1 font-medium",
							children: h
						}, h)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
							s.rows.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1",
									children: i + 1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1",
									children: p.date || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1 font-medium",
									children: isPaid(p) ? "已发" : "待发"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1",
									children: p.owner || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "border border-black px-1 py-1",
									children: [receiverOf(p) || "—", isProxyReceiver(p) ? "（代收）" : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1",
									children: p.source || "未填发放方"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1 tabular-nums",
									children: money(p.amount || 0)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1 text-left",
									children: p.remark || ""
								})
							] }, i)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "border border-black px-1 py-1 text-right font-medium",
									colSpan: 6,
									children: [
										"已发小计 ",
										s.paidCount,
										" 笔",
										s.proxyCount ? `（${proxyNote(s.proxyCount, s.proxyAmt)}，已计入）` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1 font-semibold tabular-nums",
									children: money(s.paidAmt)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "border border-black px-1 py-1" })
							] }),
							s.pendingCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "border border-black px-1 py-1 text-right",
									colSpan: 6,
									children: [
										"待发小计 ",
										s.pendingCount,
										" 笔"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-black px-1 py-1 tabular-nums",
									children: money(s.pendingAmt)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "border border-black px-1 py-1" })
							] }) : null
						] })]
					})]
				}, s.owner || "__empty__")) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "mt-3 w-full border-collapse text-center text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: heads.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "border border-black px-1 py-1 font-medium",
							children: h
						}, h)) }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: summary.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "border border-black px-1 py-1",
								children: i + 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "border border-black px-1 py-1",
								children: r.kind === "person" ? r.owner || "（未填）" : r.owner
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "border border-black px-1 py-1 tabular-nums",
								children: r.count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "border border-black px-1 py-1 tabular-nums",
								children: money(r.amount)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "border border-black px-1 py-1 text-left",
								children: rowNote(r)
							})
						] }, r.kind === "person" ? r.owner || "__empty__" : r.kind)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tfoot", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "border border-black px-1 py-1 font-semibold",
								colSpan: 2,
								children: ["总计", printOwner === "__all__" ? "（全部实际收款人）" : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "border border-black px-1 py-1 font-semibold tabular-nums",
								children: totals.count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "border border-black px-1 py-1 font-semibold tabular-nums",
								children: money(totals.amount)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { className: "border border-black px-1 py-1" })
						] }) })
					]
				}),
				mode === "detail" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-right text-sm font-medium",
					children: [
						"总计 ",
						totals.count,
						" 笔 · ¥",
						money(totals.amount)
					]
				}) : null,
				breakdown.proxyCount || breakdown.pendingCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-right text-[11px]",
					children: [
						"其中：已发 ¥",
						money(breakdown.paidAmt),
						"（",
						PROXY_INLINE_LABEL,
						" ¥",
						money(breakdown.proxyAmt),
						"，",
						breakdown.proxyCount,
						" 笔，已计入实际收款人名下） + 待发放 ¥",
						money(breakdown.pendingAmt),
						"（",
						breakdown.pendingCount,
						" 笔，不算已发） = 合计 ¥",
						money(totals.amount)
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-right text-xs",
					children: ["打印日期 ", today]
				})
			]
		})
	});
}
function planPendingBatch(input) {
	const { people, attendance, payments, year } = input;
	const fallbackYear = input.fallbackYear ?? year;
	const q = (input.q || "").trim();
	const minAmount = Number.isFinite(input.minAmount) ? Number(input.minAmount) : .005;
	const summary = summarizeYear({
		people,
		attendance,
		payments,
		year,
		fallbackYear
	});
	const rowByName = new Map(summary.rows.map((r) => [nameKey(r.person.name), r]));
	const pendingOwners = new Set(paymentsInYear(payments, year, fallbackYear).filter(isPending).map((p) => ownerKey(p)).filter(Boolean));
	const plan = {
		year,
		items: [],
		total: 0,
		hasPending: [],
		settled: [],
		noShould: [],
		filteredOut: 0,
		ambiguous: [],
		headcount: 0
	};
	const seen = /* @__PURE__ */ new Set();
	for (const person of people) {
		const name = nameKey(person.name);
		if (!name) continue;
		if (seen.has(name)) continue;
		seen.add(name);
		if (q && !name.includes(q)) {
			plan.filteredOut += 1;
			continue;
		}
		plan.headcount += 1;
		const row = rowByName.get(name);
		if (row?.ambiguous) {
			plan.ambiguous.push(name);
			continue;
		}
		const should = row ? row.yearPayAmt : 0;
		const paid = row ? row.paid : 0;
		if (should <= 0) {
			plan.noShould.push(name);
			continue;
		}
		if (pendingOwners.has(name)) {
			plan.hasPending.push(name);
			continue;
		}
		const amount = round2(should - paid);
		if (amount <= minAmount) {
			plan.settled.push(name);
			continue;
		}
		plan.items.push({
			owner: name,
			team: person.team || "",
			should,
			paid,
			amount
		});
	}
	plan.total = round2(plan.items.reduce((s, x) => s + x.amount, 0));
	return plan;
}
function planSkipNote(plan) {
	const parts = [];
	if (plan.ambiguous.length) parts.push(`同名待核对 ${plan.ambiguous.join("、")}，已跳过`);
	if (plan.hasPending.length) parts.push(`已有待发放记录 ${plan.hasPending.length} 人（不重复生成）`);
	if (plan.settled.length) parts.push(`应发已结清 ${plan.settled.length} 人`);
	if (plan.noShould.length) parts.push(`本年无应发 ${plan.noShould.length} 人`);
	if (plan.filteredOut) parts.push(`不在当前搜索范围 ${plan.filteredOut} 人`);
	return parts.join(" · ");
}
function pendingPaymentsOf(plan, opts = {}) {
	const source = (opts.source || "").trim();
	const remark = (opts.remark || "").trim();
	return plan.items.map((it) => ({
		owner: it.owner,
		receiver: it.owner,
		date: "",
		amount: it.amount,
		source,
		remark
	}));
}
function emptyPayment() {
	return {
		id: "",
		owner: "",
		receiver: "",
		date: "",
		amount: 0,
		source: "",
		remark: ""
	};
}
var PAYMENT_ID_HELP = "请先导出全部发放并备份。在副本中保留所有年份和明细，清空异常行的记录编号，核对笔数和金额后用「全部替换」重新导入。";
var PAYMENT_CHANGED = "发放记录已移除或编号异常，本次未修改。请重新核对所选记录。";
function samePayment(current, original) {
	return current != null && current.id === original.id && current.owner === original.owner && current.receiver === original.receiver && current.date === original.date && current.amount === original.amount && current.source === original.source && current.remark === original.remark;
}
function PaymentsPage() {
	const identity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
	const draftIdentity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerDraftIdentitySnapshot, () => 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentLedger, { identity }, draftIdentity);
}
function PaymentLedger({ identity }) {
	const store = useApp();
	const { year, people, payments, addPayment, addPayments, patchPayments, removePayments } = store;
	const names = people.map((p) => p.name);
	const years = derivedYears(store);
	const [q, setQ] = import_react.useState("");
	const [manualRange, setManualRange] = import_react.useState(null);
	const range = manualRange ?? {
		fromY: year,
		fromM: 1,
		toY: year,
		toM: 12
	};
	const { fromY, fromM, toY, toM } = range;
	const [status, setStatus] = import_react.useState("all");
	const [chosenBatch, setBatch] = import_react.useState(ALL_BUCKETS);
	const [printOwner, setPrintOwner] = import_react.useState(ALL_BUCKETS);
	const [printMode, setPrintMode] = import_react.useState("detail");
	const [selected, setSelected] = import_react.useState([]);
	const [editing, setEditing] = import_react.useState(null);
	const [creating, setCreating] = import_react.useState(false);
	const [fillDate, setFillDate] = import_react.useState(() => localToday());
	const [pendingOpen, setPendingOpen] = import_react.useState(false);
	const canEditPay = useCanSave("payments.edit");
	const canDeletePay = useCanSave("payments.delete");
	const yearOpts = import_react.useMemo(() => {
		const set = new Set([
			...years,
			year,
			fromY,
			toY
		]);
		for (const p of payments) {
			const y = dateYear(p.date);
			if (y) set.add(y);
		}
		return [...set].sort((a, b) => a - b);
	}, [
		years,
		year,
		fromY,
		toY,
		payments
	]);
	const span = import_react.useMemo(() => monthsInRange(fromY, fromM, toY, toM), [
		fromY,
		fromM,
		toY,
		toM
	]);
	const lo = ymKey(span[0].year, span[0].month);
	const hi = ymKey(span[span.length - 1].year, span[span.length - 1].month);
	const label = rangeLabel(fromY, fromM, toY, toM);
	const ranged = import_react.useMemo(() => paymentsInRange(payments, lo, hi), [
		payments,
		lo,
		hi
	]);
	const batches = import_react.useMemo(() => sourceBuckets(ranged), [ranged]);
	const batch = batches.some((item) => item.value === chosenBatch) ? chosenBatch : ALL_BUCKETS;
	if (chosenBatch !== batch) setBatch(batch);
	const filtered = import_react.useMemo(() => filterPayments(ranged, {
		status,
		source: batch,
		q
	}), [
		ranged,
		batch,
		q,
		status
	]);
	const pager = usePager("payments", filtered, [
		status,
		batch,
		q,
		lo,
		hi
	].join("|"));
	const pageRows = pager.rows;
	const { paidAmt, paidCount, proxyAmt, proxyCount, pendingAmt, pendingCount, total } = paymentSummary(filtered);
	const ownerNames = [...new Set([...names, ...payments.map((p) => p.owner)].filter(Boolean))];
	const receiverNames = [...new Set([...names, ...payments.map((p) => p.receiver)].filter(Boolean))];
	const sources = [...new Set(payments.map((p) => p.source).filter(Boolean))];
	const byId = import_react.useMemo(() => indexRecordsById(payments), [payments]);
	const selectable = import_react.useMemo(() => filtered.filter((p) => byId.get(p.id)), [filtered, byId]);
	const pageIds = pageRows.filter((p) => byId.get(p.id)).map((p) => p.id);
	const invalidCount = filtered.length - selectable.length;
	const selectedSet = import_react.useMemo(() => new Set(selected), [selected]);
	const picked = import_react.useMemo(() => selectedSet.size ? selectable.filter((p) => selectedSet.has(p.id)) : [], [selectable, selectedSet]);
	const pickedTotal = import_react.useMemo(() => paymentSummary(picked).total, [picked]);
	import_react.useEffect(() => {
		if (picked.length < selected.length) setSelected(picked.map((p) => p.id));
	}, [picked, selected.length]);
	const allChecked = pageIds.length > 0 && pageIds.every((id) => selectedSet.has(id));
	const someChecked = pageIds.some((id) => selectedSet.has(id));
	const panel = import_react.useMemo(() => panelRows(filtered), [filtered]);
	const printOwners = import_react.useMemo(() => printOwnerBuckets(filtered), [filtered]);
	if (printOwner !== "__all__" && !printOwners.some((item) => item.value === printOwner)) setPrintOwner(ALL_BUCKETS);
	const printOwnerLabel = printOwner === "__all__" ? "全部实际收款人" : bucketRaw(printOwner) || "（未填实际收款人）";
	const detail = import_react.useMemo(() => detailSections(filtered, printOwner), [filtered, printOwner]);
	const summary = import_react.useMemo(() => printSummary(filtered, printOwner), [filtered, printOwner]);
	const detailTotal = import_react.useMemo(() => sectionTotals(detail), [detail]);
	const summaryTotal = import_react.useMemo(() => ownerTotals(summary), [summary]);
	const printTotal = import_react.useMemo(() => printTotals(filtered, printOwner), [filtered, printOwner]);
	const printBreakdown = import_react.useMemo(() => paymentSummary(scopeRows(filtered, printOwner)), [filtered, printOwner]);
	function runPrint(kind) {
		if (!printTotal.count) {
			toast.error("当前筛选没有可打印的记录");
			return;
		}
		if (kind === "detail" && !detail.length) {
			toast.error("当前筛选没有可打印的记录");
			return;
		}
		setPrintMode(kind);
		setTimeout(() => window.print(), 0);
	}
	function dropIds(ids, hint) {
		if (!ids.length || identity === null || identity !== ledgerIdentitySnapshot()) return false;
		if (blockedWrite("payments.delete", permLabel("payments.delete"))) return false;
		if (!confirmBatchDelete("发放记录", ids.length, "只删发放流水。人员档案和考勤不动。", true)) return false;
		if (!withLedgerUndo("删除发放", ["payments"], () => removePayments(ids), "payments.delete", "发放")) {
			toast.error(PAYMENT_CHANGED);
			return false;
		}
		setSelected((s) => s.filter((id) => !ids.includes(id)));
		toast.success(hint);
		return true;
	}
	function canApplyEditor() {
		if (identity === null || identity !== ledgerIdentitySnapshot()) {
			toast.error("台账正在读取或已切换，请等加载完成后重新核对。");
			return false;
		}
		if (!editing || creating) return true;
		const latest = indexRecordsById(useApp.getState().payments).get(editing.id);
		if (samePayment(latest, editing)) return true;
		toast.error(latest ? "这笔发放已有改动，请载入最新记录后再操作。" : PAYMENT_CHANGED);
		return false;
	}
	function applyDate(ids, raw) {
		if (!ids.length || identity === null || identity !== ledgerIdentitySnapshot()) return;
		if (blockedWrite("payments.edit", permLabel("payments.edit"))) return;
		const d = parseDateYmd(raw) || raw.trim();
		if (!d) {
			toast.error("请选择或填写发放日期");
			return;
		}
		const overwrite = store.payments.filter((p) => ids.includes(p.id) && (p.date || "").trim() && p.date !== d).length;
		const msg = overwrite ? `给所选的 ${ids.length} 笔填发放日期「${d}」？\n\n其中 ${overwrite} 笔已有日期，确认后将同步更新已发和待发汇总。可在页面上方撤销本次改动。` : `给所选的 ${ids.length} 笔填发放日期「${d}」？`;
		if (!confirm(msg)) return;
		if (!withLedgerUndo("批量修改发放日期", ["payments"], () => patchPayments(ids, { date: d }), "payments.edit", "发放")) {
			toast.error(PAYMENT_CHANGED);
			return;
		}
		setSelected([]);
		toast.success(`已给 ${ids.length} 笔补上日期 ${d}`);
	}
	const pendingPlan = import_react.useMemo(() => planPendingBatch({
		people,
		attendance: store.attendance,
		payments,
		year,
		fallbackYear: year,
		q
	}), [
		people,
		store.attendance,
		payments,
		year,
		q
	]);
	const pendingSource = batch === "__all__" ? "" : bucketRaw(batch);
	import_react.useEffect(() => {
		if (!pendingOpen) return;
		const onKey = (e) => {
			if (e.key === "Escape") setPendingOpen(false);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [pendingOpen]);
	function openPendingPreview() {
		if (blockedWrite("payments.edit", permLabel("payments.edit"))) return;
		if (!pendingPlan.items.length) {
			toast.error(`没有可生成的待发放记录${planSkipNote(pendingPlan) ? `（${planSkipNote(pendingPlan)}）` : ""}`);
			return;
		}
		setPendingOpen(true);
	}
	function confirmPendingBatch() {
		if (blockedWrite("payments.edit", permLabel("payments.edit"))) return;
		const rows = pendingPaymentsOf(pendingPlan, { source: pendingSource });
		if (!confirm(`按应发为这 ${rows.length} 人生成待发放记录（合计 ¥${money(pendingPlan.total)}）？\n\n记录的发放日期留空 = 待发放；发钱后补上发放日期即算已发。\n该年已有待发放记录的人不会再生成，已有的发放记录不会被动到。`)) return;
		const n = withLedgerUndo("批量生成待发放", ["payments"], () => addPayments(rows), "payments.edit", "发放");
		setPendingOpen(false);
		if (!n) {
			toast.error("没有生成任何记录（名单已变化，请重试）");
			return;
		}
		toast.success(`已生成 ${n} 笔待发放（合计 ¥${money(pendingPlan.total)}），补发放日期后即算已发`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Need, {
		perm: "payments.view",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "no-print space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadonlyNotice, { perm: "payments.edit" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex flex-wrap items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-semibold",
						children: "发放记录"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-xl text-sm text-muted",
						children: "点行可勾选，支持跨页。更改筛选时，仅保留仍符合条件的勾选项。"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TplLink, {
								href: "/api/file/payment-template",
								filename: "发放记录导入模板.xlsx"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExportLink, {
								className: "btn inline-flex items-center rounded-sm border border-line text-xs hover:bg-accent-soft",
								kind: "payment-export",
								children: "导出全部发放"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentImport, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								type: "button",
								disabled: !canEditPay,
								title: canEditPay ? "按本年应发（考勤×工资口径）为还没登记的每个人生成一条待发放记录，日期留空" : `你是只读账号（缺「${permLabel("payments.edit")}」权限），改动不会保存。`,
								onClick: openPendingPreview,
								children: "按应发生成待发放"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								disabled: !canEditPay,
								title: canEditPay ? void 0 : `你是只读账号（缺「${permLabel("payments.edit")}」权限），改动不会保存。`,
								onClick: () => {
									if (blockedWrite("payments.edit", permLabel("payments.edit"))) return;
									setCreating(true);
									setEditing(emptyPayment());
								},
								children: "新增发放"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-2 rounded-xl border border-line bg-surface p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YmPick, {
							label: "从",
							years: yearOpts,
							y: fromY,
							m: fromM,
							onY: (fromY$1) => setManualRange({
								...range,
								fromY: fromY$1
							}),
							onM: (fromM$1) => setManualRange({
								...range,
								fromM: fromM$1
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "pb-2 text-sm text-muted",
							children: "到"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YmPick, {
							label: "到",
							years: yearOpts,
							y: toY,
							m: toM,
							onY: (toY$1) => setManualRange({
								...range,
								toY: toY$1
							}),
							onM: (toM$1) => setManualRange({
								...range,
								toM: toM$1
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "w-full text-xs text-muted",
							children: [
								"当前查询：",
								label,
								" · 共 ",
								span.length,
								" 个月。待发放没有日期，会一直显示在列表里。",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"无日期的待发放记录按当前年份（",
								year,
								"）显示。"
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "max-w-xs",
							"aria-label": "搜索实际收款人或收款人",
							placeholder: "搜索实际收款人 / 收款人",
							value: q,
							onChange: (e) => setQ(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "发放方筛选",
							className: "field-select w-auto max-w-xs",
							value: batch,
							onChange: (e) => setBatch(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: ALL_BUCKETS,
								children: "全部发放方"
							}), batches.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: b.value,
								children: b.label
							}, b.value))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex rounded-full border border-line p-0.5 text-xs",
							children: [
								["all", "全部"],
								["pending", `待发放${pendingCount ? ` ${pendingCount}` : ""}`],
								["paid", "已发放"]
							].map(([k, label$1]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": status === k,
								className: `h-8 rounded-full px-3 ${status === k ? "bg-accent text-accent-fg" : "text-muted"}`,
								onClick: () => setStatus(k),
								children: label$1
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm text-muted",
							children: [
								filtered.length,
								" 笔 · 合计 ¥",
								money(total),
								" · 已发 ¥",
								money(paidAmt),
								"（",
								paidCount,
								" 笔，含代发） ·",
								" ",
								PROXY_INLINE_LABEL,
								" ¥",
								money(proxyAmt),
								"（",
								proxyCount,
								" 笔） · 待发放 ¥",
								money(pendingAmt),
								"（",
								pendingCount,
								" 笔）"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field-select h-9 w-auto max-w-xs",
									value: printOwner,
									onChange: (e) => setPrintOwner(e.target.value),
									"aria-label": "打印的实际收款人",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: ALL_BUCKETS,
										children: "全部实际收款人"
									}), printOwners.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: b.value,
										children: b.label
									}, b.value))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									type: "button",
									onClick: () => runPrint("detail"),
									disabled: !printTotal.count,
									children: ["打印明细", detail.length ? `（${printTotal.count} 笔）` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									type: "button",
									onClick: () => runPrint("summary"),
									disabled: !printTotal.count,
									children: "打印汇总"
								})
							]
						})
					]
				}),
				invalidCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					role: "alert",
					className: "text-sm text-warn",
					children: [
						"当前筛选中有 ",
						invalidCount,
						" 笔发放的记录编号为空或重复，仍计入合计，暂不能编辑或勾选。",
						PAYMENT_ID_HELP
					]
				}),
				picked.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "发放选择操作",
					className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-surface p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "text-sm tabular-nums",
								children: [
									"已选 ",
									picked.length,
									" 笔 · ¥",
									money(pickedTotal)
								]
							}),
							allChecked && picked.length < selectable.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								type: "button",
								onClick: () => setSelected(selectable.map((p) => p.id)),
								children: [
									invalidCount ? "选中全部可选记录" : "选中全部筛选结果",
									"（",
									selectable.length,
									"笔）"
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								type: "button",
								onClick: () => setSelected([]),
								children: "清空选择"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [canEditPay ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "date",
							"aria-label": "批量发放日期",
							className: "w-40",
							value: fillDate,
							onChange: (e) => setFillDate(e.target.value)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							type: "button",
							disabled: !fillDate || identity === null,
							onClick: () => applyDate(picked.map((p) => p.id), fillDate),
							children: "给所选补日期"
						})] }) : null, canDeletePay ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "danger",
							size: "sm",
							type: "button",
							disabled: identity === null,
							onClick: () => dropIds(picked.map((p) => p.id), `已删除 ${picked.length} 笔发放`),
							children: "删除所选"
						}) : null]
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WideTable, {
					id: "payments",
					pager,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "wide-table text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "border-b border-line text-xs text-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "w-10 p-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "size-4",
										checked: allChecked,
										disabled: !pageIds.length,
										ref: (node) => {
											if (node) node.indeterminate = someChecked && !allChecked;
										},
										onChange: (e) => {
											const check = e.target.checked;
											setSelected((s) => check ? [...new Set([...s, ...pageIds])] : s.filter((id) => !pageIds.includes(id)));
										},
										"aria-label": "全选本页发放记录",
										title: "全选或取消本页发放记录"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "操作"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "序号"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "实际收款人"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "发放日期"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "发放金额（元）"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "发放方"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "收款人"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "备注"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 9,
							className: "p-8 text-center text-sm text-muted",
							children: payments.length ? "当前筛选没有发放记录，可调整月份、状态、发放方或姓名。" : canEditPay ? "还没有发放记录。点「新增发放」登记第一笔。" : "本台账还没有发放记录。"
						}) }) : null, pageRows.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: `group border-b border-line last:border-0 hover:bg-accent-soft ${byId.get(p.id) && (editing?.id === p.id || selectedSet.has(p.id)) ? "bg-accent-soft" : ""}`,
							onClick: byId.get(p.id) ? () => setSelected((s) => toggleSel(s, p.id, !s.includes(p.id))) : void 0,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									onClick: (e) => e.stopPropagation(),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "size-4",
										disabled: !byId.get(p.id),
										checked: Boolean(byId.get(p.id)) && selectedSet.has(p.id),
										onChange: (e) => {
											const check = e.target.checked;
											setSelected((s) => toggleSel(s, p.id, check));
										},
										"aria-label": `选择 ${p.owner} ${p.date}`
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									onClick: (e) => e.stopPropagation(),
									children: byId.get(p.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "sm",
										type: "button",
										disabled: !canEditPay,
										title: canEditPay ? void 0 : `你是只读账号（缺「${permLabel("payments.edit")}」权限），改动不会保存。`,
										onClick: () => {
											if (blockedWrite("payments.edit", permLabel("payments.edit"))) return;
											setCreating(false);
											setEditing(p);
										},
										children: "编辑"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										tone: "warn",
										children: "编号异常"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 tabular-nums text-muted",
									children: (pager.page - 1) * pager.size + i + 1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 font-medium",
									children: p.owner
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: p.date || /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										tone: "warn",
										children: "待发放"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "p-3 tabular-nums",
									children: ["¥", money(p.amount)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 text-muted",
									children: p.source
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "p-3",
									children: [p.receiver, isProxyReceiver(p) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										tone: "warn",
										className: "ml-2",
										children: "代收"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "ml-2",
										children: "本人"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 text-muted",
									children: p.remark
								})
							]
						}, byId.get(p.id) ? `id:${p.id}` : `invalid:${i}`))] })]
					})
				}),
				editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentEditor, {
					draft: editing,
					creating,
					ready: identity !== null,
					latest: creating ? void 0 : byId.get(editing.id),
					onReload: setEditing,
					ownerNames,
					receiverNames,
					sources,
					onCancel: () => {
						setEditing(null);
						setCreating(false);
					},
					onSave: (row) => {
						if (blockedWrite("payments.edit", permLabel("payments.edit")) || !canApplyEditor()) return false;
						if (creating) {
							withLedgerUndo("新增发放", ["payments"], () => addPayment({
								owner: row.owner,
								receiver: row.receiver,
								date: row.date,
								amount: row.amount,
								source: row.source,
								remark: row.remark
							}), "payments.edit", "发放");
							toast.success(row.date ? isProxyReceiver(row) ? `已记到 ${row.owner} 头上，${receiverOf(row)} 代收` : `已记到 ${row.owner} 头上` : `已上报 ${row.owner}，待发放`);
							setEditing(null);
							setCreating(false);
							return;
						}
						if (!withLedgerUndo("修改发放", ["payments"], () => patchPayments([row.id], {
							owner: row.owner,
							receiver: row.receiver,
							date: row.date,
							amount: row.amount,
							source: row.source,
							remark: row.remark
						}), "payments.edit", "发放")) {
							toast.error(PAYMENT_CHANGED);
							return false;
						}
						setEditing(row);
						toast.success("发放已保存");
					},
					onDelete: canDeletePay ? () => {
						if (!canApplyEditor() || !dropIds([editing.id], "已删除 1 笔发放")) return;
						setEditing(null);
						setCreating(false);
					} : void 0
				}) : null,
				panel.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "overflow-x-auto rounded-xl border border-line bg-surface",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: "按实际收款人入账（已填发放日期的都计入实际收款人名下，含代发；待发放单列，不算已发）"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted",
							children: [
								"共 ",
								panel.length,
								" 行 · 已发 ¥",
								money(paidAmt),
								"（",
								PROXY_INLINE_LABEL,
								" ¥",
								money(proxyAmt),
								"） + 待发放 ¥",
								money(pendingAmt),
								" = ¥",
								money(total)
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "fit-table text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-xs text-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "实际收款人"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "笔数"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "已发金额（含代发）"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "备注"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: panel.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: `border-t border-line ${r.kind === "person" ? "" : "bg-bg-elevated"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: r.kind === "person" ? r.owner || "（未填实际收款人）" : r.owner
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 tabular-nums text-muted",
									children: r.count
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "p-3 text-right tabular-nums",
									children: ["¥", money(r.amount)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 text-xs text-muted",
									children: r.kind === "person" ? r.proxyCount ? `${PROXY_INLINE_LABEL} ${r.proxyCount} 笔 ¥${money(r.proxyAmt)}（收款人非本人，已计入本行）` : "" : "没有发放日期，不计入已发"
								})
							]
						}, r.kind === "person" ? r.owner || "__empty__" : r.kind)) })]
					})]
				}) : null,
				pendingOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 print:hidden md:items-center md:p-6",
					"data-modal": "pending-batch-preview",
					onClick: () => setPendingOpen(false),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "pending-batch-preview",
						className: "max-h-[calc(100dvh-4rem)] w-full max-w-3xl overflow-y-auto rounded-t-xl border border-accent bg-surface p-6 shadow-panel md:max-h-[calc(100dvh-3rem)] md:rounded-xl",
						onClick: (e) => e.stopPropagation(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display text-lg font-semibold",
								children: [
									"按应发生成待发放 · ",
									year,
									" 年"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "btn-row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									type: "button",
									onClick: () => setPendingOpen(false),
									children: "取消"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									disabled: !pendingPlan.items.length,
									onClick: confirmPendingBatch,
									children: [
										"确认生成 ",
										pendingPlan.items.length,
										" 笔"
									]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted",
									children: [
										"应发 = 本年考勤按工资口径算出的「全年」（与总览「应发合计」、考勤页年度表同一份计算）； 本次生成金额 = 应发 − 已发（已发按实际收款人计入、含代发）。生成出来的记录",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "日期留空 = 待发放" }),
										"，发钱后给它们补上日期即算已发。",
										q.trim() ? `只生成姓名包含「${q.trim()}」的人（跟随当前搜索）。` : "",
										pendingSource ? `发放方跟随当前筛选：${pendingSource}。` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm",
									children: [
										"将新增 ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pendingPlan.items.length }),
										" 笔 · 合计 ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["¥", money(pendingPlan.total)] }),
										planSkipNote(pendingPlan) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted",
											children: [" · 跳过：", planSkipNote(pendingPlan)]
										}) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "overflow-x-auto rounded-xl border border-line",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "fit-table text-left text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
											className: "text-xs text-muted",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-3",
													children: "姓名"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-3",
													children: "班组"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-3 text-right",
													children: "本年应发"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-3 text-right",
													children: "本年已发（含代发）"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-3 text-right",
													children: "本次待发放"
												})
											] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: pendingPlan.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "border-t border-line",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-3 font-medium",
													children: it.owner
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-3 text-muted",
													children: it.team || "未分班组"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "p-3 text-right tabular-nums",
													children: ["¥", money(it.should)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "p-3 text-right tabular-nums",
													children: ["¥", money(it.paid)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													className: "p-3 text-right tabular-nums font-medium",
													children: ["¥", money(it.amount)]
												})
											]
										}, it.owner)) })]
									})
								})
							]
						})]
					})
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentSheets, {
			mode: printMode,
			label,
			filterText: `${batch === "__all__" ? "全部发放方" : batch ? `发放方：${bucketRaw(batch)}` : "发放方：未填发放方"} · ${printOwnerLabel}`,
			sections: detail,
			summary,
			totals: printMode === "detail" ? detailTotal : summaryTotal,
			breakdown: printBreakdown,
			pendingYear: year,
			printOwner
		})] })
	});
}
function PaymentEditor({ draft, creating, ready, latest, onReload, ownerNames, receiverNames, sources, onCancel, onSave, onDelete }) {
	const [c, setC] = import_react.useState(() => ({ ...draft }));
	const { markDirty, resetDirty, requestClose } = useGuardedClose(onCancel);
	const stale = ready && !creating && !samePayment(latest, draft);
	import_react.useEffect(() => {
		const onKey = (e) => {
			if (e.key === "Escape") requestClose();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [requestClose]);
	import_react.useEffect(() => {
		setC({ ...draft });
	}, [draft.id]);
	function patch(key, value) {
		setC((prev) => {
			const next = {
				...prev,
				[key]: value
			};
			if (key === "owner" && (!prev.receiver || prev.receiver === prev.owner)) next.receiver = value;
			return next;
		});
	}
	function save() {
		const who = (c.owner || "").trim();
		if (!who || !(Number(c.amount) > 0)) {
			toast.error("请填写实际收款人和金额");
			return;
		}
		const recv = (c.receiver || "").trim() || who;
		const date = parseDateYmd(c.date) || (c.date || "").trim();
		const next = {
			...c,
			owner: who,
			receiver: recv,
			date,
			amount: round2(Number(c.amount) || 0),
			source: (c.source || "").trim(),
			remark: (c.remark || "").trim()
		};
		if (creating) {
			if (!confirm(`确认新增发放给「${who}」¥${next.amount}？`)) return;
			if (onSave(next) !== false) resetDirty();
			return;
		}
		const lines = [];
		if (next.owner !== draft.owner) lines.push(`实际收款人：「${draft.owner}」→「${next.owner}」`);
		if (next.receiver !== (draft.receiver || "")) lines.push(`收款人：「${draft.receiver || ""}」→「${next.receiver}」`);
		if ((next.date || "") !== (draft.date || "")) lines.push(`发放日期：「${draft.date || "待发放"}」→「${next.date || "待发放"}」`);
		if (Number(next.amount) !== Number(draft.amount)) lines.push(`金额：${draft.amount} → ${next.amount}`);
		if (next.source !== (draft.source || "")) lines.push(`发放方：「${draft.source || ""}」→「${next.source}」`);
		if (next.remark !== (draft.remark || "")) lines.push("备注已改");
		if (!lines.length) {
			toast.success("没有改动");
			return;
		}
		if (!confirm(`确认保存这些修改？\n${lines.join("\n")}`)) return;
		if (onSave(next) !== false) resetDirty();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 print:hidden md:items-center md:p-6",
		onClick: requestClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			id: "payment-editor",
			className: "max-h-[calc(100dvh-4rem)] w-full max-w-5xl overflow-y-auto rounded-t-xl border border-accent bg-surface p-6 shadow-panel md:max-h-[calc(100dvh-3rem)] md:rounded-xl",
			onClick: (e) => e.stopPropagation(),
			onChange: markDirty,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 border-b border-line py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-semibold",
						children: creating ? "新增发放" : c.owner ? `编辑发放 · ${c.owner}` : "编辑发放"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "btn-row",
						children: [
							!creating && onDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "danger",
								type: "button",
								onClick: onDelete,
								disabled: !ready || stale,
								children: "删除"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								type: "button",
								onClick: requestClose,
								children: "关闭"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								onClick: save,
								disabled: !ready || stale,
								children: creating ? "确认新增" : "保存发放信息"
							})
						]
					})]
				}),
				stale ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "mt-3 flex flex-wrap items-center gap-2 text-sm text-warn",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: latest === null ? `这笔发放的记录编号重复。当前草稿已保留。${PAYMENT_ID_HELP}` : latest ? "这笔发放已有改动。当前草稿已保留，载入最新记录后可继续编辑。" : "这笔发放已移除。当前草稿已保留，可复制需要的内容后关闭。" }), latest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						size: "sm",
						variant: "outline",
						onClick: () => {
							if (!confirm("载入最新记录并替换当前草稿？")) return;
							onReload(latest);
							setC({ ...latest });
							resetDirty();
						},
						children: "载入最新记录"
					}) : null]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-4 md:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "实际收款人（入账）" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-2 h-11",
								list: "pay-edit-owners",
								value: c.owner,
								placeholder: "工资记在谁头上",
								onChange: (e) => patch("owner", e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: "pay-edit-owners",
								children: ownerNames.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: n }, n))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "收款人（代收可填别人）" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-2 h-11",
								list: "pay-edit-receivers",
								value: c.receiver,
								placeholder: "空则同实际收款人",
								onChange: (e) => patch("receiver", e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: "pay-edit-receivers",
								children: receiverNames.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: n }, n))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "发放日期（空=待发放）" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-2 h-11",
							type: "date",
							value: parseDateYmd(c.date) || c.date || "",
							onChange: (e) => patch("date", e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "发放金额（元）" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-2 h-11",
							type: "number",
							value: c.amount || "",
							onChange: (e) => patch("amount", Number(e.target.value) || 0)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "md:col-span-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "发放方" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "mt-2 h-11",
									list: "pay-edit-sources",
									value: c.source,
									placeholder: "如：五冶条钢-钻孔切割8月请款",
									onChange: (e) => patch("source", e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
									id: "pay-edit-sources",
									children: sources.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: n }, n))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "md:col-span-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "备注" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-2 h-11",
								value: c.remark,
								onChange: (e) => patch("remark", e.target.value)
							})]
						})
					]
				})
			]
		})
	});
}
export { PaymentsPage as component };
