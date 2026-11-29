import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { a as money, s as uid } from "./utils-Iyq735Fd.js";
import { m as isValidYear, s as round2 } from "./wage-DLV8gqjI.js";
import { A as nameKey } from "./teams-B0mCT0Ko.js";
import { D as inspectPaymentSheet, F as parseAttendanceSheet, J as duplicateNotice, S as parseExpenseSheet, Z as findDuplicatePayments, ft as paymentKey, gt as replaceAttendanceRows, i as contractKey, it as mergePayments, l as parseInsuranceMembersSheet, mt as planAttendanceImport, n as parseFullAttendanceWorkbook, o as mergeContracts, rt as mergeExpenses, s as parseContractWorkbook, u as planInsuranceRestore, z as parsePeopleSheet } from "./excel-CDFq1QQb.js";
import { v as toast } from "./audit-diff-99U35XcF.js";
import { n as useApp } from "./store-DJQ7pc4Y.js";
import { _ as subscribeLedgerContext, c as ledgerContextSnapshot } from "./nas-sync-CjGuU_b9.js";
import { n as FilePick } from "./file-pick-Crvq8FdJ.js";
import { t as Button } from "./button-BGULTlBn.js";
import { t as Input } from "./input-DiXUaHn_.js";
import { o as blockedImport } from "./can-Dm5yXuXz.js";
import { t as useBookResourceHref } from "./use-book-resource-href-CUE3vrdn.js";
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime(), 1);
function NamedImportPreview({ title, file, plan, describe, onApply, onCancel }) {
	const [selected, setSelected] = import_react.useState(/* @__PURE__ */ new Set());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-3 min-w-0 basis-full rounded-xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 break-all text-sm text-muted",
				children: [
					file,
					" · 新增 ",
					plan.fresh.length,
					" 人，覆盖 ",
					selected.size,
					" 人"
				]
			}),
			plan.matches.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "my-2 text-sm",
					children: "勾选要用文件内容覆盖的人员。其余人员保留原记录。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => setSelected(new Set(plan.matches.map((m) => m.existing.id))),
						children: "全部覆盖"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => setSelected(/* @__PURE__ */ new Set()),
						children: "全部跳过"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1",
					children: plan.matches.map(({ existing, incoming }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-baseline gap-2 rounded-md border border-line px-3 py-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: selected.has(existing.id),
							onChange: (e) => {
								const next = new Set(selected);
								if (e.target.checked) next.add(existing.id);
								else next.delete(existing.id);
								setSelected(next);
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "break-all",
							children: [
								incoming.name,
								" · ",
								describe(existing),
								" → ",
								describe(incoming)
							]
						})]
					}) }, existing.id))
				})
			] }),
			plan.ambiguous.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "alert",
				className: "mt-2 break-all text-sm text-warn",
				children: ["以下姓名在文件或现有档案中有多条记录，已跳过，请单独核对：", plan.ambiguous.join("、")]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: !plan.fresh.length && !selected.size,
					onClick: () => onApply(selected),
					children: "确认导入"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onCancel,
					children: "取消"
				})]
			})
		]
	});
}
function useImportPreview() {
	const context = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerContextSnapshot, () => null);
	const [entry, setEntry] = import_react.useState(null);
	const selection = import_react.useRef(0);
	import_react.useEffect(() => () => {
		selection.current++;
	}, []);
	function cancel() {
		selection.current++;
		setEntry(null);
	}
	async function read(file, parse) {
		cancel();
		const request = selection.current;
		const origin = ledgerContextSnapshot();
		if (origin === null) {
			toast.error("台账正在加载，请稍后再导入");
			return;
		}
		const current = () => selection.current === request && origin === ledgerContextSnapshot();
		try {
			const bytes = await file.arrayBuffer();
			if (current()) setEntry({
				value: parse(bytes),
				context: origin,
				request
			});
		} catch (error) {
			if (current()) toast.error(error instanceof Error ? error.message : "无法读取文件，请检查 Excel 格式。");
		}
	}
	function isCurrent() {
		return !!entry && entry.request === selection.current && entry.context === ledgerContextSnapshot();
	}
	function update(value) {
		if (entry && isCurrent()) setEntry({
			...entry,
			value
		});
	}
	return {
		preview: entry?.context === context ? entry.value : null,
		key: entry?.request,
		read,
		update,
		isCurrent,
		cancel
	};
}
function planNamedImport(existing, incoming) {
	const byName = /* @__PURE__ */ new Map();
	const ambiguous = /* @__PURE__ */ new Set();
	const fileNames = /* @__PURE__ */ new Set();
	for (const row of existing) {
		const name = nameKey(row.name);
		if (byName.has(name)) ambiguous.add(name);
		byName.set(name, row);
	}
	for (const row of incoming) {
		const name = nameKey(row.name);
		if (fileNames.has(name)) ambiguous.add(name);
		fileNames.add(name);
	}
	const plan = {
		fresh: [],
		matches: [],
		ambiguous: [...fileNames].filter((name) => ambiguous.has(name))
	};
	for (const row of incoming) {
		const name = nameKey(row.name);
		if (ambiguous.has(name)) continue;
		const previous = byName.get(name);
		if (previous) plan.matches.push({
			existing: previous,
			incoming: row
		});
		else plan.fresh.push(row);
	}
	return plan;
}
function applyNamedImport(all, plan, selected) {
	const changes = new Map(plan.matches.filter((m) => selected.has(m.existing.id)).map((m) => [m.existing.id, m.incoming]));
	if (!changes.size && !plan.fresh.length) return all;
	return [...all.map((row) => {
		const incoming = changes.get(row.id);
		return incoming ? {
			...row,
			...incoming,
			id: row.id
		} : row;
	}), ...plan.fresh];
}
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
		href: useBookResourceHref(href),
		download: filename,
		children: label
	});
}
function PeopleImport() {
	const picker = useImportPreview();
	const { preview } = picker;
	function onFile(file) {
		if (blockedImport()) return;
		return picker.read(file, (bytes) => {
			const base = useApp.getState().people;
			const rows = parsePeopleSheet(bytes, base);
			if (!rows.length) throw new Error("没有读到人员，请检查姓名列。");
			return {
				file: file.name,
				base,
				plan: planNamedImport(base, rows)
			};
		});
	}
	function apply(selected) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExcelBtn, {
		label: "导入人员",
		onFile
	}), preview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NamedImportPreview, {
		title: "人员导入确认",
		file: preview.file,
		plan: preview.plan,
		describe: (row) => row.team || "未分班组",
		onApply: apply,
		onCancel: picker.cancel
	}, picker.key)] });
}
function AttendanceImport() {
	const [mode, setMode] = import_react.useState("add");
	const picker = useImportPreview();
	const { preview } = picker;
	function onFile(file) {
		if (blockedImport()) return;
		setMode("add");
		return picker.read(file, (bytes) => {
			const store = useApp.getState();
			const rows = parseAttendanceSheet(bytes, store.year);
			if (!rows.length) throw new Error("没有读到考勤行，请检查姓名、出勤天数和加班小时列。");
			const months = [...new Set(rows.map((row) => row.month).filter(Boolean))];
			const years = [...new Set(rows.map((row) => row.year))];
			const today = /* @__PURE__ */ new Date();
			const targetYear = years.length === 1 ? years[0] : store.year;
			const fallbackMonth = targetYear === today.getFullYear() ? today.getMonth() + 1 : 1;
			return {
				fileName: file.name,
				rows,
				base: store.attendance,
				targetYear,
				targetMonth: months.length === 1 ? months[0] : fallbackMonth,
				keepMonths: months.length > 1,
				keepYears: years.length > 1
			};
		});
	}
	const plan = import_react.useMemo(() => preview ? planAttendanceImport(preview.rows, preview.base, preview.targetYear, preview.targetMonth, preview.keepMonths, preview.keepYears) : [], [preview]);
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
			...row,
			year,
			month,
			team: row.team || teamByName.get(nameKey(row.name)) || ""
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
					conflicts.length > 0 ? ` · 冲突 ${conflicts.length} 条` : ""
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
						children: preview.keepYears ? "跨年文件，保留各行的年份" : "导入到哪一年"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "mt-1",
						type: "number",
						disabled: preview.keepYears,
						value: preview.targetYear,
						onChange: (e) => picker.update({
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
						onChange: (e) => picker.update({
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
					onChange: (e) => picker.update({
						...preview,
						keepMonths: e.target.checked
					})
				}), "表里有多个月份时，按原月份分别写入"]
			}),
			conflicts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
					children: conflicts.map((p) => `${p.row.name}（${p.year}-${p.month}）`).join("、")
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: apply,
					children: "确认导入"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: picker.cancel,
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
	const [mode, setMode] = import_react.useState("add");
	const picker = useImportPreview();
	const { preview } = picker;
	function onFile(file) {
		if (blockedImport()) return;
		setMode("add");
		return picker.read(file, (bytes) => {
			const store = useApp.getState();
			const parsed = parseContractWorkbook(bytes);
			if (!parsed.contracts.length) throw new Error("没有读到合同，请检查项目名称列。");
			const byKey = new Map(store.contracts.map((c) => [contractKey(c), c]));
			const conflicts = parsed.contracts.flatMap((incoming) => {
				const existing = byKey.get(contractKey(incoming));
				return existing ? [{
					existing,
					incoming
				}] : [];
			});
			return {
				...parsed,
				base: store.contracts,
				baseEntries: store.contractEntries,
				conflicts,
				fileName: file.name
			};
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
			keep = keep.filter((c) => !skipIds.has(c.id));
			keepE = keepE.filter((e) => !skipIds.has(e.contractId));
		}
		const merged = mergeContracts(keep, keepE, contracts, entries);
		if (merged.added) store.replaceContracts(merged.contracts, merged.entries);
		toast.success(mode === "replace" ? `导入合同 ${merged.added} 个，替换冲突 ${conflicts.length} 个` : `导入合同 ${merged.added} 个，跳过重复 ${merged.skipped} 个`);
		picker.cancel();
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
					onClick: picker.cancel,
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
			const haveNames = new Set(store.people.map((p) => nameKey(p.name)));
			const merged = store.people.slice();
			let added = 0;
			for (const p of parsed.people) if (!haveNames.has(nameKey(p.name))) {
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
				for (const year of new Set(parsed.attendance.map((row) => row.year))) store.addYear(year);
				store.replaceAttendance(replaceAttendanceRows(store.attendance, parsed.attendance));
				store.setYear(parsed.year || store.year);
			}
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
			toast.success(`整本导入完成：班组新增 ${teamsAdded}，人员新增 ${added}，考勤 ${parsed.attendance.length} 条，发放新增 ${payMerge.added} 条（跳过 ${payMerge.skipped} 条重复），报销新增 ${expMerge.added} 条（跳过 ${expMerge.skipped} 条重复），合同新增 ${conMerge.added} 份（跳过 ${conMerge.skipped} 份重复），保单 ${polAdded} 份，保险人员 ${memAdded} 人`);
		}
	}), importError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		className: "mt-2 whitespace-pre-line rounded-md border border-warn p-3 text-sm text-warn",
		children: importError
	}) : null] });
}
function InsuranceMemberImport({ policyId, beforeApply, onImported }) {
	const picker = useImportPreview();
	const { preview } = picker;
	function onFile(file) {
		if (blockedImport()) return;
		return picker.read(file, (bytes) => {
			const store = useApp.getState();
			const base = store.insuranceMembers;
			const policy = store.insurancePolicies.find((p) => p.id === policyId);
			if (!policy) throw new Error("保单已改变，请重新选择保单");
			const members = base.filter((m) => m.policyId === policyId);
			const rows = parseInsuranceMembersSheet(bytes, members, policy).map((m) => ({
				...m,
				policyId
			}));
			if (!rows.length) throw new Error("没有读到保险人员，请检查姓名列。");
			return {
				file: file.name,
				base,
				policy,
				plan: planNamedImport(members, rows)
			};
		});
	}
	function apply(selected) {
		if (!preview || blockedImport()) return;
		const store = useApp.getState();
		if (!picker.isCurrent() || store.insuranceMembers !== preview.base || store.insurancePolicies.find((p) => p.id === policyId) !== preview.policy) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExcelBtn, {
		label: "导入人员",
		onFile
	}), preview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NamedImportPreview, {
		title: "保险人员导入确认",
		file: preview.file,
		plan: preview.plan,
		describe: (row) => row.leader || "无队长",
		onApply: apply,
		onCancel: picker.cancel
	}, picker.key)] });
}
export { InsuranceMemberImport as a, TplLink as c, FullBookImport as i, ContractImport as n, PaymentImport as o, ExpenseImport as r, PeopleImport as s, AttendanceImport as t };
