import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { a as sumQuantity, t as numOr } from "./num-Dlq2IpKh.js";
import { u as permLabel } from "./perms-W-YPSXy6.js";
import { a as money, r as copyText } from "./utils-ByBPGW40.js";
import { S as hasContent, a as monthPay, b as ymKey, c as wageLabel, f as daysInMonth, i as isMonthly, n as foldDaily, o as parseOtRule, p as derivedYears, r as getWageAt, s as round2, v as parseDateYmd, x as ymd } from "./wage-Bs1wF8aN.js";
import { A as overAgeLabel, F as ownerKey, I as receiverOf, N as isProxyReceiver, P as nameKey } from "./teams-BN6TcUbE.js";
import { S as inBucket, a as isPaidSelf, i as isPaid, x as groupBuckets, y as ALL_BUCKETS } from "./payments-stats-D3CVaUZy.js";
import { v as toast } from "./audit-diff-Be8toFei.js";
import { n as useApp } from "./store-ChHHNVSJ.js";
import { d as ledgerDraftIdentitySnapshot, f as ledgerIdentitySnapshot, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
import { t as createLucideIcon } from "./createLucideIcon-BKHD-DYP.js";
import { a as Check, n as PhotoSlot } from "./photo-slot-D1WZOblE.js";
import { t as Copy } from "./copy-CqeeOggW.js";
import { t as X } from "./x-BGQnMzb4.js";
import { n as DocActions } from "./doc-actions-WzMna4wM.js";
import "./file-pick-D1-DWYrK.js";
import { t as Button } from "./button-CLvf1Swa.js";
import { a as useCanSave, i as useCan, n as Need, s as blockedWrite } from "./can-mkD7IjQl.js";
import { a as QUERY_PERSON_ATTENDANCE_COLS, c as QUERY_TEAM_WAGE_COLS, i as QUERY_PAYSLIP_WAGE_COLS, o as QUERY_PERSON_WAGE_COLS, s as QUERY_TEAM_ATTENDANCE_COLS } from "./print-cols-D1j2y7cn.js";
import { t as Badge } from "./badge-Dy3m8wkR.js";
import { r as rangeLabel, t as YmPick } from "./ym-pick-DydBBxLx.js";
import "./photos-oy2xrcMy.js";
var ChevronDown = createLucideIcon("chevron-down", [["path", {
	d: "m6 9 6 6 6-6",
	key: "qrunsl"
}]]);
var import_react = /* @__PURE__ */ __toESM(require_react());
var rate = (value) => round2(value) === value ? money(value) : String(value);
function queryWageAdditions(totals) {
	return round2(totals.allowance + totals.meal);
}
function roundingDifference(totals) {
	return round2(totals.pay - round2(totals.base + totals.ot + totals.meal + totals.allowance - totals.deduction));
}
function queryWageRoundingNote(totals) {
	const delta = roundingDifference(totals);
	return delta ? `取分差额 ${delta > 0 ? "+" : "−"}¥${money(Math.abs(delta))}` : "";
}
function queryWageTotal(totals) {
	const adjustment = roundingDifference(totals);
	const rounding = adjustment ? ` ${adjustment > 0 ? "+" : "−"} ¥${money(Math.abs(adjustment))}（逐笔取分差额）` : "";
	return `¥${money(totals.base)}（出勤） + ¥${money(totals.ot)}（加班） + ¥${money(totals.meal)}（餐补） + ¥${money(totals.allowance)}（其他补助） − ¥${money(totals.deduction)}（罚款/扣款）${rounding} = ¥${money(totals.pay)}`;
}
function buildQueryWageCalculation(wage, entries, totals) {
	const monthly = isMonthly(wage);
	const daily = wage.dailyWage || 0;
	const fold = foldDaily(wage);
	const ot = parseOtRule(wage.otRule);
	const many = entries.length > 1;
	const count = entries.filter((row) => row.base !== 0).length;
	const standard = monthly ? `月工资 ¥${rate(wage.monthWage || 0)}/月；加班折算按 ¥${rate(fold)}/天${daily ? "（采用填写的日工资）" : "（月工资÷30，取到分）"}` : `日工资 ¥${rate(daily)}/天${daily ? "" : "（未设置日工资）"}`;
	const attendance = !entries.length ? "无考勤记录，出勤工资 ¥0.00" : monthly ? count ? `月工资 ¥${rate(wage.monthWage || 0)} × ${count} 笔计薪考勤 = ¥${money(totals.base)}` : `本月未产生月薪基数，出勤工资 ¥${money(totals.base)}` : many ? `${entries.length} 笔考勤分别按 ¥${rate(daily)}/天计算后合计 ¥${money(totals.base)}（总出勤 ${totals.days} 天）` : `${totals.days} 天 × ¥${rate(daily)}/天 = ¥${money(totals.base)}`;
	const method = ot.kind === "hour" ? `¥${rate(ot.param)}/小时` : ot.kind === "fold" ? `每 ${ot.param} 小时折算 1 天，日工资 ¥${rate(fold)}` : ot.label;
	const overtime = ot.kind === "none" ? `${method}；按现行规则不计加班工资，${totals.otHours} 小时 = ¥${money(totals.ot)}` : many ? `${entries.length} 笔加班分别按「${method}」计算后合计 ¥${money(totals.ot)}（总加班 ${totals.otHours} 小时）` : ot.kind === "hour" ? `${totals.otHours} 小时 × ¥${rate(ot.param)}/小时 = ¥${money(totals.ot)}` : `${totals.otHours} 小时 ÷ ${ot.param} 小时/天 × ¥${rate(fold)}/天 = ¥${money(totals.ot)}`;
	const meal = many ? `${entries.length} 笔餐补分别按 ¥${rate(wage.mealAllowance || 0)}/天计算后合计 ¥${money(totals.meal)}` : `${totals.days} 天 × ¥${rate(wage.mealAllowance || 0)}/天 = ¥${money(totals.meal)}`;
	return {
		table: {
			wage: monthly ? `月工资 ¥${rate(wage.monthWage || 0)}/月${daily ? `；日工资 ¥${rate(daily)}/天` : ""}` : `日工资 ¥${rate(daily)}/天`,
			overtime: ot.kind === "fold" ? `加班折算 ${ot.param} 小时/天` : ot.kind === "hour" ? `加班按小时 ¥${rate(ot.param)}/小时` : wage.otRule?.trim() ? ot.label : "加班未设"
		},
		standard,
		attendance,
		overtime,
		meal,
		adjustment: `其他补助 ¥${money(totals.allowance)}；罚款/扣款 ¥${money(totals.deduction)}`,
		total: queryWageTotal(totals),
		note: many ? `${entries.length} 笔考勤逐笔计价、取分后合计，不能用汇总天数或小时重新计价。` : "金额按现行规则取到分。"
	};
}
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function WageCalculation({ title, calculation }) {
	if (!calculation) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wage-calculation space-y-1 whitespace-normal break-words text-left text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "font-medium",
				children: [title, " · 工资计算"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: calculation.standard }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["出勤工资：", calculation.attendance] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["加班工资：", calculation.overtime] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				"餐补：",
				calculation.meal,
				"；",
				calculation.adjustment
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "font-medium",
				children: ["应发：", calculation.total]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs",
				children: calculation.note
			})
		]
	});
}
function WageTotalCalculation({ totals }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wage-calculation whitespace-normal break-words text-left text-sm",
		children: ["应发合计：", queryWageTotal(totals)]
	});
}
function WageStandardCaption({ title, calculation }) {
	if (!calculation) return null;
	const { table } = calculation;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
		className: "query-wage-standard",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap justify-between gap-x-4 gap-y-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				title,
				" · ",
				table.wage
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: table.overtime })]
		})
	});
}
function WagePersonGap() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
		className: "query-person-gap",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { colSpan: 9 })
	});
}
function WagePrintRemark({ remark, totals }) {
	const note = queryWageRoundingNote(totals);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [remark, note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "block",
		children: note
	}) : null] });
}
function WageAdjustmentHeader({ kind }) {
	return kind === "additions" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		"补助",
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "whitespace-nowrap",
			children: "含餐补"
		})
	] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		"罚款/",
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "whitespace-nowrap",
			children: "扣款"
		})
	] });
}
function WagePrintTable({ title, standardTitle, subjectLabel, subject, row, ambiguous = false, layout = "query", footer }) {
	const cell = "border border-black px-1 py-1";
	const fields = [
		"subject",
		"days",
		"otHours",
		"base",
		"ot",
		"additions",
		"deduction",
		"pay",
		"remark"
	];
	const labels = {
		subject: subjectLabel,
		days: "出勤天数",
		otHours: "加班小时",
		base: "出勤工资",
		additions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageAdjustmentHeader, { kind: "additions" }),
		deduction: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageAdjustmentHeader, { kind: "deduction" }),
		ot: "加班工资",
		pay: "应发",
		remark: "备注"
	};
	function amountRow(values, label, remark = "", uncertain = false, total = false) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
			className: total ? "font-medium" : "query-wage-amount",
			children: fields.map((field) => {
				const numeric = field !== "subject" && field !== "remark";
				const value = field === "subject" ? label : field === "remark" ? uncertain ? "姓名重复，历史记录待核对" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintRemark, {
					remark,
					totals: values
				}) : uncertain ? "—" : field === "days" || field === "otHours" ? values[field] : money(field === "additions" ? queryWageAdditions(values) : values[field]);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: `${cell}${numeric ? " query-number" : ""}${field === "pay" ? " font-medium" : ""}`,
					children: value
				}, field);
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
		className: "query-wage-table w-full table-fixed border-collapse text-left text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageStandardCaption, {
				title: standardTitle,
				calculation: ambiguous ? void 0 : row.calculation
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("colgroup", { children: (layout === "slip" ? QUERY_PAYSLIP_WAGE_COLS : QUERY_PERSON_WAGE_COLS).map((width, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { style: { width: `${width}%` } }, index)) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("thead", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
				className: `${cell} text-left`,
				colSpan: 9,
				children: title
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
				className: "query-wage-columns",
				children: fields.map((field) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					className: cell,
					children: labels[field]
				}, field))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: amountRow(row, subject, row.remark, ambiguous) }),
			footer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tfoot", { children: amountRow(footer.totals, footer.label, "", false, true) }) : null
		]
	});
}
function QueryMonthTable({ month, content, teamLabel, print = false, onPerson }) {
	const wage = content === "wage";
	const widths = wage ? QUERY_PERSON_WAGE_COLS : QUERY_TEAM_ATTENDANCE_COLS;
	const cell = print ? "border border-black px-1 py-1" : "";
	const number = `${cell} tabular-nums query-number`;
	const totals = month.totals;
	if (print && wage) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-query-month": `${month.year}-${String(month.month).padStart(2, "0")}`,
		children: month.rows.map(({ person, ambiguous, month: row }, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "query-wage-person print-keep",
			"data-print-person": person.id,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintTable, {
				title: `${teamLabel} · ${month.year}年${month.month}月工资汇总 · ${person.name}`,
				standardTitle: person.name,
				subjectLabel: "姓名",
				subject: person.name,
				row,
				ambiguous,
				footer: index === month.rows.length - 1 ? {
					label: "本月小计",
					totals
				} : void 0
			})
		}, person.id))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
		"data-query-month": `${month.year}-${String(month.month).padStart(2, "0")}`,
		className: `${wage ? "query-wage-table " : ""}${print ? "w-full table-fixed border-collapse text-sm" : "fit-table query-results-table text-left text-sm"}`,
		children: [
			print ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("colgroup", { children: widths.map((width, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { style: { width: `${width}%` } }, index)) }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("thead", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
				colSpan: wage ? 9 : 4,
				className: `${cell} text-left`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-semibold",
					children: [
						teamLabel,
						" · ",
						month.year,
						"年",
						month.month,
						"月",
						wage ? "工资" : "考勤",
						"汇总"
					]
				})
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: print ? "" : "text-xs text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: cell,
						children: "姓名"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: cell,
						children: "出勤天数"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: cell,
						children: "加班小时"
					}),
					wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: cell,
							children: "出勤工资"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: cell,
							children: "加班工资"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: cell,
							children: print ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageAdjustmentHeader, { kind: "additions" }) : "其他补助"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: cell,
							children: print ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageAdjustmentHeader, { kind: "deduction" }) : "罚款/扣款"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: cell,
							children: "应发"
						})
					] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: cell,
						children: "备注"
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: month.rows.map(({ person, ambiguous, month: row }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: print ? "" : "border-t border-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: cell,
						children: onPerson ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "sm",
							type: "button",
							onClick: () => onPerson(person.id),
							children: person.name
						}) : person.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: number,
						children: ambiguous ? "—" : row.days
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: number,
						children: ambiguous ? "—" : row.otHours
					}),
					wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: ambiguous ? "—" : money(row.base)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: ambiguous ? "—" : money(row.ot)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: ambiguous ? "—" : money(print ? queryWageAdditions(row) : row.allowance)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: ambiguous ? "—" : money(row.deduction)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: ambiguous ? "—" : money(row.pay)
						})
					] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: cell,
						children: ambiguous ? "姓名重复，历史记录待核对" : print && wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintRemark, {
							remark: row.remark,
							totals: row
						}) : row.remark
					})
				]
			}) }, person.id)) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tfoot", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: print ? "font-medium" : "border-t border-line font-medium",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: cell,
						children: "本月小计"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: number,
						children: totals.days
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: number,
						children: totals.otHours
					}),
					wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: money(totals.base)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: money(totals.ot)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: money(print ? queryWageAdditions(totals) : totals.allowance)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: money(totals.deduction)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: number,
							children: money(totals.pay)
						})
					] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: cell,
						children: wage && print ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintRemark, { totals }) : null
					})
				]
			}) })
		]
	}), wage && !print ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 p-3",
		children: [month.rows.filter(({ ambiguous, month: row }) => !ambiguous && row.calculation).map(({ person, month: row }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageCalculation, {
			title: `${person.name} · ${month.year}年${month.month}月`,
			calculation: row.calculation
		}, person.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageTotalCalculation, { totals })]
	}) : null] });
}
function PersonQueryResults({ result, label, content }) {
	const wage = content === "wage";
	if (result.ambiguous) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-xl border border-line bg-surface p-4 text-sm text-muted",
		children: "人员档案存在同名，历史记录按姓名关联，无法可靠区分。请先核对人员档案及历史记录。"
	});
	const { totals } = result;
	const months = result.months.filter((month) => month.hasRecord);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "text-sm font-semibold",
				children: [
					label,
					wage ? "工资" : "考勤",
					"汇总"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-x-auto",
				tabIndex: 0,
				role: "region",
				"aria-label": "个人查询汇总",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "fit-table query-results-table text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-xs text-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2",
								children: "年月"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "出勤天数" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "加班小时" }),
							wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "出勤工资" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "加班工资" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "其他补助" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "罚款/扣款" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "应发" })
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "备注" })
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [months.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "py-2 whitespace-nowrap",
								children: [
									row.year,
									"年",
									row.month,
									"月"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "tabular-nums",
								children: row.days || "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "tabular-nums",
								children: row.otHours || "—"
							}),
							wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(row.base)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.ot ? `¥${money(row.ot)}` : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.allowance ? `¥${money(row.allowance)}` : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.deduction ? `¥${money(row.deduction)}` : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.pay ? `¥${money(row.pay)}` : "—"
								})
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "text-muted",
								children: row.remark
							})
						]
					}, `${row.year}-${row.month}`)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line font-medium",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: "合计"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "tabular-nums",
								children: totals.days
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "tabular-nums",
								children: totals.otHours
							}),
							wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(totals.base)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(totals.ot)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(totals.allowance)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(totals.deduction)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(totals.pay)]
								})
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {})
						]
					})] })]
				})
			}),
			wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 space-y-4",
				children: months.filter((row) => row.calculation).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageCalculation, {
					title: `${result.person.name} · ${row.year}年${row.month}月`,
					calculation: row.calculation
				}, `${row.year}-${row.month}`))
			}) : null,
			!months.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "该区间没有考勤记录。"
			}) : null,
			wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm",
				children: [
					"应发合计 ¥",
					money(totals.pay),
					" · 已记入实际收款人 ¥",
					money(result.paidAsOwner),
					"（含代发） · 差额 ¥",
					money(result.difference)
				]
			}) : null,
			wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageTotalCalculation, { totals }) : null
		]
	});
}
function TeamQueryResults({ summary, label, teamLabel, content, onPerson }) {
	const wage = content === "wage";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-display text-xl font-semibold",
				children: [
					teamLabel,
					" · ",
					wage ? "工资" : "考勤"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-xs text-muted",
				children: [
					label,
					" · 所选区间有",
					wage ? "考勤或相关发放" : "考勤",
					"的 ",
					summary.members.length,
					" 人。各月只列当月有实际考勤记录的人，再看区间合计；点击姓名查看个人汇总。"
				]
			}),
			summary.ambiguousCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm text-warn",
				children: [
					"其中 ",
					summary.ambiguousCount,
					" 人存在同名，历史记录无法可靠区分，未计入合计；请先核对人员档案及历史记录。"
				]
			}) : null,
			summary.members.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "各月汇总"
				}), summary.months.map((month) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto rounded-lg border border-line",
					tabIndex: 0,
					role: "region",
					"aria-label": `${month.year}年${month.month}月班组汇总`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryMonthTable, {
						month,
						content,
						teamLabel,
						onPerson
					})
				}, `${month.year}-${month.month}`))]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "mt-5 font-semibold",
				children: [
					teamLabel,
					" · ",
					label,
					wage ? "工资" : "考勤",
					"汇总"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-x-auto",
				tabIndex: 0,
				role: "region",
				"aria-label": "班组查询汇总",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "fit-table query-results-table text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-xs text-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2",
								children: "姓名"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "出勤天数" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "加班小时" }),
							wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "出勤工资" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "加班工资" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "应发" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "已记入实际收款人（含代发）" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "差额" })
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "备注" })
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [summary.members.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "sm",
									type: "button",
									onClick: () => onPerson(row.person.id),
									children: row.person.name
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "tabular-nums",
								children: row.ambiguous ? "—" : row.totals.days
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "tabular-nums",
								children: row.ambiguous ? "—" : row.totals.otHours
							}),
							wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.ambiguous ? "—" : `¥${money(row.totals.base)}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.ambiguous ? "—" : `¥${money(row.totals.ot)}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.ambiguous ? "—" : `¥${money(row.totals.pay)}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.ambiguous ? "—" : `¥${money(row.paidAsOwner)}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "tabular-nums",
									children: row.ambiguous ? "—" : `¥${money(row.difference)}`
								})
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "text-muted",
								children: row.ambiguous ? "姓名重复，历史记录待核对" : row.remark
							})
						]
					}, row.person.id)), summary.members.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line font-medium",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: "区间合计"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "tabular-nums",
								children: summary.totals.days
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "tabular-nums",
								children: summary.totals.otHours
							}),
							wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(summary.totals.base)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(summary.totals.ot)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(summary.totals.pay)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(summary.paidAsOwner)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "tabular-nums",
									children: ["¥", money(summary.difference)]
								})
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						colSpan: wage ? 9 : 4,
						className: "py-6 text-muted",
						children: [
							"该区间暂无",
							wage ? "考勤或相关发放" : "考勤",
							"记录。"
						]
					}) })] })]
				})
			}),
			wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 space-y-3",
				children: summary.members.filter((row) => !row.ambiguous).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: row.person.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageTotalCalculation, { totals: row.totals })] }, row.person.id))
			}) : null,
			wage && summary.members.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageTotalCalculation, { totals: summary.totals }) : null
		]
	});
}
function PayslipPeoplePicker({ people, scope, selectedIds, slipCount, onChange }) {
	const [name, setName] = (0, import_react.useState)("");
	const [team, setTeam] = (0, import_react.useState)(ALL_BUCKETS);
	const keyword = name.trim().toLocaleLowerCase();
	const selected = new Set(selectedIds);
	const teams = (0, import_react.useMemo)(() => scope === "person" ? groupBuckets(people.map((row) => row.person.team), "未分班组") : [], [people, scope]);
	const activeTeam = teams.some((bucket) => bucket.value === team) ? team : ALL_BUCKETS;
	const visible = people.filter(({ person }) => inBucket(person.team, activeTeam) && person.name.toLocaleLowerCase().includes(keyword));
	const unchecked = visible.filter((row) => !row.ambiguous && !selected.has(row.person.id));
	const filtered = keyword !== "" || activeTeam !== "__all__";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 space-y-3 rounded-lg border border-line bg-bg-elevated p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "min-w-0 basis-full space-y-1 text-sm sm:flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-muted",
						children: "查找人员"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "search",
						className: "field-select w-full",
						value: name,
						placeholder: "输入姓名或其中几个字",
						onChange: (e) => setName(e.target.value)
					})]
				}), scope === "person" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "min-w-0 max-w-full space-y-1 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-muted",
						children: "筛选班组"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "field-select max-w-full",
						value: activeTeam,
						onChange: (e) => setTeam(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: ALL_BUCKETS,
							children: "全部班组"
						}), teams.map((bucket) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: bucket.value,
							children: bucket.label
						}, bucket.value))]
					})]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						role: "status",
						children: [
							"找到 ",
							visible.length,
							" 人 · 已选 ",
							selected.size,
							" 人 · 本次可打印 ",
							slipCount,
							" 人",
							selected.size > slipCount ? `（另有 ${selected.size - slipCount} 人不符合当前月份或打印条件）` : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						type: "button",
						disabled: !unchecked.length,
						onClick: () => onChange([...selected, ...unchecked.map((row) => row.person.id)]),
						children: filtered ? "加选筛选结果" : scope === "team" ? "全选本班组" : "全选名单"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						type: "button",
						disabled: !selected.size,
						onClick: () => onChange([]),
						children: "清空全部已选"
					})
				]
			}),
			visible.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid max-h-64 gap-x-3 overflow-y-auto overscroll-contain sm:grid-cols-2 lg:grid-cols-3",
				children: visible.map(({ person, ambiguous }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex min-h-9 min-w-0 items-center gap-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "size-4 shrink-0",
							"aria-label": person.name,
							"aria-description": ambiguous ? "同名待核对" : person.team?.trim() || "未分班组",
							checked: !ambiguous && selected.has(person.id),
							disabled: ambiguous,
							onChange: (e) => onChange(e.target.checked ? [...selected, person.id] : [...selected].filter((id) => id !== person.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 break-all",
							children: [person.name, ambiguous ? "（同名待核对）" : ""]
						}),
						scope === "person" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 break-all text-xs text-muted",
							children: person.team?.trim() || "未分班组"
						}) : null
					]
				}, person.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: filtered ? "没有匹配的人员，可更换姓名或筛选条件。" : "该区间没有可选的工资条人员。"
			})
		]
	});
}
var TD = "border border-black px-1 py-1";
function QuerySheet({ content, label, paymentLabel, person, team, teamLabel }) {
	const wage = content === "wage";
	if ((!person || person.ambiguous) && !team) return null;
	if (team && !team.members.length) return null;
	if (person && !person.recordMonths.length && (!wage || !person.pays.length)) return null;
	const widths = team ? wage ? QUERY_TEAM_WAGE_COLS : QUERY_TEAM_ATTENDANCE_COLS : wage ? QUERY_PERSON_WAGE_COLS : QUERY_PERSON_ATTENDANCE_COLS;
	const columns = widths.length;
	const totals = team?.totals || person.totals;
	const personMonths = person?.months.filter((month) => month.hasRecord) || [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "print-only text-black",
		children: [
			team ? team.months.map((month) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
				className: "query-result-sheet print-doc mb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryMonthTable, {
					month,
					content,
					teamLabel,
					print: true
				})
			}, `${month.year}-${month.month}`)) : null,
			!team && wage ? personMonths.map((month) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
				className: "query-result-sheet print-doc mb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintTable, {
					title: `${person.person.name} · ${month.year}年${month.month}月工资汇总`,
					standardTitle: `${month.year}年${month.month}月`,
					subjectLabel: "年月",
					subject: `${month.year}年${month.month}月`,
					row: month
				})
			}, `${month.year}-${month.month}`)) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
				className: "query-result-sheet print-doc",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: `${wage ? "query-wage-table " : ""}w-full table-fixed border-collapse text-sm`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("colgroup", { children: widths.map((width, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { style: { width: `${width}%` } }, index)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("thead", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							className: `${TD} text-left`,
							colSpan: columns,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-base font-semibold",
									children: [
										team ? teamLabel : person.person.name,
										" · ",
										label,
										wage ? "工资" : "考勤",
										"汇总"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-1 font-normal",
									children: [
										"考勤：",
										label,
										"（按整月统计）",
										wage ? `；发放：${paymentLabel}（含起止当日）` : ""
									]
								}),
								team ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-normal",
									children: [
										"按当前人员档案班组，共 ",
										team.members.length,
										" 人。",
										team.ambiguousCount ? `其中 ${team.ambiguousCount} 人姓名重复，未计入合计，历史记录待核对。` : ""
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-normal",
									children: ["班组：", person.person.team?.trim() || "未分班组"]
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: TD,
								children: team ? "姓名" : "年月"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: TD,
								children: "出勤天数"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: TD,
								children: "加班小时"
							}),
							wage ? team ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: "出勤工资"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: "加班工资"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: "应发"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: "已记入实际收款人（含代发）"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: "差额"
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: "出勤工资"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: "加班工资"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageAdjustmentHeader, { kind: "additions" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WageAdjustmentHeader, { kind: "deduction" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: TD,
									children: "应发"
								})
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: TD,
								children: "备注"
							})
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: team ? team.members.map((row, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [wage && index > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePersonGap, {}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: TD,
								children: row.person.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: `${TD} query-number`,
								children: row.ambiguous ? "—" : row.totals.days
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: `${TD} query-number`,
								children: row.ambiguous ? "—" : row.totals.otHours
							}),
							wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: row.ambiguous ? "—" : money(row.totals.base)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: row.ambiguous ? "—" : money(row.totals.ot)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: row.ambiguous ? "—" : money(row.totals.pay)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: row.ambiguous ? "—" : money(row.paidAsOwner)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: row.ambiguous ? "—" : money(row.difference)
								})
							] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: TD,
								children: row.ambiguous ? "姓名重复，历史记录待核对" : wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintRemark, {
									remark: row.remark,
									totals: row.totals
								}) : row.remark
							})
						] })] }, row.person.id)) : wage ? null : personMonths.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: wage ? "query-wage-amount" : void 0,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: TD,
									children: [
										row.year,
										"年",
										row.month,
										"月"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: row.days
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: row.otHours
								}),
								wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(row.base)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(row.ot)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(queryWageAdditions(row))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(row.deduction)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(row.pay)
									})
								] }) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: TD,
									children: wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintRemark, {
										remark: row.remark,
										totals: row
									}) : row.remark
								})
							]
						}) }, `${row.year}-${row.month}`)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tfoot", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "font-medium",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: TD,
									children: "区间合计"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: totals.days
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${TD} query-number`,
									children: totals.otHours
								}),
								wage ? team ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(totals.base)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(totals.ot)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(totals.pay)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(team.paidAsOwner)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(team.difference)
									})
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(totals.base)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(totals.ot)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(queryWageAdditions(totals))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(totals.deduction)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `${TD} query-number`,
										children: money(totals.pay)
									})
								] }) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: TD,
									children: wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintRemark, { totals }) : null
								})
							]
						}), wage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: TD,
							colSpan: columns,
							children: [
								"已记入实际收款人 ¥",
								money(team?.paidAsOwner ?? person.paidAsOwner),
								"（含代发）；差额 ¥",
								money(team?.difference ?? person.difference),
								"。应发按整月考勤计算，发放按所选日期区间计算。"
							]
						}) }) : null] })
					]
				})
			})
		]
	});
}
function queryAvailableDates(args) {
	const counts = /* @__PURE__ */ new Map();
	for (const person of args.people) counts.set(nameKey(person.name), (counts.get(nameKey(person.name)) || 0) + 1);
	const selectedName = nameKey(args.name);
	const explicit = args.people.find((person) => person.id === args.personId && (!selectedName || nameKey(person.name) === selectedName));
	const people = args.people.filter((person) => args.scope === "team" ? inBucket(person.team, args.team || "") : explicit ? person.id === explicit.id : !selectedName || nameKey(person.name) === selectedName);
	const names = new Set(people.map((person) => nameKey(person.name)).filter((name) => name && counts.get(name) === 1));
	let first = "", last = "";
	const include = (from$1, to$1 = from$1) => {
		if (!from$1 || !to$1) return;
		if (!first || from$1 < first) first = from$1;
		if (!last || to$1 > last) last = to$1;
	};
	for (const row of args.attendance) if (names.has(nameKey(row.name)) && hasAttendanceRecord(row)) include(ymd(row.year, row.month, 1), ymd(row.year, row.month, daysInMonth(row.year, row.month)));
	if (args.content === "wage") for (const row of args.payments) {
		if (!isPaid(row) || !names.has(ownerKey(row)) && !names.has(receiverOf(row))) continue;
		const date = parseDateYmd(row.date);
		if (date) include(date);
	}
	if (!first || !last) return null;
	const parts = (date) => {
		const [year, month, day] = date.split("-").map(Number);
		return {
			year,
			month,
			day
		};
	};
	const from = parts(first), to = parts(last);
	return {
		from: {
			...from,
			day: 1
		},
		to: {
			...to,
			day: daysInMonth(to.year, to.month)
		}
	};
}
function queryRange(from, to) {
	const dateOf = (v) => ymd(v.year, v.month, Math.min(v.day, daysInMonth(v.year, v.month)));
	const a = dateOf(from);
	const b = dateOf(to);
	if (!a || !b) return {
		span: [],
		startDate: "",
		endDate: "",
		swapped: false
	};
	const swapped = a > b;
	const startDate = swapped ? b : a;
	const endDate = swapped ? a : b;
	const lo = swapped ? to : from;
	const hi = swapped ? from : to;
	const span = [];
	for (let key = ymKey(lo.year, lo.month); key <= ymKey(hi.year, hi.month); key++) span.push({
		year: Math.floor((key - 1) / 12),
		month: (key - 1) % 12 + 1
	});
	return {
		span,
		startDate,
		endDate,
		swapped
	};
}
function queryMonthRange(from, to) {
	const reversed = ymKey(from.year, from.month) > ymKey(to.year, to.month);
	return queryRange({
		...from,
		day: reversed ? daysInMonth(from.year, from.month) : 1
	}, {
		...to,
		day: reversed ? 1 : daysInMonth(to.year, to.month)
	});
}
var emptyTotals = () => ({
	days: 0,
	otHours: 0,
	base: 0,
	ot: 0,
	meal: 0,
	allowance: 0,
	deduction: 0,
	pay: 0
});
function sumTotals(rows) {
	const out = rows.reduce((sum, row) => {
		for (const field of Object.keys(sum)) sum[field] += row[field];
		return sum;
	}, emptyTotals());
	out.days = sumQuantity(rows.map((row) => row.days));
	out.otHours = sumQuantity(rows.map((row) => row.otHours));
	for (const field of [
		"base",
		"ot",
		"meal",
		"allowance",
		"deduction",
		"pay"
	]) out[field] = round2(out[field]);
	return out;
}
var sumPayments = (rows) => round2(rows.reduce((sum, row) => sum + (row.amount || 0), 0));
function hasAttendanceRecord(row) {
	const normalized = {
		days: numOr(row.days),
		otHours: numOr(row.otHours),
		allowance: numOr(row.allowance),
		deduction: numOr(row.deduction),
		remark: row.remark
	};
	return hasContent(normalized) || normalized.days < 0 || normalized.otHours < 0;
}
function buildQueryResults(args) {
	const { people, attendance, payments, range, target } = args;
	const selectedName = target && "name" in target ? nameKey(target.name) : "";
	const selected = !target ? people : "team" in target ? people.filter((person) => inBucket(person.team, target.team)) : people.filter((person) => selectedName && nameKey(person.name) === selectedName);
	if (!selected.length) return [];
	const selectedNames = target ? new Set(selected.map((person) => nameKey(person.name))) : null;
	const counts = /* @__PURE__ */ new Map();
	for (const person of people) counts.set(nameKey(person.name), (counts.get(nameKey(person.name)) || 0) + 1);
	const monthKeys = new Set(range.span.map(({ year, month }) => ymKey(year, month)));
	const attendanceByName = /* @__PURE__ */ new Map();
	for (const row of attendance) {
		if (!monthKeys.has(ymKey(row.year, row.month))) continue;
		const key = nameKey(row.name);
		if (selectedNames && !selectedNames.has(key)) continue;
		const mine = attendanceByName.get(key) || [];
		mine.push(row);
		attendanceByName.set(key, mine);
	}
	const datedPayments = payments.flatMap((row) => {
		if (selectedNames && !selectedNames.has(ownerKey(row)) && !selectedNames.has(receiverOf(row))) return [];
		const date = parseDateYmd(row.date);
		if (!isPaid(row) || !date || date < range.startDate || date > range.endDate) return [];
		return [{
			...row,
			date
		}];
	}).sort((a, b) => a.date.localeCompare(b.date));
	const paymentsByName = /* @__PURE__ */ new Map();
	for (const row of datedPayments) for (const key of new Set([ownerKey(row), receiverOf(row)])) {
		const mine = paymentsByName.get(key) || [];
		mine.push(row);
		paymentsByName.set(key, mine);
	}
	return selected.map((person) => {
		const key = nameKey(person.name);
		const ambiguous = !key || (counts.get(key) || 0) > 1;
		const source = key ? attendanceByName.get(key) || [] : [];
		const recordKeys = new Set(source.filter(hasAttendanceRecord).map((row) => ymKey(row.year, row.month)));
		const recordMonths = range.span.filter(({ year, month }) => recordKeys.has(ymKey(year, month)));
		const mine = ambiguous ? [] : source;
		const months = ambiguous ? [] : range.span.map(({ year, month }) => {
			const rows = mine.filter((row) => row.year === year && row.month === month);
			const wage = getWageAt(person, year, month);
			const entries = rows.map((row) => monthPay(row, wage));
			const totals$1 = sumTotals(entries);
			const content = rows.some((a) => hasContent(a));
			const explain = content || entries.some((entry) => Object.values(entry).some((value) => typeof value === "number" && value !== 0));
			return {
				year,
				month,
				...totals$1,
				calculation: explain ? buildQueryWageCalculation(wage, entries, totals$1) : void 0,
				remark: rows.map((row) => row.remark || "").filter((remark) => remark.trim()).join("；"),
				hasContent: content,
				hasRecord: recordKeys.has(ymKey(year, month))
			};
		});
		const pays = ambiguous ? [] : paymentsByName.get(key) || [];
		const totals = sumTotals(months);
		const ownerPays = pays.filter((row) => ownerKey(row) === key);
		const paidAsOwner = sumPayments(ownerPays);
		return {
			person,
			ambiguous,
			months,
			recordMonths,
			totals,
			pays,
			paidAsOwner,
			difference: round2(totals.pay - paidAsOwner),
			paidSelf: sumPayments(ownerPays.filter(isPaidSelf)),
			collected: sumPayments(pays.filter((row) => ownerKey(row) !== key)),
			proxyOut: sumPayments(ownerPays.filter((row) => !isPaidSelf(row))),
			remark: months.filter((row) => row.remark).map((row) => `${row.year}年${row.month}月：${row.remark}`).join("；")
		};
	});
}
function queryTeamResults(results, team, span, content = "wage") {
	const members = results.filter((row) => inBucket(row.person.team, team) && (row.recordMonths.length > 0 || content === "wage" && row.pays.length > 0));
	const totals = sumTotals(members.map((row) => row.totals));
	const paidAsOwner = round2(members.reduce((sum, row) => sum + row.paidAsOwner, 0));
	return {
		members,
		months: (span || results.find((row) => row.months.length)?.months || Array.from(new Map(results.flatMap((row) => row.recordMonths).map((ref) => [ymKey(ref.year, ref.month), ref])).values()).sort((a, b) => a.year - b.year || a.month - b.month)).map(({ year, month }) => {
			const rows = members.flatMap((row) => {
				const actual = row.months.find((item) => item.year === year && item.month === month && item.hasRecord);
				if (actual) return [{
					person: row.person,
					ambiguous: row.ambiguous,
					month: actual
				}];
				if (!row.ambiguous || !row.recordMonths.some((item) => item.year === year && item.month === month)) return [];
				return [{
					person: row.person,
					ambiguous: true,
					month: {
						year,
						month,
						...emptyTotals(),
						remark: "",
						hasContent: false,
						hasRecord: true,
						calculation: void 0
					}
				}];
			});
			return {
				year,
				month,
				rows,
				totals: sumTotals(rows.map((row) => row.month))
			};
		}).filter((month) => month.rows.length > 0),
		totals,
		paidAsOwner,
		difference: round2(totals.pay - paidAsOwner),
		ambiguousCount: members.filter((row) => row.ambiguous).length
	};
}
function queryPrintResults(results, ids, team) {
	const selected = new Set(ids);
	return results.filter((row) => selected.has(row.person.id) && !row.ambiguous && (team === void 0 || inBucket(row.person.team, team)));
}
function buildQuerySlips(results) {
	return results.flatMap((row) => {
		const months = row.months.filter((month) => month.hasRecord);
		if (row.ambiguous || !months.length && !row.pays.length) return [];
		return [{
			person: row.person,
			hasHistory: (row.person.wageHistory || []).some((history) => (history.fromDate || "").trim() !== ""),
			months,
			totals: row.totals,
			total: row.totals.pay,
			pays: row.pays,
			paid: row.paidSelf,
			unpaidSelf: round2(row.totals.pay - row.paidSelf),
			collected: row.collected,
			proxyOut: row.proxyOut
		}];
	});
}
function CopyField({ label, value, mono = false }) {
	const text = value == null || value === "" ? "" : String(value);
	const [ok, setOk] = import_react.useState(false);
	function onCopy(e) {
		e.preventDefault();
		e.stopPropagation();
		if (!text) {
			toast.error(`${label}是空的，没有可复制的内容`);
			return;
		}
		if (copyText(text)) {
			setOk(true);
			toast.success(`已复制${label}`);
			window.setTimeout(() => setOk(false), 1600);
		} else toast.error("复制失败，请长按文字手动选择");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onCopy,
		"aria-label": `复制${label}`,
		title: text ? `复制${label}` : `${label}为空`,
		className: "flex w-full items-start justify-between gap-3 rounded-md border border-line bg-bg-elevated px-3 py-2 text-left hover:border-accent",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-medium tracking-wide text-muted",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `mt-0.5 break-all text-sm ${mono ? "font-mono tabular-nums" : ""}`,
				children: text || "—"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-sm text-ink",
			children: ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" })
		})]
	});
}
function PersonDetails({ children }) {
	const [expanded, setExpanded] = import_react.useState(false);
	const panelId = import_react.useId();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		variant: "outline",
		size: "sm",
		"aria-expanded": expanded,
		"aria-controls": panelId,
		onClick: () => setExpanded(!expanded),
		children: ["人员资料与证件影像", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
			"aria-hidden": "true",
			className: `size-4 ${expanded ? "rotate-180" : ""}`
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		id: panelId,
		hidden: !expanded,
		className: "mt-3 space-y-3",
		children: expanded ? children : null
	})] });
}
function groupSlips(slips, showMonths, showPays) {
	const groups = [];
	const isBig = (s) => {
		return (showMonths ? s.months.length * 2 : 0) + (showPays ? s.pays.length : 0) > 8;
	};
	let i = 0;
	while (i < slips.length) {
		const first = slips[i];
		if (isBig(first) || i + 1 >= slips.length) {
			groups.push([first]);
			i += 1;
		} else {
			const second = slips[i + 1];
			if (isBig(second)) {
				groups.push([first]);
				i += 1;
			} else {
				groups.push([first, second]);
				i += 2;
			}
		}
	}
	return groups;
}
function PayslipSheets({ slips, rangeLabel: label, printMode }) {
	const showMonths = printMode !== "pays";
	const showPays = printMode !== "wage";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "print-only text-black",
		children: import_react.useMemo(() => groupSlips(slips, showMonths, showPays), [
			slips,
			showMonths,
			showPays
		]).map((group, gi) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "payslip-page",
			children: group.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "payslip border border-black p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "border-b border-black pb-2 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-lg font-semibold tracking-widest",
							children: printMode === "pays" ? "台账 · 打款记录" : "台账 · 工资条"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 text-sm",
							children: label
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm md:grid-cols-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["姓名：", s.person.name] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["班组：", s.person.team || "—"] })]
					}),
					showMonths ? s.months.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: s.months.map((month, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
							className: "query-slip-month print-keep",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WagePrintTable, {
								title: `${s.person.name} · ${month.year}年${month.month}月工资汇总`,
								standardTitle: `${month.year}年${month.month}月`,
								subjectLabel: "年月",
								subject: `${month.year}年${month.month}月`,
								row: month,
								layout: "slip",
								footer: index === s.months.length - 1 ? {
									label: "合计",
									totals: s.totals
								} : void 0
							})
						}, `${month.year}-${month.month}`))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs",
						children: "本区间无出勤记录。"
					}) : null,
					showPays ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: "打款记录"
						}), s.pays.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "mt-1 w-full border-collapse text-center text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [
								"日期",
								"金额",
								"收款人",
								"来源",
								"备注"
							].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "border border-black px-1 py-1 font-medium",
								children: h
							}, h)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
								s.pays.map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-1 py-1",
										children: x.date
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-1 py-1",
										children: money(x.amount)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-1 py-1",
										children: !isProxyReceiver(x) ? "本人" : ownerKey(x) === nameKey(s.person.name) ? `${receiverOf(x)}代收` : `代${ownerKey(x)}收`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-1 py-1",
										children: x.source
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-1 py-1 text-left",
										children: x.remark
									})
								] }, `${x.date}-${i}`)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-1 py-1 font-medium",
										children: "已打款合计（本人）"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-1 py-1 font-semibold",
										children: money(s.paid)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "border border-black px-1 py-1",
										colSpan: 3,
										children: showMonths ? `未打款 ¥${money(s.unpaidSelf)}` : ""
									})
								] }),
								s.collected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "border border-black px-1 py-1",
									colSpan: 5,
									children: [
										"另代收他人 ¥",
										money(s.collected),
										"，不计入本人应发、也不算本人已打款。"
									]
								}) }) : null,
								s.proxyOut ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "border border-black px-1 py-1",
									colSpan: 5,
									children: [
										"其中本人名下 ¥",
										money(s.proxyOut),
										" 由他人代领（收款人非本人），按口径不算本人已打款，单列。"
									]
								}) }) : null
							] })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs",
							children: ["本区间无打款记录。已打款 ¥0 · 未打款 ¥", money(s.total)]
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 grid grid-cols-2 gap-8 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "领款人签字：________________" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "日期：______年____月____日" })]
					})
				]
			}, s.person.id))
		}, gi))
	});
}
function QueryPage() {
	const identity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
	const draftIdentity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerDraftIdentitySnapshot, () => 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryForm, { identity }, draftIdentity);
}
function QueryForm({ identity }) {
	const store = useApp();
	const { year, people, attendance, attendanceDocs, payments, patchAttendanceDoc, removeAttendanceDocs } = store;
	const years = derivedYears(store);
	const canEditPhotos = useCanSave("photos.edit");
	const canEditDocs = useCanSave("attendance.edit");
	const canPrint = useCan("query.print") && identity !== null;
	const [scope, setScope] = import_react.useState("person");
	const [content, setContent] = import_react.useState("attendance");
	const [team, setTeam] = import_react.useState("");
	const [name, setName] = import_react.useState("");
	const [selectedId, setSelectedId] = import_react.useState("");
	const [printIds, setPrintIds] = import_react.useState([]);
	import_react.useEffect(() => {
		if (identity === null) return;
		const roster = new Set(people.map((person) => person.id));
		setPrintIds((ids) => ids.every((id) => roster.has(id)) ? ids : ids.filter((id) => roster.has(id)));
	}, [identity, people]);
	const [printMode, setPrintMode] = import_react.useState("both");
	const [showPicker, setShowPicker] = import_react.useState(false);
	const [printKind, setPrintKind] = import_react.useState("query");
	const [printRequest, setPrintRequest] = import_react.useState(null);
	import_react.useEffect(() => {
		if (printRequest && printRequest.identity === ledgerIdentitySnapshot()) window.print();
	}, [printRequest]);
	function requestPrint(kind) {
		if (!identity || ledgerIdentitySnapshot() !== identity) return;
		setPrintKind(kind);
		setPrintRequest({ identity });
	}
	const [manual, setManualDates] = import_react.useState(null);
	const teams = import_react.useMemo(() => groupBuckets(people.map((person) => person.team), "未分班组"), [people]);
	const activeTeam = teams.some((bucket) => bucket.value === team) ? team : teams[0]?.value ?? "";
	const teamLabel = teams.find((bucket) => bucket.value === activeTeam)?.label || "未分班组";
	const available = import_react.useMemo(() => queryAvailableDates({
		people,
		attendance,
		payments,
		scope,
		content,
		name,
		personId: selectedId,
		team: activeTeam
	}), [
		people,
		attendance,
		payments,
		scope,
		content,
		name,
		selectedId,
		activeTeam
	]);
	const selectedDates = manual || available || {
		from: {
			year,
			month: 1
		},
		to: {
			year,
			month: 12
		}
	};
	const { year: fromY, month: fromM } = selectedDates.from;
	const { year: toY, month: toM } = selectedDates.to;
	const availableYears = available ? Array.from({ length: available.to.year - available.from.year + 1 }, (_, index) => available.from.year + index) : [];
	const yearOpts = [...new Set([
		...years,
		year,
		...availableYears
	])].sort((a, b) => a - b);
	function changeDate(side, field, value) {
		setManualDates({
			...selectedDates,
			[side]: {
				...selectedDates[side],
				[field]: value
			}
		});
	}
	const range = import_react.useMemo(() => queryMonthRange({
		year: fromY,
		month: fromM
	}, {
		year: toY,
		month: toM
	}), [
		fromY,
		fromM,
		toY,
		toM
	]);
	const { span, startDate, endDate, swapped } = range;
	const rangeLabelText = rangeLabel(fromY, fromM, toY, toM);
	const paymentRangeLabel = `${startDate} 至 ${endDate}`;
	const needsPrintRoster = content === "wage" && canPrint && (showPicker || printIds.length > 0);
	const target = import_react.useMemo(() => scope === "team" ? { team: activeTeam } : needsPrintRoster ? void 0 : { name }, [
		scope,
		activeTeam,
		needsPrintRoster,
		name
	]);
	const results = import_react.useMemo(() => buildQueryResults({
		people,
		attendance,
		payments,
		range,
		target
	}), [
		people,
		attendance,
		payments,
		range,
		target
	]);
	const matches = results.filter((row) => nameKey(row.person.name) === nameKey(name));
	const result = (selectedId ? matches.find((row) => row.person.id === selectedId) : void 0) || (matches.length === 1 ? matches[0] : void 0);
	const p = result?.person;
	const pays = result?.pays || [];
	const teamSummary = import_react.useMemo(() => queryTeamResults(scope === "team" ? results : [], activeTeam, range.span, content), [
		scope,
		results,
		activeTeam,
		range.span,
		content
	]);
	const printablePeople = scope === "team" ? teamSummary.members : results.filter((row) => row.recordMonths.length || row.pays.length);
	const printableSelection = import_react.useMemo(() => queryPrintResults(results, printIds, scope === "team" ? activeTeam : void 0).filter((row) => row.recordMonths.length || row.pays.length), [
		results,
		printIds,
		scope,
		activeTeam
	]);
	const effectiveSlips = import_react.useMemo(() => buildQuerySlips(printableSelection), [printableSelection]).filter((slip) => printMode === "pays" ? slip.pays.length > 0 : printMode === "wage" ? slip.months.length > 0 : true);
	const selectedCount = printIds.length;
	function chooseScope(next) {
		setScope(next);
		setPrintKind("query");
		setPrintIds([]);
		setShowPicker(false);
	}
	function showPerson(id) {
		const row = results.find((item) => item.person.id === id);
		if (!row) return;
		setName(row.person.name);
		setSelectedId(id);
		chooseScope("person");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Need, {
		perm: "query.view",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "no-print space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-2xl font-semibold",
								children: "查询"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "按个人或班组查询整月考勤、工资，发放包含首月 1 日至末月最后一天。"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-end gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs text-muted",
											children: "查询方式"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: "field-select w-auto",
											"aria-label": "查询方式",
											value: scope,
											onChange: (e) => chooseScope(e.target.value),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "person",
												children: "按个人"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "team",
												children: "按班组"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs text-muted",
											children: "查询内容"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: "field-select w-auto",
											"aria-label": "查询内容",
											value: content,
											onChange: (e) => {
												setContent(e.target.value);
												setPrintKind("query");
												setShowPicker(false);
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "attendance",
												children: "考勤"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "wage",
												children: "工资"
											})]
										})]
									}),
									scope === "team" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "min-w-0 space-y-1 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs text-muted",
											children: "班组"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: "field-select max-w-full",
											"aria-label": "查询班组",
											value: activeTeam,
											onChange: (e) => {
												setTeam(e.target.value);
												setPrintKind("query");
												setPrintIds([]);
											},
											children: [teams.map((bucket) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: bucket.value,
												children: bucket.label
											}, bucket.value)), !teams.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "未分班组"
											}) : null]
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex min-w-0 max-w-full items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												list: "query-people-list",
												"aria-label": "查询姓名",
												className: "field-select min-w-0 w-48 max-w-full",
												value: name,
												placeholder: "输入或选择姓名",
												onChange: (e) => {
													setName(e.target.value);
													setSelectedId("");
													setPrintKind("query");
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
												id: "query-people-list",
												children: people.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: person.name,
													children: person.team || "未分班组"
												}, person.id))
											}),
											name ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "ghost",
												size: "icon",
												className: "size-9 shrink-0",
												type: "button",
												onClick: () => {
													setName("");
													setSelectedId("");
												},
												"aria-label": "清空姓名",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
											}) : null
										]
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
									onY: (n) => changeDate("from", "year", n),
									onM: (n) => changeDate("from", "month", n)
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
									onY: (n) => changeDate("to", "year", n),
									onM: (n) => changeDate("to", "month", n)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									type: "button",
									disabled: !available,
									onClick: () => setManualDates(null),
									children: "按数据日期"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "w-full text-xs text-muted",
									children: manual ? "当前为手动月份，切换个人/班组时保留；可按数据日期重新选择。" : available ? "已自动选择有数据的月份，起止为首月 1 日和末月最后一天。" : "当前对象暂无可自动选择的记录，请手动选择月份。"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "w-full text-xs text-muted",
									children: [
										"考勤：",
										rangeLabelText,
										"，按整月统计，共 ",
										span.length,
										" 个月",
										swapped ? "（起止已自动对调）" : "",
										"。",
										content === "wage" ? `发放：${paymentRangeLabel}，含起止当日。` : ""
									]
								})
							]
						}),
						canPrint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								type: "button",
								disabled: scope === "team" ? !teamSummary.members.length : !result || result.ambiguous || !(result.recordMonths.length || content === "wage" && result.pays.length),
								onClick: () => requestPrint("query"),
								children: "打印查询结果"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted",
								children: [
									"仅打印当前",
									scope === "team" ? `班组「${teamLabel}」` : "个人",
									"的",
									content === "wage" ? "工资" : "考勤",
									"核对清单。"
								]
							})]
						}) : null,
						content === "wage" && canPrint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-xl border border-line bg-surface p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-semibold",
									children: "打印工资条"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-muted",
									children: [
										"考勤 ",
										rangeLabelText,
										"；打款 ",
										paymentRangeLabel,
										"。",
										scope === "team" ? `仅限当前班组「${teamLabel}」。` : "可勾选人员与打印内容。"
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											size: "sm",
											type: "button",
											"aria-expanded": showPicker,
											onClick: () => setShowPicker((value) => !value),
											children: [
												"选择人员",
												selectedCount ? `（已选 ${selectedCount}）` : "",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `size-3.5 transition-transform ${showPicker ? "rotate-180" : ""}` })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "inline-flex items-center gap-1.5 text-sm",
											children: ["打印", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												className: "field-select w-auto px-2 py-1.5",
												"aria-label": "工资条打印内容",
												value: printMode,
												onChange: (e) => setPrintMode(e.target.value),
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "both",
														children: "工资 + 打款记录"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "wage",
														children: "仅工资"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "pays",
														children: "仅打款记录"
													})
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											type: "button",
											onClick: () => {
												if (!selectedCount) {
													toast.error("先勾选要打印的人");
													return;
												}
												if (!effectiveSlips.length) {
													toast.error(printMode === "pays" ? "所选人在该区间没有打款记录" : "所选人在该区间没有符合当前打印内容的记录");
													return;
												}
												requestPrint("slips");
											},
											children: [
												"打印工资条 ",
												effectiveSlips.length,
												" 张"
											]
										})
									]
								})]
							}), showPicker ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayslipPeoplePicker, {
								people: printablePeople,
								scope,
								selectedIds: printIds,
								slipCount: effectiveSlips.length,
								onChange: setPrintIds
							}, scope === "team" ? activeTeam : "person") : null]
						}) : null,
						scope === "team" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamQueryResults, {
							summary: teamSummary,
							label: rangeLabelText,
							teamLabel,
							content,
							onPerson: showPerson
						}) : p && result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							content === "wage" && !result.ambiguous ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-xl font-semibold",
										children: p.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: p.team }),
									overAgeLabel(p.age, p.gender) === "超龄" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										tone: "warn",
										children: "超龄"
									}) : null
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PersonDetails, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 md:grid-cols-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "身份证号",
										value: p.idCard,
										mono: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "身份证签发机关",
										value: p.idIssuer
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "身份证有效期开始",
										value: p.idValidFrom
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "身份证有效期结束",
										value: p.idValidTo
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "联系电话",
										value: p.phone,
										mono: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "开户行",
										value: p.bank
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "银行卡号",
										value: p.cardNo,
										mono: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "户籍地址",
										value: p.address
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "IC卡号",
										value: p.personNo,
										mono: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "计薪方式",
										value: p.payType === "month" ? "按月" : "按工天"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "工资",
										value: wageLabel(p)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyField, {
										label: "加班规则",
										value: parseOtRule(p.otRule).label
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 md:grid-cols-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoSlot, {
										name: p.name,
										kind: "id",
										readOnly: !canEditPhotos
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoSlot, {
										name: p.name,
										kind: "bank",
										readOnly: !canEditPhotos
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoSlot, {
										name: p.name,
										kind: "ic",
										readOnly: !canEditPhotos
									})
								]
							})] }, p.id)] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-xl font-semibold",
									children: p.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: p.team?.trim() || "未分班组" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonQueryResults, {
								result,
								label: rangeLabelText,
								content
							}),
							content === "wage" && !result.ambiguous ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-xl border border-line bg-surface p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "text-sm font-semibold",
									children: [paymentRangeLabel, " 相关发放"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-3 space-y-2 text-sm",
									children: [pays.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "text-muted",
										children: "该区间暂无"
									}) : null, pays.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex flex-wrap justify-between gap-2 border-b border-line pb-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											x.date,
											" · 实际收款人 ",
											x.owner,
											isProxyReceiver(x) ? ` · ${receiverOf(x)}代收` : " · 本人收",
											x.source ? ` · ${x.source}` : ""
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: ["¥", money(x.amount)]
										})]
									}, x.id))]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-xl border border-line bg-surface p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "text-sm font-semibold",
										children: [rangeLabelText, " 考勤影像资料"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-muted",
										children: "月份上的现场考勤表/文件，可查看、下载、复制、替换、删除。"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "mt-3 space-y-2",
										children: [(attendanceDocs || []).filter((d) => span.some((x) => x.year === d.year && x.month === d.month)).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												d.year,
												"年",
												d.month,
												"月 · ",
												d.fileName,
												d.remark ? ` · ${d.remark}` : ""
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocActions, {
												id: d.id,
												kind: "attendance",
												fileName: d.fileName,
												readOnly: !canEditDocs,
												suggest: `考勤-${d.year}年${d.month}月`,
												taken: (attendanceDocs || []).map((x) => x.fileName),
												onReplaced: (name$1) => {
													if (blockedWrite("attendance.edit", permLabel("attendance.edit"))) return;
													patchAttendanceDoc(d.id, { fileName: name$1 });
												},
												onDeleted: () => {
													if (blockedWrite("attendance.edit", permLabel("attendance.edit"))) return;
													removeAttendanceDocs([d.id]);
												}
											})]
										}, d.id)), (attendanceDocs || []).filter((d) => span.some((x) => x.year === d.year && x.month === d.month)).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "text-muted",
											children: "该区间没有考勤影像。到「月度考勤」里上传。"
										}) : null]
									})
								]
							})] }) : null
						] }) : people.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "还没有人员。先在「人员」里添加。"
						}) : matches.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-warn",
							children: "人员档案存在同名，历史记录无法按姓名可靠区分。请先核对人员档案及历史记录。"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: name ? "未找到该姓名，请选择已有人员。" : content === "attendance" ? "选择人员后显示出勤天数、加班小时和备注。" : "选择人员后显示工资、考勤、发放和影像；也可先选择人员打印工资条。"
						})
					]
				}),
				canPrint && (printKind === "query" || content === "attendance") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuerySheet, {
					content,
					label: rangeLabelText,
					paymentLabel: paymentRangeLabel,
					person: scope === "person" ? result : void 0,
					team: scope === "team" ? teamSummary : void 0,
					teamLabel
				}) : null,
				content === "wage" && canPrint && printKind === "slips" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayslipSheets, {
					slips: effectiveSlips,
					rangeLabel: `考勤：${rangeLabelText}；打款：${paymentRangeLabel}`,
					printMode
				}) : null
			]
		})
	});
}
export { QueryPage as component };
