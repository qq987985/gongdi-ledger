import { t as useUnsavedChanges } from "./unsaved-guard-Ds_PQ_t2.js";
import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { a as sumQuantity, t as numOr } from "./num-Dlq2IpKh.js";
import { u as permLabel } from "./perms-W-YPSXy6.js";
import { a as money, n as confirmBatchDelete, o as toggleSel, s as uid } from "./utils-ByBPGW40.js";
import { _ as nextYear, a as monthPay, c as wageLabel, g as monthStatus, h as localToday, o as parseOtRule, p as derivedYears, r as getWageAt, s as round2 } from "./wage-Bs1wF8aN.js";
import { P as nameKey } from "./teams-BN6TcUbE.js";
import "./excel-1w7KPAH0.js";
import { S as inBucket, b as bucketRaw, x as groupBuckets, y as ALL_BUCKETS } from "./payments-stats-D3CVaUZy.js";
import { i as summarizeYear, n as fallbackPayYear, r as indexPeopleByName, t as AMBIGUOUS_NAME_REMARK } from "./attendance-summary-CaIYbkaL.js";
import { T as captureBookRequest, v as toast } from "./audit-diff-Be8toFei.js";
import { n as useApp } from "./store-ChHHNVSJ.js";
import { d as ledgerDraftIdentitySnapshot, f as ledgerIdentitySnapshot, k as confirmLeaveUnsaved, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
import { t as createLucideIcon } from "./createLucideIcon-BKHD-DYP.js";
import { a as prepareNamedFile, d as setDoc, n as DocActions, r as attendanceBase } from "./doc-actions-WzMna4wM.js";
import { n as FilePick } from "./file-pick-D1-DWYrK.js";
import { t as Plus } from "./plus-C17B5cDo.js";
import { t as Trash } from "./trash-BFn0RupE.js";
import { t as Button } from "./button-CLvf1Swa.js";
import { t as Input } from "./input-BeXhE7i4.js";
import { a as useCanSave, n as Need, r as ReadonlyNotice, s as blockedWrite, t as Can } from "./can-mkD7IjQl.js";
import { n as WideTable } from "./wide-table-ChGvt-FX.js";
import { n as MONTH_TEAM_COLS } from "./print-cols-D1j2y7cn.js";
import { n as AttendanceMonthsYearSheet, r as PayrollYearSheet, t as AttendanceMonthSheet } from "./ledger-print-sheets-CReY-urH.js";
import "./use-book-resource-href-BBO5swbq.js";
import { c as TplLink, t as AttendanceImport } from "./excel-import-BTOhy2P-.js";
var ArrowLeft = createLucideIcon("arrow-left", [["path", {
	d: "m12 19-7-7 7-7",
	key: "1l729n"
}], ["path", {
	d: "M19 12H5",
	key: "x3x0zl"
}]]);
var UserPlus = createLucideIcon("user-plus", [
	["path", {
		d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
		key: "1yyitq"
	}],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4",
		key: "nufk8"
	}],
	["line", {
		x1: "19",
		x2: "19",
		y1: "8",
		y2: "14",
		key: "1bvyxn"
	}],
	["line", {
		x1: "22",
		x2: "16",
		y1: "11",
		y2: "11",
		key: "1shjgl"
	}]
]);
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function AttendanceTeamSheet({ year, month, tables, dirty }) {
	if (!tables.length) return null;
	const cell = "border border-black px-2 py-1";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "print-only attendance-team-sheet text-black",
		children: tables.map((table) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "print-doc mb-4 last:mb-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full table-fixed border-collapse text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("colgroup", { children: MONTH_TEAM_COLS.map((width, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { style: { width: `${width}%` } }, i)) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("thead", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
						colSpan: 4,
						className: `${cell} py-2`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-lg font-semibold",
								children: [
									year,
									"年",
									month,
									"月班组考勤"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 font-normal",
								children: [
									"班组：",
									table.label,
									" · 本表 ",
									table.totals.people,
									" 人 · 打印 ",
									localToday()
								]
							}),
							dirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm font-normal",
								children: "含未保存的修改"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [
						"序号",
						"姓名",
						"出勤天数（天）",
						"加班小时（小时）"
					].map((title) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: `${cell} font-medium`,
						children: title
					}, title)) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: table.rows.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: cell,
							children: i + 1
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${cell} break-words`,
							children: row.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${cell} tabular-nums`,
							children: row.days
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${cell} tabular-nums`,
							children: row.otHours
						})
					] }, `${row.name}-${i}`)) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tfoot", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "font-semibold",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								colSpan: 2,
								className: cell,
								children: [
									"班组合计 ",
									table.totals.people,
									" 人"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: `${cell} tabular-nums`,
								children: table.totals.days
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: `${cell} tabular-nums`,
								children: table.totals.otHours
							})
						]
					}) })
				]
			})
		}, table.team))
	});
}
function negativeDayRows(rows) {
	return (rows || []).filter((r) => Number(r?.days) < 0).map((r) => ({
		name: String(r.name ?? "").trim(),
		days: Number(r.days)
	}));
}
function negativeDaysNotice(rows) {
	const bad = negativeDayRows(rows);
	if (!bad.length) return "";
	const who = bad.slice(0, 5).map((r) => `${r.name || "（未填姓名）"} ${r.days}`).join("、");
	const more = bad.length > 5 ? ` 等 ${bad.length} 人` : "";
	return `有 ${bad.length} 人的出勤天数是负数（${who}${more}）：负数会算成负工资，而且这条记录不算「有内容」——年度汇总里这个人会整年漏掉。请改成 0 或正数。`;
}
function canSaveMonthDays(rows) {
	return negativeDayRows(rows).length === 0;
}
function monthTotals(rows) {
	const sum = (pick) => round2(rows.reduce((s, r) => s + (pick(r) || 0), 0));
	return {
		people: rows.length,
		days: sumQuantity(rows.map((r) => numOr(r.days, 0))),
		ot: sum((r) => r.ot),
		meal: sum((r) => r.meal),
		allowance: sum((r) => r.allowance),
		deduction: sum((r) => r.deduction),
		pay: sum((r) => r.pay)
	};
}
function monthTeamTables(rows, selectedTeam = ALL_BUCKETS) {
	return groupBuckets(rows.map((row) => row.team), "未分班组").filter((bucket) => selectedTeam === "__all__" || bucket.value === selectedTeam).map((bucket) => {
		const members = rows.filter((row) => inBucket(row.team, bucket.value));
		return {
			team: bucketRaw(bucket.value),
			label: bucket.label,
			rows: members.map(({ name, team, days, otHours }) => ({
				name,
				team,
				days,
				otHours
			})),
			totals: {
				people: members.length,
				days: sumQuantity(members.map((row) => numOr(row.days, 0))),
				otHours: sumQuantity(members.map((row) => numOr(row.otHours, 0)))
			}
		};
	});
}
function monthPrintTables(rows, months = 12) {
	const out = [];
	for (let month = 1; month <= months; month += 1) {
		const list = [];
		for (const r of rows) {
			const cell = r.months[month - 1];
			if (!cell) continue;
			if (!cell.days && !cell.otHours && !cell.pay && !cell.ambiguousRecord) continue;
			list.push({
				...r.ambiguous ? { ambiguous: true } : {},
				name: r.person.name,
				team: r.person.team || "",
				days: cell.days,
				otHours: cell.otHours,
				pay: cell.pay
			});
		}
		if (list.length) out.push({
			month,
			rows: list
		});
	}
	return out;
}
var UNSAVED_MSG = "本月考勤有未保存的修改，离开就会丢失";
function AttendancePage() {
	const store = useApp();
	const identity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
	const draftIdentity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerDraftIdentitySnapshot, () => 0);
	const { year, people, attendance, saveAttendanceMonth, addYear } = store;
	const [month, setMonth] = import_react.useState(null);
	const existing = import_react.useMemo(() => attendance.filter((a) => a.year === year && a.month === month), [
		attendance,
		year,
		month
	]);
	const upcoming = nextYear(derivedYears(store));
	const canEditMonth = useCanSave("attendance.edit");
	const [monthDirty, setMonthDirty] = import_react.useState(false);
	const [monthSheet, setMonthSheet] = import_react.useState({
		rows: [],
		totals: monthTotals([]),
		dirty: false,
		year: 0,
		month: 0,
		identity: ""
	});
	const [monthPrint, setMonthPrint] = import_react.useState("full");
	const [printTeam, setPrintTeam] = import_react.useState(ALL_BUCKETS);
	const [printRequest, setPrintRequest] = import_react.useState(0);
	const printedRequest = import_react.useRef(0);
	const monthReady = identity !== null && monthSheet.identity === identity && monthSheet.year === year && monthSheet.month === month;
	const teamOptions = groupBuckets(monthReady ? monthSheet.rows.map((row) => row.team) : [], "未分班组");
	if (monthReady && printTeam !== "__all__" && !teamOptions.some((team) => team.value === printTeam)) setPrintTeam(ALL_BUCKETS);
	const teamTables = import_react.useMemo(() => monthReady ? monthTeamTables(monthSheet.rows, printTeam) : [], [
		monthReady,
		monthSheet.rows,
		printTeam
	]);
	import_react.useEffect(() => {
		setPrintTeam(ALL_BUCKETS);
		setMonthPrint("full");
	}, [
		year,
		month,
		draftIdentity
	]);
	import_react.useEffect(() => {
		if (!printRequest || printRequest === printedRequest.current) return;
		printedRequest.current = printRequest;
		if (monthReady && (monthPrint === "full" ? monthSheet.rows.length : teamTables.length)) window.print();
	}, [
		printRequest,
		monthReady,
		monthPrint,
		monthSheet.rows.length,
		teamTables.length
	]);
	const printMonth = (kind) => {
		setMonthPrint(kind);
		setPrintRequest((n) => n + 1);
	};
	useUnsavedChanges(monthDirty, UNSAVED_MSG, canEditMonth);
	const leaveMonth = (action) => {
		if (!confirmLeaveUnsaved()) return;
		setMonthDirty(false);
		action();
	};
	if (month == null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YearOverview, {
		onOpen: setMonth,
		onAddYear: () => {
			const created = addYear(upcoming);
			toast.success(`${created} 年已展开，12 个月空表已铺好`);
		},
		upcoming
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Need, {
		perm: "attendance.view",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-print space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadonlyNotice, { perm: "attendance.edit" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex flex-wrap items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "mb-2 inline-flex items-center gap-1 text-xs text-muted hover:text-ink",
								onClick: () => leaveMonth(() => setMonth(null)),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-3.5" }),
									" 返回 ",
									year,
									" 年总览"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "font-display text-2xl font-semibold",
								children: [
									year,
									"年",
									month,
									"月考勤"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "只填本月实际出勤的人。下面可上传几份考勤表照片或 PDF，以后在「影像资料」里查、下、复制、替换、删除。"
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								type: "button",
								disabled: !monthReady || !monthSheet.rows.length,
								onClick: () => printMonth("full"),
								children: "打印月表"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "考勤月份",
								className: "field-select w-auto",
								value: month,
								onChange: (e) => leaveMonth(() => setMonth(Number(e.target.value))),
								children: Array.from({ length: 12 }, (_, i) => i + 1).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: m,
									children: [m, "月"]
								}, m))
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-label": "按班组打印考勤",
						className: "flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "min-w-44 flex-1 text-sm",
								children: ["打印班组", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "打印班组",
									className: "field-select mt-1 w-full",
									value: printTeam,
									onChange: (e) => setPrintTeam(e.target.value),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: ALL_BUCKETS,
										children: "全部班组（分别列印）"
									}), teamOptions.map((team) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: team.value,
										children: team.label
									}, team.value))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								type: "button",
								disabled: !monthReady || !teamTables.length,
								onClick: () => printMonth("team"),
								children: "按班组打印考勤"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "basis-full text-xs text-muted",
								children: ["只打印本月姓名、出勤天数、加班小时及班组合计，不含工资金额。", monthSheet.dirty ? "使用当前月表，含未保存的修改。" : ""]
							}),
							monthReady && !teamTables.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "basis-full text-sm text-muted",
								children: "所选班组本月没有考勤记录。"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthFiles, {
						year,
						month,
						identity
					}, `files-${draftIdentity}-${year}-${month}`),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthTable, {
						year,
						month,
						identity,
						people,
						existing,
						onDirtyChange: (d) => {
							setMonthDirty(Boolean(d) && canEditMonth);
						},
						onData: (data) => setMonthSheet({
							...data,
							year,
							month,
							identity: identity || ""
						}),
						onSave: (rows) => {
							if (!identity || identity !== ledgerIdentitySnapshot() || blockedWrite("attendance.edit", permLabel("attendance.edit"))) return false;
							saveAttendanceMonth(year, month, rows);
							return true;
						}
					}, `${year}-${month}-${draftIdentity}`)
				]
			}), monthPrint === "full" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttendanceMonthSheet, {
				year,
				month,
				rows: monthReady ? monthSheet.rows : [],
				totals: monthSheet.totals,
				dirty: monthSheet.dirty
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttendanceTeamSheet, {
				year,
				month,
				tables: teamTables,
				dirty: monthSheet.dirty
			})]
		})
	});
}
function YearOverview({ onOpen, onAddYear, upcoming }) {
	const store = useApp();
	const { year, people, attendance, attendanceDocs = [], payments } = store;
	const fallbackYear = fallbackPayYear(store);
	const { rows, filledMonths, offRowsPaid, paid, proxyAmt, proxyCount, pendingAmt, should, unpaid: unpaidTotal, ambiguousCount } = import_react.useMemo(() => summarizeYear({
		people,
		attendance,
		payments,
		year,
		fallbackYear
	}), [
		people,
		attendance,
		payments,
		year,
		fallbackYear
	]);
	const personRows = rows.map((r) => ({
		p: r.person,
		...r
	}));
	const workRows = personRows.filter((r) => !r.noAttendance);
	const [sumTab, setSumTab] = import_react.useState("pay");
	const [printMode, setPrintMode] = import_react.useState("pay");
	const monthTables = import_react.useMemo(() => monthPrintTables(rows), [rows]);
	function runPrint(mode) {
		if (mode === "pay") setSumTab("pay");
		setPrintMode(mode);
		setTimeout(() => window.print(), 0);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-print space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex flex-wrap items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "font-display text-2xl font-semibold",
							children: [year, "年考勤"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 max-w-xl text-sm text-muted",
							children: "和 Excel 一样，一年 12 个月。点某个月填写天数、加班、补助和扣款。加班规则在「人员」里设好，这里自动带入。"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TplLink, {
									href: `/api/file/attendance-template?year=${year}`,
									filename: `${year}年考勤导入模板.xlsx`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Can, {
									perm: "import.use",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttendanceImport, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									type: "button",
									disabled: !personRows.length,
									onClick: () => runPrint("pay"),
									children: "打印年度工资汇总"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									type: "button",
									disabled: !monthTables.length,
									onClick: () => runPrint("months"),
									children: "打印全年月表"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Can, {
									perm: "settings.year",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "outline",
										type: "button",
										onClick: onAddYear,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }),
											" 新增 ",
											upcoming,
											" 年"
										]
									})
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							"已录入 ",
							filledMonths,
							" / 12 个月 · 在册 ",
							people.length,
							" 人"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [
							"本年应发 ¥",
							money(should),
							" · 已发 ¥",
							money(paid),
							"（含代发",
							proxyAmt ? ` ¥${money(proxyAmt)}` : "",
							"）",
							pendingAmt ? ` · 待发放 ¥${money(pendingAmt)}` : "",
							" · 未发 ¥",
							money(unpaidTotal),
							"。已发按实际收款人计入（代发不减）； 无日期的待发放记录按当前年份（",
							year,
							"）显示，不计入已发。"
						]
					}),
					ambiguousCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-warn",
						children: [ambiguousCount, " 组同名待核对。已发按姓名合计，全年应发和未发合计只含归属明确的记录。"]
					}),
					offRowsPaid.count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-warn",
						children: [
							"另有 ",
							offRowsPaid.count,
							" 笔 ¥",
							money(offRowsPaid.amount),
							" 发给本年没有考勤记录的人（不列入下表；总览「已发放」含这部分，别对着差额找错账）。"
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4",
						children: Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
							const st = monthStatus(attendance, year, m);
							const filled = st.filled > 0;
							const files = attendanceDocs.filter((d) => d.year === year && d.month === m).length;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onOpen(m),
								className: "rounded-xl border border-line bg-surface p-4 text-left shadow-panel transition-colors duration-150 hover:border-accent",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-baseline justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-display text-lg font-semibold",
										children: [m, "月"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs ${filled ? "text-ok" : "text-subtle"}`,
										children: filled ? "已录入" : "空表"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 text-xs text-muted",
									children: filled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										st.filled,
										" 人 · 出勤 ",
										st.days,
										" 天",
										files ? ` · ${files} 份影像` : ""
									] }) : files ? `${files} 份影像，点此补录出勤` : "点此填写实际出勤"
								})]
							}, m);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line bg-surface",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-end justify-between gap-3 border-b border-line px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-sm font-semibold",
								children: [
									year,
									"年度",
									sumTab === "pay" ? "工资汇总" : "工天加班汇总"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-xs text-muted",
								children: sumTab === "pay" ? "按本年考勤计算工资。只有已发记录的人员也会列入，已发含代发。加班规则没填时加班费按 0。" : "每月工天和加班小时。只显示本年有出勤的人。"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex rounded-full border border-line p-0.5 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `h-8 rounded-full px-3 ${sumTab === "pay" ? "bg-accent text-accent-fg" : "text-muted"}`,
									onClick: () => setSumTab("pay"),
									children: "工资"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `h-8 rounded-full px-3 ${sumTab === "work" ? "bg-accent text-accent-fg" : "text-muted"}`,
									onClick: () => setSumTab("work"),
									children: "工天加班"
								})]
							})]
						}), sumTab === "pay" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WideTable, {
							id: "attendance-year",
							className: "rounded-none border-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "wide-table text-sm",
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
										Array.from({ length: 12 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
											className: "p-3",
											children: [i + 1, "月"]
										}, i)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "全年"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "已发"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "未发"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "备注"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [personRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 17,
									className: "py-8 text-center text-sm text-muted",
									children: "这一年还没有人出勤。点上面某个月，把实际上班的人加进去。"
								}) }) : null, personRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t border-line",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 font-medium",
											children: r.p.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-muted",
											children: r.p.team
										}),
										r.months.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-right tabular-nums text-muted",
											children: m.pay ? money(m.pay) : "—"
										}, i)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-right font-medium tabular-nums",
											children: r.ambiguous ? "—" : money(r.yearPayAmt)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-right tabular-nums",
											children: money(r.paid)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-right tabular-nums",
											children: r.ambiguous ? "—" : money(r.unpaid)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-xs text-warn",
											children: r.remark
										})
									]
								}, r.p.id))] })]
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WideTable, {
							id: "attendance-year-work",
							className: "rounded-none border-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "wide-table text-sm",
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
										Array.from({ length: 12 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
											className: "p-3",
											children: [i + 1, "月"]
										}, i)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "全年工天"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "p-3",
											children: "全年加班"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [workRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 16,
									className: "py-8 text-center text-sm text-muted",
									children: "这一年还没有人出勤。点上面某个月，把实际上班的人加进去。"
								}) }) : null, workRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t border-line",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "p-3 font-medium",
											children: [r.p.name, r.ambiguous && `（${r.remark}）`]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-muted",
											children: r.p.team
										}),
										r.months.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-right tabular-nums",
											children: m.days || m.otHours ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: m.days || "—" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] text-muted",
												children: m.otHours ? `${m.otHours}时` : "—"
											})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted",
												children: "—"
											})
										}, i)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-right font-medium tabular-nums",
											children: r.yearDays || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3 text-right tabular-nums",
											children: r.yearOt ? `${r.yearOt}时` : "—"
										})
									]
								}, r.p.id))] })]
							})
						})]
					})
				]
			}),
			printMode === "pay" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayrollYearSheet, {
				year,
				rows,
				peopleCount: people.length,
				ambiguousCount,
				filledMonths,
				should,
				paid,
				proxyAmt,
				proxyCount,
				pendingAmt,
				unpaidTotal,
				offRows: offRowsPaid
			}) : null,
			printMode === "months" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttendanceMonthsYearSheet, {
				year,
				tables: monthTables,
				peopleCount: people.length,
				filledMonths
			}) : null
		]
	});
}
function MonthTable({ year, month, identity, people, existing, onDirtyChange, onData, onSave }) {
	const canEditMonth = useCanSave("attendance.edit");
	const sourceRows = import_react.useMemo(() => existing.filter((a) => a.name.trim()).map((a) => ({
		id: a.id || "",
		name: a.name,
		team: a.team || "",
		days: a.days ?? 0,
		otHours: a.otHours ?? 0,
		allowance: a.allowance ?? 0,
		deduction: a.deduction ?? 0,
		remark: a.remark ?? ""
	})), [existing]);
	const sourceSnapshot = import_react.useMemo(() => JSON.stringify(sourceRows), [sourceRows]);
	const initialRows = import_react.useMemo(() => {
		const ids = /* @__PURE__ */ new Set();
		return sourceRows.map((row) => {
			const id = row.id && !ids.has(row.id) ? row.id : uid();
			ids.add(id);
			return id === row.id ? row : {
				...row,
				id
			};
		});
	}, [sourceRows]);
	const [draft, setDraft] = import_react.useState(null);
	const rows = draft?.rows ?? initialRows;
	const dirty = draft !== null;
	const conflicted = dirty && draft.base !== sourceSnapshot;
	function changeRows(next) {
		setDraft(JSON.stringify(next) === JSON.stringify(initialRows) ? null : {
			base: draft?.base ?? sourceSnapshot,
			rows: next
		});
	}
	import_react.useEffect(() => {
		onDirtyChange?.(dirty);
	}, [dirty, onDirtyChange]);
	const [pick, setPick] = import_react.useState("");
	const [selected, setSelected] = import_react.useState([]);
	const pmap = indexPeopleByName(people);
	const used = new Set(rows.map((r) => nameKey(r.name)));
	const unused = people.filter((p) => nameKey(p.name) && !used.has(nameKey(p.name)));
	if (pick && !unused.some((p) => p.name === pick)) setPick("");
	const visibleIds = new Set(rows.map((r) => r.id));
	if (selected.some((id) => !visibleIds.has(id))) setSelected(selected.filter((id) => visibleIds.has(id)));
	function addNames(names) {
		const extra = [...new Set(names.map(nameKey))].filter((name) => name && !used.has(name)).map((name) => ({
			id: uid(),
			name,
			team: pmap.get(name)?.team || "",
			days: 0,
			otHours: 0,
			allowance: 0,
			deduction: 0,
			remark: ""
		}));
		if (extra.length) changeRows([...rows, ...extra]);
	}
	function saveRows(next, removed = []) {
		if (conflicted || !identity || identity !== ledgerIdentitySnapshot()) return;
		if (!canSaveMonthDays(next)) {
			toast.error(negativeDaysNotice(next));
			return;
		}
		if (removed.length && !confirmBatchDelete("本月考勤", removed.length, `移除${removed.length === 1 ? `「${removed[0].name}」这一条` : "所勾选的记录"}，并保存本月其余修改。`)) return;
		if (!onSave(next)) return;
		setDraft(null);
		toast.success(removed.length ? `已移出 ${removed.length} 条考勤` : "本月考勤已保存");
	}
	const calcRows = rows.map((r) => {
		const p = pmap.get(nameKey(r.name));
		const wage = getWageAt(p, year, month);
		const ambiguous = p === null;
		const calc = monthPay(ambiguous ? null : r, wage);
		return {
			...r,
			teamLabel: r.team || p?.team || "",
			ambiguous,
			wageLabel: ambiguous ? AMBIGUOUS_NAME_REMARK : wageLabel(wage),
			rule: wage.otRule || "",
			ot: calc.ot,
			meal: calc.meal,
			pay: calc.pay,
			parsed: parseOtRule(wage.otRule || ""),
			known: Boolean(p),
			monthly: wage.payType === "month"
		};
	});
	const totals = monthTotals(calcRows);
	const missingRule = calcRows.filter((r) => r.known && !r.rule).length;
	const unknown = calcRows.filter((r) => !r.known && !r.ambiguous).length;
	const sheetRows = calcRows.map((r) => ({
		name: r.name,
		team: r.teamLabel,
		days: r.days,
		otHours: r.otHours,
		allowance: r.allowance,
		deduction: r.deduction,
		remark: r.remark,
		wageLabel: r.wageLabel,
		ambiguous: r.ambiguous,
		ot: r.ot,
		meal: r.meal,
		pay: r.pay
	}));
	const reportRef = import_react.useRef(onData);
	reportRef.current = onData;
	import_react.useEffect(() => {
		reportRef.current?.({
			rows: sheetRows,
			totals,
			dirty
		});
	}, [
		rows,
		dirty,
		people,
		year,
		month,
		identity
	]);
	const negativeRows = negativeDayRows(rows);
	const negativeNotice = negativeDaysNotice(rows);
	function patch(i, key, value) {
		if (key === "days" && Number(value) > 31) toast.warning(`${rows[i]?.name || ""} 的出勤天数填了 ${value}，一个月最多 31 天，请核对`);
		if (key === "days" && Number(value) < 0) toast.warning(`${rows[i]?.name || ""} 的出勤天数是负数（${value}）：会算成负工资，也不会被年度汇总算作有内容`);
		const next = rows.slice();
		next[i] = {
			...next[i],
			[key]: key === "remark" ? value : Number(value) || 0
		};
		changeRows(next);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		canEditMonth ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-2 rounded-lg border border-line bg-surface px-4 py-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-40 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted",
						children: "从人员表加入本月出勤"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "选择加入月表的人员",
						className: "field-select mt-1 w-full",
						value: pick,
						onChange: (e) => setPick(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: unused.length ? "选择姓名" : "在册人员都已加入"
						}), unused.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: p.name,
							children: [
								p.name,
								" ",
								p.team ? ` · ${p.team}` : ""
							]
						}, p.id))]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => {
						if (!pick) return;
						addNames([pick]);
						setPick("");
					},
					disabled: !pick,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "size-4" }), " 加入"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => addNames(unused.map((p) => p.name)),
					disabled: !unused.length,
					children: "加入全部在册"
				})
			]
		}) : null,
		missingRule > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-warn",
			children: [
				"有 ",
				missingRule,
				" 人还没在人员表设加班规则，加班费会算成 0。到「人员」里填「按小时:25」或「折算:8」。"
			]
		}) : null,
		unknown > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-warn",
			children: [
				"有 ",
				unknown,
				" 人不在人员表，无法带入加班规则。请先在人员里添加。"
			]
		}) : null,
		negativeRows.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-warn",
			children: negativeNotice
		}) : null,
		conflicted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "alert",
			className: "flex flex-wrap items-center gap-2 rounded-lg border border-line p-3 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "本月考勤已有其他修改。草稿已保留，可先核对，再载入最新月表。" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "sm",
				variant: "outline",
				disabled: !identity,
				onClick: () => {
					if (confirm("放弃本页草稿并载入最新月表？")) {
						setDraft(null);
						setSelected([]);
					}
				},
				children: "载入最新月表"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"本月 ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
								className: "tabular-nums",
								children: totals.people
							}),
							" 人"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"出勤 ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
								className: "tabular-nums",
								children: totals.days
							}),
							" 天"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["加班费 ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
							className: "tabular-nums",
							children: ["¥", money(totals.ot)]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["餐补 ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
							className: "tabular-nums",
							children: ["¥", money(totals.meal)]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["补助 ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
							className: "tabular-nums",
							children: ["¥", money(totals.allowance)]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["扣款 ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
							className: "tabular-nums",
							children: ["¥", money(totals.deduction)]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["应发 ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
							className: "tabular-nums",
							children: ["¥", money(totals.pay)]
						})] }),
						canEditMonth && selected.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "danger",
							size: "sm",
							type: "button",
							disabled: !identity || conflicted,
							onClick: () => {
								saveRows(rows.filter((row) => !selected.includes(row.id)), rows.filter((row) => selected.includes(row.id)));
							},
							children: [
								"删除所选（",
								selected.length,
								"）"
							]
						}) : null
					]
				}),
				dirty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-warn",
					children: "有未保存的修改"
				}) : null,
				canEditMonth ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: !identity || conflicted,
					onClick: () => saveRows(rows),
					children: "保存本月"
				}) : null
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WideTable, {
			id: "attendance-month",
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
								disabled: !canEditMonth,
								checked: rows.length > 0 && rows.every((r) => selected.includes(r.id)),
								onChange: (e) => setSelected(e.target.checked ? rows.map((r) => r.id) : []),
								"aria-label": "全选本月考勤"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "姓名"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "班组"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "出勤天数"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "加班小时"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "补助"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "扣款"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "工资（人员表）"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "加班规则（人员表）"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "加班费"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "餐补"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "应发"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: "备注"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "p-3" })
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [calcRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					colSpan: 14,
					className: "py-8 text-center text-sm text-muted",
					children: "本月还没人。从上方人员表把实际出勤的人加进来，填出勤天数、加班小时、补助、扣款。"
				}) }) : null, calcRows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b border-line last:border-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "size-4",
								disabled: !canEditMonth,
								checked: selected.includes(r.id),
								onChange: (e) => {
									const checked = e.target.checked;
									setSelected((s) => toggleSel(s, r.id, checked));
								},
								"aria-label": `选择 ${r.name}`
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2 font-medium",
							children: r.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2 text-muted",
							children: r.teamLabel || "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								readOnly: !canEditMonth,
								className: "h-9 w-24",
								type: "number",
								step: "0.5",
								value: r.days,
								onChange: (e) => patch(i, "days", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								readOnly: !canEditMonth,
								className: "h-9 w-24",
								type: "number",
								step: "0.5",
								value: r.otHours,
								onChange: (e) => patch(i, "otHours", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "h-9 w-24",
								type: "number",
								step: "0.01",
								value: r.allowance,
								readOnly: !canEditMonth,
								onChange: (e) => patch(i, "allowance", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "h-9 w-24",
								type: "number",
								step: "0.01",
								value: r.deduction,
								readOnly: !canEditMonth,
								onChange: (e) => patch(i, "deduction", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2 tabular-nums",
							children: r.wageLabel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2 text-xs",
							children: r.ambiguous ? "—" : r.parsed.label || "未设"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2 tabular-nums",
							children: r.ambiguous ? "—" : `¥${money(r.ot)}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2 tabular-nums",
							children: r.ambiguous ? "—" : `¥${money(r.meal)}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2 font-medium tabular-nums",
							children: r.ambiguous ? "—" : `¥${money(r.pay)}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								readOnly: !canEditMonth,
								className: "h-9 w-36",
								value: r.remark,
								onChange: (e) => patch(i, "remark", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-2",
							children: canEditMonth && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "icon",
								className: "size-9",
								disabled: !identity || conflicted,
								onClick: () => saveRows(rows.filter((row) => row.id !== r.id), [r]),
								"aria-label": `移出 ${r.name}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash, { className: "size-4" })
							})
						})
					]
				}, r.id))] })]
			})
		})
	] });
}
function MonthFiles({ year, month, identity }) {
	const docs = useApp((s) => s.attendanceDocs || []);
	const add = useApp((s) => s.addAttendanceDoc);
	const patch = useApp((s) => s.patchAttendanceDoc);
	const remove = useApp((s) => s.removeAttendanceDocs);
	const list = docs.filter((d) => d.year === year && d.month === month);
	const [remark, setRemark] = import_react.useState("");
	const [uploading, setUploading] = import_react.useState(false);
	const canUpload = useCanSave("attendance.edit");
	function canWriteFile(doc) {
		if (!identity || identity !== ledgerIdentitySnapshot()) {
			toast.error("台账正在读取或已切换，请回到原台账核对考勤影像。");
			return false;
		}
		if (blockedWrite("attendance.edit", permLabel("attendance.edit"))) return false;
		if (!doc) return true;
		const matches = (useApp.getState().attendanceDocs || []).filter((item) => item.id === doc.id);
		if (matches.length === 1 && matches[0].year === year && matches[0].month === month && matches[0].fileName === doc.fileName) return true;
		toast.error("考勤影像的关联记录已变化，请重新核对。");
		return false;
	}
	const autoName = `考勤-${year}年${month}月`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold",
					children: "本月考勤影像资料"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-muted",
					children: [
						"可上传多份。自动命名为「",
						autoName,
						"」。文件落在 data/photos/考勤影像。删除、替换前会确认。"
					]
				})] }), canUpload ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePick, {
					kind: "file",
					compact: true,
					multiple: true,
					disabled: uploading || !identity,
					accept: ".pdf,.jpg,.jpeg,.png,.webp,.xlsx,.xls",
					label: uploading ? "上传中…" : "上传影像",
					hint: "点击选择，或把文件拖到这里，可一次多份",
					onFiles: async (files) => {
						if (!files.length || uploading || !canWriteFile()) return;
						const request = captureBookRequest();
						setUploading(true);
						try {
							const taken = docs.map((d) => d.fileName);
							let uploaded = 0;
							for (const file of files) {
								const id = uid();
								const pack = await prepareNamedFile(file, attendanceBase(year, month), taken, "");
								if (!pack) continue;
								if (!canWriteFile()) return;
								const saved = await setDoc(id, "attendance", pack.file, {
									replace: pack.replace,
									request
								}) || pack.file.name;
								if (!canWriteFile()) return;
								taken.push(saved);
								add({
									id,
									year,
									month,
									fileName: saved,
									remark
								});
								uploaded += 1;
							}
							if (uploaded) {
								setRemark("");
								toast.success(`已上传 ${year} 年 ${month} 月考勤影像 ${uploaded} 份`);
							}
						} catch (err) {
							toast.error(err instanceof Error ? err.message : "上传失败，请检查网络后重试");
						} finally {
							setUploading(false);
						}
					}
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				className: "mt-3",
				disabled: !canUpload || !identity || uploading,
				value: remark,
				onChange: (e) => setRemark(e.target.value),
				placeholder: "备注（选填，会写在接下来上传的文件上）"
			}),
			list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "还没有影像资料。"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2",
				children: list.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-bg-elevated px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "truncate font-medium",
							children: d.fileName
						}), d.remark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted",
							children: d.remark
						}) : null]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
						id: d.id,
						kind: "attendance",
						fileName: d.fileName,
						suggest: attendanceBase(year, month),
						taken: docs.map((x) => x.fileName),
						readOnly: !canUpload || !identity,
						canMutate: () => canWriteFile(d),
						onReplaced: (name) => patch(d.id, { fileName: name }),
						onDeleted: () => remove([d.id])
					})]
				}, d.id))
			})
		]
	});
}
export { AttendancePage as component };
