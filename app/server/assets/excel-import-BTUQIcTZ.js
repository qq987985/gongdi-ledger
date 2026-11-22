import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { a as money, s as uid } from "./utils-Cysc7VpB.js";
import { s as round2 } from "./wage-rLtpD8Bg.js";
import { k as nameKey } from "./teams-Q9VS7bRt.js";
import { I as duplicateNotice, O as parsePeopleSheet, Q as paymentKey, T as parseAttendanceSheet, U as mergeExpenses, W as mergePayments, et as planAttendanceImport, l as parseInsuranceMembersSheet, n as parseFullAttendanceWorkbook, o as mergeContracts, p as parseExpenseSheet, s as parseContractWorkbook, v as inspectPaymentSheet, z as findDuplicatePayments } from "./excel-BM6W9loW.js";
import { v as toast } from "./audit-diff-VEJM8byH.js";
import { n as useApp } from "./store-DFe5P1Bt.js";
import { _ as subscribeLedgerContext, c as ledgerContextSnapshot } from "./nas-sync-EstdbnLi.js";
import { n as FilePick } from "./file-pick-Cx55ARU8.js";
import { t as Button } from "./button-SV9o3OHN.js";
import { t as Input } from "./input-C9KlNA0N.js";
import { o as blockedImport } from "./can-CkRHjba3.js";
function planPaymentImport(existing, incoming, mode) {
	const plan = {
		rows: existing,
		added: 0,
		updated: 0,
		skipped: 0,
		preserved: existing.length,
		removed: 0,
		errors: [],
		sameIdChanged: 0
	};
	if (mode !== "add" && mode !== "replaceAll") {
		plan.errors.push("导入方式无效，请重新选择新增导入或全部替换。");
		return plan;
	}
	const originals = new Map(existing.map((row) => [row.id, row]));
	const seen = /* @__PURE__ */ new Set();
	for (const [i, row] of incoming.entries()) {
		if (!row.id || seen.has(row.id)) plan.errors.push(`第 ${i + 1} 条记录编号为空或重复。复制新增行时请清空编号后重新导入。`);
		seen.add(row.id);
		const old = originals.get(row.id);
		if (old && (paymentKey(old) !== paymentKey(row) || old.source !== row.source || old.remark !== row.remark)) plan.sameIdChanged++;
	}
	if (!incoming.length) plan.errors.push("文件中没有可导入的发放记录，不能替换。");
	if (plan.errors.length) return plan;
	if (mode === "add") {
		const result = mergePayments(existing, incoming);
		return {
			...plan,
			rows: result.merged,
			added: result.added,
			skipped: result.skipped
		};
	}
	return {
		...plan,
		rows: [...incoming],
		preserved: 0,
		removed: existing.filter((p) => !seen.has(p.id)).length,
		updated: incoming.filter((p) => originals.has(p.id)).length,
		added: incoming.filter((p) => !originals.has(p.id)).length
	};
}
function paymentImportSummary(plan, mode) {
	return mode === "add" ? `新增导入：新增 ${plan.added} 条，跳过重复 ${plan.skipped} 条，保留原有 ${plan.preserved} 条` : `全部替换：确认后仅保留文件中的 ${plan.rows.length} 条发放记录`;
}
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
var total = (rows) => `${money(round2(rows.reduce((n, p) => n + p.amount, 0)))} 元`;
function PaymentImportPreview(props) {
	const { fileName, rows, existing, mode, plan, stale, onMode, onApply, onCancel } = props;
	const [confirmedAll, setConfirmedAll] = import_react.useState(false);
	const blocked = stale || plan.errors.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "发放导入确认",
		className: "basis-full min-w-0 mt-3 rounded-xl border border-accent bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "发放导入确认"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 break-all text-sm text-muted",
				children: [
					fileName,
					" · 文件 ",
					rows.length,
					" 条，金额 ",
					total(rows),
					"；当前台账 ",
					existing.length,
					" 条，金额 ",
					total(existing)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "改错流程：导出全部发放 → 保留备份并修改 → 全部替换。导出后如又录入或修改了数据，请重新导出。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "mt-3 flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "mb-2 text-sm font-medium",
					children: "导入方式"
				}), [["add", "新增导入"], ["replaceAll", "全部替换"]].map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "pay-mode",
						checked: mode === value,
						onChange: () => {
							onMode(value);
							setConfirmedAll(false);
						}
					}), label]
				}, value))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: mode === "add" ? "只追加新记录；同编号或内容重复的跳过。修改已有记录请先导出全部发放，修改后选择“全部替换”。" : "覆盖当前台账所有年份、所有发放方的全部发放记录，只保留本文件内容。不受页面筛选条件限制；人员、考勤等其他模块不变。"
			}),
			mode === "add" && plan.sameIdChanged > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "status",
				className: "mt-2 text-sm text-warn",
				children: [
					"有 ",
					plan.sameIdChanged,
					" 条同编号记录已被修改，新增导入会跳过。要修正记录，请先导出全部发放，修改后选择“全部替换”。"
				]
			}),
			stale && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-2 text-sm text-danger",
				children: "预览后发放数据或台账已改变。请取消后重新选择文件，避免覆盖新改动。"
			}),
			plan.errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				role: "alert",
				className: "mt-2 space-y-1 text-sm text-danger",
				children: [plan.errors.slice(0, 10).map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: e }, i)), plan.errors.length > 10 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"另有 ",
					plan.errors.length - 10,
					" 项，请先修正文件后重新导入。"
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				"aria-live": "polite",
				className: "mt-3 break-words text-sm font-medium",
				children: paymentImportSummary(plan, mode)
			}),
			!blocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm",
				children: [
					"确认后：",
					plan.rows.length,
					" 条，金额 ",
					total(plan.rows)
				]
			}),
			mode === "replaceAll" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 rounded-md border border-danger p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"原有 ",
					existing.length,
					" 条 → 文件 ",
					rows.length,
					" 条；其中 ",
					plan.removed,
					" 条原记录编号不在文件中，将被删除。请先导出全部发放记录留作备份，勿使用筛选后的部分文件覆盖全台账。"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-2 flex items-start gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "mt-1",
						type: "checkbox",
						checked: confirmedAll,
						onChange: (e) => setConfirmedAll(e.target.checked)
					}), "我确认覆盖当前台账所有年份的发放记录，并已保留备份"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: mode === "replaceAll" ? "danger" : "default",
					disabled: blocked || mode === "replaceAll" && !confirmedAll,
					onClick: onApply,
					children: mode === "replaceAll" ? "确认全部替换" : "确认导入"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onCancel,
					children: "取消"
				})]
			})
		]
	});
}
function ExcelBtn({ label, onFile }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "btn inline-flex cursor-pointer items-center rounded-sm border border-line text-xs hover:bg-accent-soft",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "file",
			accept: ".xlsx,.xls",
			className: "hidden",
			onChange: (e) => {
				const f = e.target.files?.[0];
				e.target.value = "";
				if (!f) return;
				if (blockedImport()) return;
				if (confirm(`确认上传「${f.name}」？`)) onFile(f);
			}
		})]
	});
}
function TplLink({ href, filename, label = "下载模板" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		className: "btn inline-flex items-center rounded-sm border border-line text-xs hover:bg-accent-soft",
		href,
		download: filename,
		children: label
	});
}
function PeopleImport() {
	const store = useApp();
	const [mode, setMode] = import_react.useState("add");
	const [conflicts, setConflicts] = import_react.useState([]);
	const [fresh, setFresh] = import_react.useState([]);
	async function onFile(file) {
		if (!file) return;
		if (blockedImport()) return;
		const rows = parsePeopleSheet(await file.arrayBuffer());
		const byName = Object.fromEntries(store.people.map((p) => [p.name, p]));
		const c = [];
		const f = [];
		const seen = /* @__PURE__ */ new Set();
		for (const row of rows) {
			const ex = byName[row.name];
			const dupInFile = seen.has(row.name);
			seen.add(row.name);
			if (!ex && !dupInFile) f.push(row);
			else if (!ex && dupInFile) c.push({
				incoming: row,
				existing: row,
				action: "skip"
			});
			else c.push({
				incoming: row,
				existing: ex,
				action: "skip"
			});
		}
		setFresh(f);
		setConflicts(c);
		toast.message(`解析到 ${rows.length} 人：新增 ${f.length}，重复 ${c.length}${c.some((x) => x.incoming === x.existing) ? "（含文件内重名）" : ""}`);
	}
	function apply() {
		let people = store.people.slice();
		if (mode === "replace") {
			const incomingNames = new Set([...fresh.map((p) => nameKey(p.name)), ...conflicts.filter((c) => c.action === "overwrite").map((c) => nameKey(c.incoming.name))]);
			people = people.filter((p) => !incomingNames.has(nameKey(p.name)));
		}
		for (const p of fresh) people.push({
			...p,
			id: uid()
		});
		for (const c of conflicts) if (c.action === "overwrite") people = people.map((x) => nameKey(x.name) === nameKey(c.existing.name) ? {
			...c.incoming,
			id: x.id
		} : x);
		store.replacePeople(people);
		toast.success(mode === "replace" ? "人员已替换导入" : "人员导入完成");
		setConflicts([]);
		setFresh([]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExcelBtn, {
		label: "导入人员",
		onFile
	}), fresh.length || conflicts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "basis-full mt-3 rounded-xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "人员导入确认"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					"新增 ",
					fresh.length,
					" 人，重复 ",
					conflicts.length,
					" 人。",
					mode === "replace" ? "替换模式：会清空原有重复人员后重新导入。" : "增加模式：在现有人员基础上追加。"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "people-mode",
						checked: mode === "add",
						onChange: () => setMode("add")
					}), " 增加"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "people-mode",
						checked: mode === "replace",
						onChange: () => setMode("replace")
					}), " 替换"]
				})]
			}),
			conflicts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setConflicts((cs) => cs.map((c) => ({
						...c,
						action: "skip"
					}))),
					children: "全部跳过"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setConflicts((cs) => cs.map((c) => ({
						...c,
						action: "overwrite"
					}))),
					children: "全部覆盖"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2 text-sm",
				children: conflicts.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						c.incoming.name,
						" · 现有 ",
						c.existing.team || "空",
						" → 导入 ",
						c.incoming.team || "空"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "field-select h-9",
						value: c.action,
						onChange: (e) => setConflicts((cs) => {
							const n = cs.slice();
							n[i] = {
								...n[i],
								action: e.target.value
							};
							return n;
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "skip",
							children: "跳过"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "overwrite",
							children: "覆盖"
						})]
					})]
				}, c.existing.id))
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-4",
				onClick: apply,
				children: "确认导入"
			})
		]
	}) : null] });
}
function AttendanceImport() {
	const store = useApp();
	const [mode, setMode] = import_react.useState("add");
	const [preview, setPreview] = import_react.useState(null);
	async function onFile(file) {
		if (!file) return;
		if (blockedImport()) return;
		const rows = parseAttendanceSheet(await file.arrayBuffer(), store.year);
		if (!rows.length) {
			toast.error("没有读到考勤行。模板列：姓名、出勤天数、加班小时、补助、扣款。");
			return;
		}
		const months = [...new Set(rows.map((r) => r.month).filter(Boolean))];
		const years = [...new Set(rows.map((r) => r.year).filter(Boolean))];
		const targetYear = years.length === 1 ? years[0] : store.year;
		const targetMonth = store.year === (/* @__PURE__ */ new Date()).getFullYear() ? (/* @__PURE__ */ new Date()).getMonth() + 1 : 1;
		const keepMonths = months.length > 1;
		const conflicts = [];
		for (const p of planAttendanceImport(rows, store.attendance, targetYear, targetMonth, keepMonths)) {
			if (!p.conflict) continue;
			const ex = store.attendance.find((a) => a.year === p.year && a.month === p.month && nameKey(a.name) === nameKey(p.row.name));
			if (ex) conflicts.push({
				name: p.row.name,
				existing: ex,
				incoming: p.row
			});
		}
		setPreview({
			fileName: file.name,
			rows,
			targetYear,
			targetMonth,
			keepMonths,
			conflicts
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
		const mapped = planAttendanceImport(rows, store.attendance, targetYear, targetMonth, keepMonths).filter((p) => mode === "replace" || !p.conflict).map((p) => ({
			...p.row,
			id: uid(),
			year: p.year,
			month: p.month,
			team: p.row.team || store.people.find((x) => nameKey(x.name) === nameKey(p.row.name))?.team || ""
		}));
		const allYears = [...new Set([...mapped.map((r) => r.year), targetYear])];
		for (const y of allYears) store.addYear(y);
		let att = store.attendance;
		if (mode === "replace") {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExcelBtn, {
		label: "导入考勤",
		onFile
	}), preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "basis-full mt-3 rounded-xl border border-accent bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "确认考勤导入"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					preview.fileName,
					" · ",
					preview.rows.length,
					" 条",
					preview.conflicts.length > 0 ? ` · 冲突 ${preview.conflicts.length} 人` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "att-mode",
						checked: mode === "add",
						onChange: () => setMode("add")
					}), " 增加"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "att-mode",
						checked: mode === "replace",
						onChange: () => setMode("replace")
					}), " 替换"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted",
				children: mode === "replace" ? "替换模式：同名同月原有记录会被删除，只保留导入的。" : "增加模式：在现有考勤基础上追加，同名同月会冲突。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted",
						children: "导入到哪一年"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "mt-1",
						type: "number",
						value: preview.targetYear,
						onChange: (e) => setPreview({
							...preview,
							targetYear: Number(e.target.value)
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted",
						children: "导入到哪一个月"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "field-select mt-1 w-full",
						value: preview.targetMonth,
						disabled: preview.keepMonths,
						onChange: (e) => setPreview({
							...preview,
							targetMonth: Number(e.target.value)
						}),
						children: Array.from({ length: 12 }, (_, i) => i + 1).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: m,
							children: [m, " 月"]
						}, m))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: preview.keepMonths,
					onChange: (e) => setPreview({
						...preview,
						keepMonths: e.target.checked
					})
				}), "表里有多个月份时，按原月份分别写入"]
			}),
			preview.conflicts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 rounded-md border border-warn bg-warn-bg p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-medium",
					children: [
						"以下人员在该月已有考勤记录，导入时会",
						mode === "replace" ? "被替换" : "冲突跳过",
						"："
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-muted",
					children: preview.conflicts.map((c) => `${c.name}（${c.existing.year}-${c.existing.month}）`).join("、")
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: apply,
					children: "确认导入"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setPreview(null),
					children: "取消"
				})]
			})
		]
	}) : null] });
}
function PaymentImport() {
	const store = useApp();
	const context = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerContextSnapshot, () => null);
	const [mode, setMode] = import_react.useState("add");
	const [preview, setPreview] = import_react.useState(null);
	const loading = import_react.useRef(0);
	const dupNotice = duplicateNotice(findDuplicatePayments(store.payments), "发放记录");
	async function onFile(file) {
		if (blockedImport()) return;
		const origin = ledgerContextSnapshot();
		if (origin === null) {
			toast.error("台账正在切换或尚未就绪，请稍后再导入");
			return;
		}
		const request = ++loading.current;
		const base = useApp.getState().payments;
		setPreview(null);
		try {
			const { rows, errors } = inspectPaymentSheet(await file.arrayBuffer());
			if (request !== loading.current) return;
			if (base !== useApp.getState().payments || origin !== ledgerContextSnapshot()) {
				toast.error("读取文件期间发放数据或台账已改变，请重新选择文件");
				return;
			}
			if (errors.length) {
				toast.error(`${errors.slice(0, 3).join("\n")}${errors.length > 3 ? `\n另有 ${errors.length - 3} 项错误` : ""}；原有记录未改动`);
				return;
			}
			if (!rows.length) {
				toast.error("没有读到发放记录");
				return;
			}
			setMode("add");
			setPreview({
				rows,
				base,
				context: origin,
				fileName: file.name,
				request
			});
		} catch {
			if (request === loading.current) toast.error("无法读取 Excel 文件，请检查格式后重试；原有记录未改动");
		}
	}
	const plan = preview ? planPaymentImport(preview.base, preview.rows, mode) : null;
	function apply() {
		if (!preview || blockedImport()) return;
		const current = useApp.getState().payments;
		if (current !== preview.base || preview.context !== ledgerContextSnapshot()) {
			toast.error("预览后发放数据或台账已改变，请重新选择文件");
			return;
		}
		const result = planPaymentImport(current, preview.rows, mode);
		if (result.errors.length) {
			toast.error(result.errors[0]);
			return;
		}
		if (mode === "replaceAll" && !confirm(`全部替换当前台账所有年份的发放记录？\n原有 ${current.length} 条 → 文件 ${preview.rows.length} 条。\n不在文件中的 ${result.removed} 条原记录将删除，此操作不受页面筛选限制。`)) return;
		if (useApp.getState().payments !== current || preview.context !== ledgerContextSnapshot() || blockedImport()) return;
		const summary = paymentImportSummary(result, mode);
		store.replacePayments(result.rows, summary);
		toast.success(`${summary}；已载入，服务器保存状态请看同步提示`);
		setPreview(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExcelBtn, {
			label: "导入发放",
			onFile
		}),
		dupNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "basis-full mt-2 text-xs text-warn",
			children: dupNotice
		}) : null,
		preview && plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentImportPreview, {
			fileName: preview.fileName,
			rows: preview.rows,
			existing: preview.base,
			mode,
			plan,
			stale: preview.base !== store.payments || preview.context !== context,
			onMode: setMode,
			onApply: apply,
			onCancel: () => {
				loading.current++;
				setPreview(null);
			}
		}, preview.request) : null
	] });
}
function ContractImport() {
	const store = useApp();
	const [mode, setMode] = import_react.useState("add");
	const [preview, setPreview] = import_react.useState(null);
	async function onFile(file) {
		if (!file) return;
		if (blockedImport()) return;
		const parsed = parseContractWorkbook(await file.arrayBuffer());
		if (!parsed.contracts.length) {
			toast.error("没有读到合同。需要「项目名称」列。");
			return;
		}
		const conflicts = [];
		for (const c of parsed.contracts) {
			const ex = store.contracts.find((x) => x.year === c.year && x.name === c.name && x.code === c.code);
			if (ex) conflicts.push({
				incoming: c,
				existing: ex
			});
		}
		setPreview({
			contracts: parsed.contracts,
			entries: parsed.entries,
			conflicts,
			fileName: file.name
		});
	}
	function apply() {
		if (!preview) return;
		const { contracts, entries, conflicts } = preview;
		const skipIds = new Set(conflicts.map((c) => c.existing.id));
		let keep = store.contracts.slice();
		let keepE = store.contractEntries.slice();
		if (mode === "replace") {
			keep = keep.filter((c) => !skipIds.has(c.id));
			keepE = keepE.filter((e) => !skipIds.has(e.contractId));
		}
		const merged = mergeContracts(keep, keepE, contracts, entries);
		store.replaceContracts(merged.contracts, merged.entries);
		toast.success(mode === "replace" ? `导入合同 ${merged.added} 个，替换冲突 ${conflicts.length} 个` : `导入合同 ${merged.added} 个，跳过重复 ${merged.skipped} 个`);
		setPreview(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExcelBtn, {
		label: "导入合同",
		onFile
	}), preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "basis-full mt-3 rounded-xl border border-accent bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "合同导入确认"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					preview.fileName,
					" · ",
					preview.contracts.length,
					" 个合同",
					preview.conflicts.length > 0 ? ` · 冲突 ${preview.conflicts.length} 个` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "contract-mode",
						checked: mode === "add",
						onChange: () => setMode("add")
					}), " 增加"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "contract-mode",
						checked: mode === "replace",
						onChange: () => setMode("replace")
					}), " 替换"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted",
				children: mode === "replace" ? "替换模式：同名同年的冲突合同会被删除后重新导入。" : "增加模式：跳过已有合同，只导入新的。"
			}),
			preview.conflicts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 rounded-md border border-warn bg-warn-bg p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-medium",
					children: [
						"以下合同已存在，导入时会",
						mode === "replace" ? "被替换" : "跳过",
						"："
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 text-muted",
					children: preview.conflicts.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						c.incoming.year,
						" ",
						c.incoming.name,
						"（",
						c.incoming.code,
						"）"
					] }, c.existing.id))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: apply,
					children: "确认导入"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setPreview(null),
					children: "取消"
				})]
			})
		]
	}) : null] });
}
function ExpenseImport() {
	const store = useApp();
	const [mode, setMode] = import_react.useState("add");
	const [preview, setPreview] = import_react.useState(null);
	const [error, setError] = import_react.useState("");
	const selection = import_react.useRef(0);
	const context = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerContextSnapshot, () => null);
	import_react.useEffect(() => {
		setPreview(null);
		setError("");
	}, [context]);
	async function onFile(file) {
		if (!file) return;
		if (blockedImport()) return;
		const snapshot = ledgerContextSnapshot();
		if (snapshot === null) {
			toast.error("台账正在加载，请稍后重试");
			return;
		}
		const request = ++selection.current;
		setPreview(null);
		setError("");
		setMode("add");
		try {
			const bytes = await file.arrayBuffer();
			if (request !== selection.current || ledgerContextSnapshot() !== snapshot) return;
			const current = useApp.getState();
			const rows = parseExpenseSheet(bytes, current.year);
			if (!rows.length) {
				setError("没有读到报销明细，请检查文件内容。");
				return;
			}
			const { skipped } = mergeExpenses(current.expenses || [], rows);
			setPreview({
				rows,
				fileName: file.name,
				context: snapshot,
				skipped
			});
		} catch (cause) {
			if (request !== selection.current || ledgerContextSnapshot() !== snapshot) return;
			setError(cause instanceof Error ? cause.message : "无法读取报销表，请检查文件格式。");
		}
	}
	const staged = preview && preview.context === context ? preview : null;
	function apply() {
		if (!staged || blockedImport()) return;
		if (ledgerContextSnapshot() !== staged.context) {
			setPreview(null);
			toast.error("台账已变更，请重新选择报销文件");
			return;
		}
		const existing = useApp.getState().expenses || [];
		if (mode === "replace") {
			if (!confirm(`用文件中的 ${staged.rows.length} 条覆盖本台账全部年份的 ${existing.length} 条报销？Excel 无法恢复原收款批次和影像关联。`)) return;
			const rows = staged.rows.map((row) => row.id ? row : {
				...row,
				id: uid()
			});
			store.replaceExpenses(rows);
			toast.success(`已替换为 ${rows.length} 条报销`);
		} else {
			const { merged, added, skipped } = mergeExpenses(existing, staged.rows);
			if (added) store.replaceExpenses(merged);
			toast.success(`已追加 ${added} 条报销${skipped ? `，跳过 ${skipped} 条重复` : ""}`);
		}
		setPreview(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExcelBtn, {
			label: "导入报销",
			onFile
		}),
		error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "basis-full whitespace-pre-line rounded-md border border-warn p-3 text-sm text-warn",
			children: error
		}) : null,
		staged ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "basis-full mt-3 rounded-xl border border-accent bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "报销导入确认"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-muted",
					children: [
						staged.fileName,
						" · ",
						staged.rows.length,
						" 条",
						mode === "add" && staged.skipped ? ` · 跳过 ${staged.skipped} 条已存在明细` : ""
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex items-center gap-1.5 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: "exp-mode",
							checked: mode === "add",
							onChange: () => setMode("add")
						}), " 增加"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex items-center gap-1.5 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: "exp-mode",
							checked: mode === "replace",
							onChange: () => setMode("replace")
						}), " 替换"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted",
					children: mode === "replace" ? "替换覆盖本台账全部年份的报销。Excel 中只有凭证文件名，无法还原收款批次和影像关联。" : "增加模式优先按编号识别已存在明细，旧文件没有编号时按同年同内容笔数核对。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: apply,
						children: "确认导入"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setPreview(null),
						children: "取消"
					})]
				})
			]
		}) : null
	] });
}
function FullBookImport() {
	const [importError, setImportError] = import_react.useState("");
	const selection = import_react.useRef(0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePick, {
		accept: ".xlsx,.xls",
		label: "选择整本台账 / 备份文件",
		hint: "含班组、人员、各年月考勤、发放、报销、合同+明细、保险+参保人",
		onFile: async (file) => {
			if (!file) return;
			if (blockedImport()) return;
			const context = ledgerContextSnapshot();
			if (context === null) {
				toast.error("台账正在切换或加载，请稍后重试");
				return;
			}
			const request = ++selection.current;
			setImportError("");
			let parsed;
			let cparsed;
			try {
				const wbBuf = await file.arrayBuffer();
				if (request !== selection.current) return;
				if (ledgerContextSnapshot() !== context) {
					toast.error("台账已变更，请重新选择文件");
					return;
				}
				parsed = parseFullAttendanceWorkbook(wbBuf, useApp.getState().year);
				cparsed = parseContractWorkbook(wbBuf);
			} catch (cause) {
				if (request !== selection.current || ledgerContextSnapshot() !== context) return;
				setImportError(cause instanceof Error ? cause.message : "无法读取整本台账，请检查文件格式。");
				return;
			}
			if (!parsed.people.length && !parsed.teams.length && !parsed.attendance.length && !parsed.payments.length && !(parsed.expenses || []).length && !(parsed.policies || []).length && !(parsed.members || []).length && !cparsed.contracts.length) {
				toast.error("没有读到班组、人员、考勤、发放、报销、保险或合同");
				return;
			}
			const store = useApp.getState();
			const payMerge = mergePayments(store.payments, parsed.payments || []);
			const expMerge = mergeExpenses(store.expenses || [], parsed.expenses || []);
			const conMerge = mergeContracts(store.contracts, store.contractEntries, cparsed.contracts, cparsed.entries);
			const legacyDup = duplicateNotice(findDuplicatePayments(store.payments), "发放记录");
			if (!confirm(`导入「${file.name}」？\n\n班组 ${parsed.teams.length} 个 · 人员 ${parsed.people.length} 人 · 考勤 ${parsed.attendance.length} 条 · 发放 ${parsed.payments.length} 条（跳过 ${payMerge.skipped} 条重复）· 报销 ${(parsed.expenses || []).length} 条（跳过 ${expMerge.skipped} 条重复）· 保单 ${(parsed.policies || []).length} 份 · 保险人员 ${(parsed.members || []).length} 人 · 合同 ${cparsed.contracts.length} 份（含 ${cparsed.entries.length} 条明细，跳过 ${conMerge.skipped} 份重复）。\n\n同名班组、同名人员、同保单号保单以及已存在的发放、报销和合同会被跳过。同一人同一月的考勤用文件里的行覆盖，其余数据追加保留。` + (parsed.expenses.length ? "\n报销优先按编号匹配，旧无编号记录按同年同内容的已有笔数核对。Excel 不包含收款批次和影像关联。" : "") + (legacyDup ? `\n\n${legacyDup}` : ""))) return;
			if (blockedImport()) return;
			if (ledgerContextSnapshot() !== context) {
				toast.error("台账已切换或重新加载，请重新选择文件");
				return;
			}
			if (useApp.getState() !== store) {
				toast.error("台账有新改动，请重新选择文件核对合并范围");
				return;
			}
			const teamsAdded = store.importTeams(parsed.teams);
			const byName = Object.fromEntries(store.people.map((p) => [p.name, p]));
			const merged = store.people.slice();
			let added = 0;
			for (const p of parsed.people) if (!byName[p.name]) {
				merged.push({
					...p,
					id: uid()
				});
				added += 1;
			}
			if (added) store.replacePeople(merged);
			if (parsed.payments.length) store.replacePayments(payMerge.merged);
			if (expMerge.added) store.replaceExpenses(expMerge.merged);
			if (cparsed.contracts.length || cparsed.entries.length) store.replaceContracts(conMerge.contracts, conMerge.entries);
			if (parsed.attendance.length) {
				store.addYear(parsed.year || store.year);
				const names = new Set(parsed.attendance.map((a) => a.name + a.year + a.month));
				const keep = store.attendance.filter((a) => !names.has(a.name + a.year + a.month));
				store.replaceAttendance([...keep, ...parsed.attendance.map((a) => ({
					...a,
					id: uid()
				}))]);
				store.setYear(parsed.year || store.year);
			}
			let polAdded = 0;
			let memAdded = 0;
			if ((parsed.policies || []).length || (parsed.members || []).length) {
				const st = useApp.getState();
				const existing = st.insurancePolicies || [];
				const byNo = /* @__PURE__ */ new Map();
				for (const p of existing) if (p.policyNo) byNo.set(p.policyNo, p.id);
				const fileNoOf = /* @__PURE__ */ new Map();
				for (const p of parsed.policies || []) fileNoOf.set(p.id, p.policyNo);
				for (const p of parsed.policies || []) {
					if (!p.policyNo || byNo.has(p.policyNo)) continue;
					st.upsertPolicy(p);
					byNo.set(p.policyNo, p.id);
					polAdded += 1;
				}
				const im = (parsed.members || []).map((m) => {
					const no = fileNoOf.get(m.policyId) || "";
					return {
						...m,
						id: uid(),
						policyId: byNo.get(no) || ""
					};
				}).filter((m) => m.policyId);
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
			toast.success(`整本导入完成：班组新增 ${teamsAdded}，人员新增 ${added}，考勤 ${parsed.attendance.length} 条，发放新增 ${payMerge.added} 条（跳过 ${payMerge.skipped} 条重复），报销新增 ${expMerge.added} 条（跳过 ${expMerge.skipped} 条重复），合同新增 ${conMerge.added} 份（跳过 ${conMerge.skipped} 份重复），保单 ${polAdded} 份，保险人员 ${memAdded} 人`);
		}
	}), importError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		className: "mt-2 whitespace-pre-line rounded-md border border-warn p-3 text-sm text-warn",
		children: importError
	}) : null] });
}
function InsuranceMemberImport({ policyId, onImported }) {
	const store = useApp();
	const [mode, setMode] = import_react.useState("add");
	const [conflicts, setConflicts] = import_react.useState([]);
	const [fresh, setFresh] = import_react.useState([]);
	async function onFile(file) {
		if (!file) return;
		if (blockedImport()) return;
		const policy = store.insurancePolicies.find((p) => p.id === policyId);
		const rows = parseInsuranceMembersSheet(await file.arrayBuffer()).map((m) => ({
			...m,
			startDate: m.startDate || policy?.periodStart || "",
			endDate: m.endDate || policy?.periodEnd || ""
		}));
		if (!rows.length) {
			toast.error("没有读到保险人员。模板列：姓名、队长、备注。");
			return;
		}
		const byName = Object.fromEntries(store.insuranceMembers.filter((m) => m.policyId === policyId).map((m) => [m.name, m]));
		const c = [];
		const f = [];
		for (const row of rows) {
			const ex = byName[row.name];
			if (ex) c.push({
				incoming: row,
				existing: ex,
				action: "skip"
			});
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
			const incomingNames = new Set([...fresh.map((m) => m.name), ...conflicts.filter((c) => c.action === "overwrite").map((c) => c.incoming.name)]);
			here = here.filter((m) => !incomingNames.has(m.name));
		}
		const result = [...others, ...here];
		for (const m of fresh) result.push({
			...m,
			id: uid(),
			policyId
		});
		for (const c of conflicts) if (c.action === "overwrite") {
			for (let i = 0; i < result.length; i++) if (result[i].id === c.existing.id) result[i] = {
				...c.incoming,
				id: c.existing.id,
				policyId
			};
		}
		store.replaceMembers(result);
		if (onImported) onImported();
		toast.success(mode === "replace" ? "保险人员已替换导入" : "保险人员导入完成");
		setConflicts([]);
		setFresh([]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExcelBtn, {
		label: "导入人员",
		onFile
	}), fresh.length || conflicts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "basis-full mt-3 rounded-xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "保险人员导入确认"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					"新增 ",
					fresh.length,
					" 人，重复 ",
					conflicts.length,
					" 人。",
					mode === "replace" ? "替换模式：会清空本保单重复人员后重新导入。" : "增加模式：在本保单现有人员基础上追加。"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "ins-member-mode",
						checked: mode === "add",
						onChange: () => setMode("add")
					}), " 增加"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex items-center gap-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "ins-member-mode",
						checked: mode === "replace",
						onChange: () => setMode("replace")
					}), " 替换"]
				})]
			}),
			conflicts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setConflicts((cs) => cs.map((c) => ({
						...c,
						action: "skip"
					}))),
					children: "全部跳过"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setConflicts((cs) => cs.map((c) => ({
						...c,
						action: "overwrite"
					}))),
					children: "全部覆盖"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2 text-sm",
				children: conflicts.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						c.incoming.name,
						" · 现有 ",
						c.existing.leader || "无队长",
						" → 导入 ",
						c.incoming.leader || "无队长"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "field-select h-9",
						value: c.action,
						onChange: (e) => setConflicts((cs) => {
							const n = cs.slice();
							n[i] = {
								...n[i],
								action: e.target.value
							};
							return n;
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "skip",
							children: "跳过"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "overwrite",
							children: "覆盖"
						})]
					})]
				}, c.existing.id))
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-4",
				onClick: apply,
				children: "确认导入"
			})
		]
	}) : null] });
}
export { InsuranceMemberImport as a, TplLink as c, FullBookImport as i, ContractImport as n, PaymentImport as o, ExpenseImport as r, PeopleImport as s, AttendanceImport as t };
