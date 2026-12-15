import { t as Link } from "./link-C8A9580o.js";
import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import "./perms-W-YPSXy6.js";
import "./utils-ByBPGW40.js";
import "./teams-BN6TcUbE.js";
import { D as currentBookOwnerKey, v as toast } from "./audit-diff-Be8toFei.js";
import { n as useApp } from "./store-ChHHNVSJ.js";
import { f as ledgerIdentitySnapshot, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
import "./button-7B3wu_xv.js";
import { i as invoiceBase, n as DocActions, o as receiptSubBase, r as attendanceBase, s as receiptWorkerBase, t as DOC_KIND_LABEL, u as reportBase } from "./doc-actions-Mb_LSCxK.js";
import { t as Input } from "./input-DszvlyM8.js";
import { a as useCanSave, i as useCan, n as Need, s as blockedWrite } from "./can-yO0vqn52.js";
var import_react = /* @__PURE__ */ __toESM(require_react());
function attendanceDocBelong(d) {
	const y = Number(d?.year);
	const m = Number(d?.month);
	if (Number.isFinite(y) && y >= 1900 && y <= 2100 && Number.isFinite(m) && m >= 1 && m <= 12) return `${y}年${m}月考勤`;
	return "未标注年月";
}
function insuranceContractFiles(policies, year) {
	const files = /* @__PURE__ */ new Map();
	for (const p of policies || []) {
		if (!p?.id || !Array.isArray(p.contracts)) continue;
		const startYear = Number((p.periodStart || "").slice(0, 4));
		if (year && startYear && startYear !== year) continue;
		const owner = {
			id: p.id,
			policyNo: p.policyNo,
			name: p.name,
			periodStart: p.periodStart,
			periodEnd: p.periodEnd
		};
		const seen = /* @__PURE__ */ new Set();
		for (const c of p.contracts) {
			const fileName = (c?.fileName || "").trim();
			const id = (c?.id || "").trim();
			if (!fileName || !id || seen.has(id)) continue;
			seen.add(id);
			const existing = files.get(id);
			if (existing) existing.owners.push(owner);
			else files.set(id, {
				id,
				fileName,
				owners: [owner]
			});
		}
	}
	return [...files.values()];
}
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function safeBase(s) {
	return (s || "").replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "").trim() || "未命名";
}
function FilesPage() {
	const canEditFile = useCanSave("files.edit");
	const canViewAttendance = useCan("attendance.view");
	const canViewContracts = useCan("contracts.view");
	const canEditAttendance = useCanSave("attendance.edit");
	const canEditContracts = useCanSave("contracts.edit");
	const canViewInsurance = useCan("insurance.view");
	const identity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
	const sourceBook = identity === null ? void 0 : currentBookOwnerKey();
	const canViewExpense = useCan("expenses.view");
	const { year, attendanceDocs: allAttendanceDocs, contracts: allContracts, contractEntries: allContractEntries, expenses: allExpenses, insurancePolicies, patchAttendanceDoc, removeAttendanceDocs, patchContractEntry, upsertContract } = useApp();
	const attendanceDocs = canViewAttendance ? allAttendanceDocs : [];
	const contracts = canViewContracts ? allContracts : [];
	const contractEntries = canViewContracts ? allContractEntries : [];
	const expenses = canViewExpense ? allExpenses : [];
	const [kind, setKind] = import_react.useState("all");
	if (kind === "attendance" && !canViewAttendance || [
		"contract",
		"report",
		"invoice",
		"receipt"
	].includes(kind) && !canViewContracts || ["expense", "payout"].includes(kind) && !canViewExpense || kind === "insurance" && !canViewInsurance) setKind("all");
	const [scope, setScope] = import_react.useState("year");
	const [q, setQ] = import_react.useState("");
	function fileStillCurrent(row) {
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
		...(attendanceDocs || []).map((d) => d.fileName),
		...(contractEntries || []).map((e) => e.fileName),
		...(contracts || []).map((c) => c.scanFileName),
		...(expenses || []).map((e) => e.voucherFileName),
		...(expenses || []).map((e) => e.payoutFileName)
	].filter(Boolean);
	const filtered = import_react.useMemo(() => {
		const out = [];
		for (const d of attendanceDocs || []) {
			if (scope === "year" && d.year !== year) continue;
			out.push({
				id: d.id,
				kind: "attendance",
				fileName: d.fileName,
				belong: attendanceDocBelong(d),
				extra: d.remark,
				suggest: attendanceBase(d.year || 0, d.month || 0),
				source: "attendance"
			});
		}
		const cmap = Object.fromEntries(contracts.map((c) => [c.id, c]));
		for (const e of contractEntries || []) {
			if (e.kind !== "report" && e.kind !== "invoice" && e.kind !== "receipt") continue;
			const c = cmap[e.contractId];
			if (scope === "year" && c && c.year !== year) continue;
			if (!e.fileName) continue;
			const name = c?.name || "未命名";
			const suggest = e.kind === "invoice" ? invoiceBase(name, e.date, e.amount) : e.kind === "report" ? reportBase(name, e.date, e.amount) : e.payTo === "worker" ? receiptWorkerBase(name, e.date) : receiptSubBase(name, e.date);
			out.push({
				id: e.id,
				kind: e.kind,
				fileName: e.fileName,
				belong: c ? `${c.year} ${c.name}` : "合同",
				extra: [
					e.date,
					e.payTo === "worker" ? "代付农民工" : e.kind === "receipt" ? "到分包" : "",
					e.no,
					e.remark
				].filter(Boolean).join(" · "),
				suggest,
				source: "contract"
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
				source: "scan"
			});
		}
		const voucherRows = /* @__PURE__ */ new Map();
		for (const e of expenses || []) {
			if (!e.voucherFileName) continue;
			if (scope === "year" && e.year !== year) continue;
			const voucherId = e.voucherId || e.id;
			const item = {
				id: e.id,
				name: e.name,
				year: e.year
			};
			const existing = voucherRows.get(voucherId);
			if (existing) {
				existing.push(item);
				continue;
			}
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
				source: "expense"
			});
		}
		const seenP = /* @__PURE__ */ new Set();
		for (const e of expenses || []) {
			if (!e.payoutFileName || !e.payoutId) continue;
			if (scope === "year" && e.year !== year) continue;
			if (seenP.has(e.payoutId)) continue;
			seenP.add(e.payoutId);
			const sib = (expenses || []).filter((x) => x.payoutId === e.payoutId).length;
			out.push({
				id: e.payoutId,
				kind: "payout",
				fileName: e.payoutFileName,
				belong: `${e.year} ${e.claimant || e.name}`,
				extra: [
					e.payAccount,
					e.forWhom || e.claimant,
					sib > 1 ? `${sib}笔一起` : "",
					e.payoutDate,
					e.status
				].filter(Boolean).join(" · "),
				source: "payout"
			});
		}
		if (canViewInsurance && sourceBook) for (const file of insuranceContractFiles(insurancePolicies, scope === "year" ? year : void 0)) {
			const periods = new Set(file.owners.filter((p) => p.periodStart && p.periodEnd).map((p) => `${p.periodStart} ~ ${p.periodEnd}`));
			out.push({
				...file,
				kind: "insurance",
				source: "insurance",
				belong: file.owners.map((p) => [p.policyNo, p.name].filter(Boolean).join(" ") || "未命名保单").join("、"),
				extra: Array.from(periods).join("、")
			});
		}
		return out;
	}, [
		attendanceDocs,
		contractEntries,
		contracts,
		expenses,
		insurancePolicies,
		canViewInsurance,
		sourceBook,
		year,
		scope
	]).filter((r) => {
		if (kind !== "all" && r.kind !== kind) return false;
		if (!q.trim()) return true;
		const s = q.trim();
		return [
			r.fileName,
			r.belong,
			r.extra,
			DOC_KIND_LABEL[r.kind]
		].some((x) => String(x || "").includes(s));
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Need, {
		perm: "files.view",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-semibold",
					children: "影像资料"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "可查看、下载各类影像。购买凭证可打开报销明细办理，收款回单可打开对应批次办理。"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-2 rounded-xl border border-line bg-surface p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted",
								children: "类型"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "field-select mt-1 w-auto",
								value: kind,
								onChange: (e) => setKind(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "全部"
									}),
									canViewAttendance && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "attendance",
										children: "考勤影像"
									}),
									canViewContracts && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "report",
											children: "报量单"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "invoice",
											children: "电子发票"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "receipt",
											children: "收款回单"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "contract",
											children: "合同扫描件"
										})
									] }),
									canViewInsurance ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "insurance",
										children: "保险合同"
									}) : null,
									canViewExpense && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "expense",
										children: "报销凭证"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "payout",
										children: "报销打款"
									})] })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted",
								children: "年份"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "field-select mt-1 w-auto",
								value: scope,
								onChange: (e) => setScope(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: "year",
									children: [year, "年"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "全部年份"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "min-w-48 flex-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted",
								children: "搜索"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1",
								value: q,
								onChange: (e) => setQ(e.target.value),
								placeholder: "文件名 / 项目 / 报销人 / 账户"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						"共 ",
						filtered.length,
						" 份"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative overflow-x-auto rounded-xl border border-line bg-surface",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "fit-table min-w-[48rem] text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "border-b border-line text-xs text-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "类型"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "归属"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "文件"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "说明"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "p-3",
									children: "操作"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							colSpan: 5,
							className: "py-8 text-center text-sm text-muted",
							children: [
								"还没有影像资料。到「月度考勤」传考勤影像、合同里传报量单/发票/收款回单/扫描件",
								canViewInsurance ? "、保单里传保险合同" : "",
								"、报销单里传凭证。"
							]
						}) }) : null, filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-line last:border-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: DOC_KIND_LABEL[r.kind]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: r.belong
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 font-medium",
									children: r.fileName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 text-muted",
									children: r.extra || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: r.source === "expense" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
											id: r.id,
											kind: "expense",
											fileName: r.fileName,
											readOnly: true
										}), canViewExpense && sourceBook ? r.linkedRows.length === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/expenses",
											search: {
												expenseId: r.linkedRows[0].id,
												sourceBook
											},
											className: "text-xs text-accent underline underline-offset-2",
											children: "打开报销明细"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											className: "text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer text-accent",
												children: [
													"查看关联的 ",
													r.linkedRows.length,
													" 笔报销"
												]
											}), r.linkedRows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/expenses",
												search: {
													expenseId: row.id,
													sourceBook
												},
												className: "block py-1 text-accent underline underline-offset-2",
												children: [row.year ? `${row.year}年 · ` : "", row.name]
											}, row.id))]
										}) : null]
									}) : r.source === "payout" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
											id: r.id,
											kind: "payout",
											fileName: r.fileName,
											readOnly: true,
											allowCopy: false
										}), canViewExpense && sourceBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/expenses",
											search: {
												payoutBatch: r.id,
												sourceBook
											},
											className: "text-xs text-accent underline underline-offset-2",
											children: "打开收款批次"
										}) : null]
									}) : r.source === "insurance" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
											id: r.id,
											kind: "insurance",
											fileName: r.fileName,
											readOnly: true,
											allowCopy: false
										}), r.owners.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/insurance",
											search: {
												policyId: p.id,
												policyBook: sourceBook
											},
											className: "text-xs text-accent underline underline-offset-2",
											children: r.owners.length === 1 ? "打开所属保单" : `打开保单 ${p.policyNo || p.name || p.id}`
										}, p.id))]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
										id: r.id,
										kind: r.kind,
										fileName: r.fileName,
										suggest: r.suggest,
										taken,
										readOnly: !canEditFile || !identity || !(r.source === "attendance" ? canEditAttendance : canEditContracts),
										canMutate: () => fileStillCurrent(r),
										onReplaced: (name) => {
											if (r.source === "attendance") patchAttendanceDoc(r.id, { fileName: name });
											else if (r.source === "scan") {
												const c = useApp.getState().contracts.find((x) => x.id === r.id);
												if (c) upsertContract({
													...c,
													scanFileName: name
												});
											} else patchContractEntry(r.id, { fileName: name });
										},
										onDeleted: () => {
											if (r.source === "attendance") removeAttendanceDocs([r.id]);
											else if (r.source === "scan") {
												const c = useApp.getState().contracts.find((x) => x.id === r.id);
												if (c) upsertContract({
													...c,
													scanFileName: ""
												});
											} else patchContractEntry(r.id, { fileName: "" });
										}
									})
								})
							]
						}, JSON.stringify([
							identity,
							r.kind,
							r.id
						])))] })]
					})
				})
			]
		})
	});
}
export { FilesPage as component };
