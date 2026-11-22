import { t as Link } from "./link-C8A9580o.js";
import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import "./perms-DyWI476M.js";
import "./audit-diff-VEJM8byH.js";
import { n as useApp } from "./store-DFe5P1Bt.js";
import { i as invoiceBase, n as DocActions, o as receiptSubBase, r as attendanceBase, s as receiptWorkerBase, t as DOC_KIND_LABEL, u as reportBase } from "./doc-actions-BbFYRMGC.js";
import "./button-SV9o3OHN.js";
import { t as Input } from "./input-C9KlNA0N.js";
import { a as useCanSave, i as useCan, n as Need } from "./can-CkRHjba3.js";
var import_react = /* @__PURE__ */ __toESM(require_react());
function attendanceDocBelong(d) {
	const y = Number(d?.year);
	const m = Number(d?.month);
	if (Number.isFinite(y) && y >= 1900 && y <= 2100 && Number.isFinite(m) && m >= 1 && m <= 12) return `${y}年${m}月考勤`;
	return "未标注年月";
}
function insuranceContractFiles(policies) {
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const p of policies || []) {
		const contracts = Array.isArray(p?.contracts) ? p.contracts : [];
		for (const c of contracts) {
			const fileName = (c?.fileName || "").trim();
			const id = (c?.id || "").trim();
			if (!fileName || !id || seen.has(id)) continue;
			seen.add(id);
			out.push({
				id,
				fileName,
				policyNo: p.policyNo || "",
				name: p.name || "",
				periodStart: p.periodStart || "",
				periodEnd: p.periodEnd || ""
			});
		}
	}
	return out;
}
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function safeBase(s) {
	return (s || "").replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "").trim() || "未命名";
}
function FilesPage() {
	const canEditFile = useCanSave("files.edit");
	const canViewExpense = useCan("expenses.view");
	const { year, attendanceDocs, contracts, contractEntries, expenses, insurancePolicies, patchAttendanceDoc, removeAttendanceDocs, patchContractEntry, upsertContract, upsertExpense, upsertPolicy } = useApp();
	const [kind, setKind] = import_react.useState("all");
	const [scope, setScope] = import_react.useState("year");
	const [q, setQ] = import_react.useState("");
	const taken = [
		...(attendanceDocs || []).map((d) => d.fileName),
		...(contractEntries || []).map((e) => e.fileName),
		...(contracts || []).map((c) => c.scanFileName),
		...(expenses || []).map((e) => e.voucherFileName),
		...(expenses || []).map((e) => e.payoutFileName),
		...insuranceContractFiles(insurancePolicies).map((c) => c.fileName)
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
		const seenV = /* @__PURE__ */ new Set();
		for (const e of expenses || []) {
			if (!e.voucherFileName || !e.voucherId) continue;
			if (scope === "year" && e.year !== year) continue;
			if (seenV.has(e.voucherId)) continue;
			seenV.add(e.voucherId);
			out.push({
				id: e.voucherId,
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
		const insYear = (d) => Number((d || "").slice(0, 4)) || 0;
		for (const c of insuranceContractFiles(insurancePolicies)) {
			if (scope === "year" && insYear(c.periodStart) && insYear(c.periodStart) !== year) continue;
			out.push({
				id: c.id,
				kind: "insurance",
				fileName: c.fileName,
				belong: [c.policyNo, c.name].filter(Boolean).join(" ") || "保险合同",
				extra: [c.periodStart && c.periodEnd ? `保险期 ${c.periodStart} ~ ${c.periodEnd}` : "", "保险合同"].filter(Boolean).join(" · "),
				suggest: `${safeBase(c.policyNo || c.name)}-保险合同`,
				source: "insurance"
			});
		}
		return out;
	}, [
		attendanceDocs,
		contractEntries,
		contracts,
		expenses,
		insurancePolicies,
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
					children: "可查看、下载各类影像。报销打款凭证在对应的收款批次中更换或解除关联。"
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
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "attendance",
										children: "考勤影像"
									}),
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
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "insurance",
										children: "保险合同"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "expense",
										children: "报销凭证"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "payout",
										children: "报销打款"
									})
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
					className: "overflow-x-auto rounded-xl border border-line bg-surface",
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
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 5,
							className: "py-8 text-center text-sm text-muted",
							children: "还没有影像资料。到「月度考勤」传考勤影像、合同里传报量单/发票/收款回单/扫描件、保单里传保险合同、报销单里传凭证。"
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
									children: r.source === "payout" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
											id: r.id,
											kind: "payout",
											fileName: r.fileName,
											readOnly: true,
											allowCopy: false
										}), canViewExpense ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/expenses",
											search: { payoutBatch: r.id },
											className: "text-xs text-accent underline underline-offset-2",
											children: "打开收款批次"
										}) : null]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
										id: r.id,
										kind: r.kind,
										fileName: r.fileName,
										suggest: r.suggest,
										taken,
										readOnly: !canEditFile,
										onReplaced: (name) => {
											if (r.source === "attendance") patchAttendanceDoc(r.id, { fileName: name });
											else if (r.source === "scan") {
												const c = contracts.find((x) => x.id === r.id);
												if (c) upsertContract({
													...c,
													scanFileName: name
												});
											} else if (r.source === "expense") {
												for (const e of expenses || []) if (e.voucherId === r.id) upsertExpense({
													...e,
													voucherFileName: name
												});
											} else if (r.source === "insurance") for (const p of insurancePolicies || []) {
												if (!(p.contracts || []).some((c) => c.id === r.id)) continue;
												upsertPolicy({
													...p,
													contracts: (p.contracts || []).map((c) => c.id === r.id ? {
														...c,
														fileName: name
													} : c)
												});
											}
											else patchContractEntry(r.id, { fileName: name });
										},
										onDeleted: () => {
											if (r.source === "attendance") removeAttendanceDocs([r.id]);
											else if (r.source === "scan") {
												const c = contracts.find((x) => x.id === r.id);
												if (c) upsertContract({
													...c,
													scanFileName: ""
												});
											} else if (r.source === "expense") {
												for (const e of expenses || []) if (e.voucherId === r.id) upsertExpense({
													...e,
													voucherFileName: "",
													voucherId: ""
												});
											} else if (r.source === "insurance") for (const p of insurancePolicies || []) {
												if (!(p.contracts || []).some((c) => c.id === r.id)) continue;
												upsertPolicy({
													...p,
													contracts: (p.contracts || []).filter((c) => c.id !== r.id)
												});
											}
											else patchContractEntry(r.id, { fileName: "" });
										}
									})
								})
							]
						}, `${r.kind}-${r.id}`))] })]
					})
				})
			]
		})
	});
}
export { FilesPage as component };
