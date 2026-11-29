import { t as Link } from "./link-C8A9580o.js";
import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { a as can, f as subscribePerms } from "./perms-m4JGqyez.js";
import { a as money, t as cn } from "./utils-Iyq735Fd.js";
import { p as derivedYears } from "./wage-DLV8gqjI.js";
import { E as overAgeLabel, n as availableTeamNames } from "./teams-B0mCT0Ko.js";
import { a as teamRows, i as summarizeYear, n as fallbackPayYear } from "./attendance-summary-C3sxvyo0.js";
import "./audit-diff-99U35XcF.js";
import { n as useApp } from "./store-DJQ7pc4Y.js";
import { i as useCan, t as Can } from "./can-Dm5yXuXz.js";
import { t as contractPayable } from "./contracts-totals-CQwl6xqE.js";
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function Home() {
	const store = useApp();
	const { year, people, attendance, payments, contracts, contractEntries, setYear } = store;
	const uiStyle = useApp((s) => s.uiStyle);
	const years = derivedYears(store);
	const fallbackYear = fallbackPayYear(store);
	const summary = import_react.useMemo(() => summarizeYear({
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
	const { should, paid, proxyAmt, pendingAmt, proxyCount: proxy, filledMonths: monthsFilled } = summary;
	const teams = import_react.useMemo(() => availableTeamNames(store.teams, people), [store.teams, people]);
	const rows = import_react.useMemo(() => teamRows(people, teams), [people, teams]);
	const overPeople = people.filter((p) => overAgeLabel(p.age, p.gender) === "超龄");
	const over = overPeople.length;
	const noWage = people.filter((p) => p.payType === "month" && !p.monthWage).length;
	const contractPay = contractPayable(contracts.filter((c) => c.year === year), contractEntries);
	return uiStyle === "classic" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassicHome, {
		year,
		years,
		peopleCount: people.length,
		teamCount: teams.length,
		monthsFilled,
		should,
		ambiguousCount: summary.ambiguousCount,
		noWage,
		paid,
		proxyAmt,
		pendingAmt,
		proxy,
		contractPay,
		teamRows: rows,
		over,
		overPeople,
		onYear: setYear
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewHome, {
		year,
		years,
		peopleCount: people.length,
		teamCount: teams.length,
		monthsFilled,
		should,
		ambiguousCount: summary.ambiguousCount,
		noWage,
		paid,
		proxyAmt,
		pendingAmt,
		proxy,
		contractPay,
		maxTeam: Math.max(1, ...rows.map((r) => r.count)),
		teamRows: rows,
		over,
		overPeople,
		onYear: setYear
	});
}
function paidHint(p) {
	const bits = [];
	if (p.proxyAmt) bits.push(`其中代发 ¥${money(p.proxyAmt)}（${p.proxy} 笔）`);
	else if (p.proxy) bits.push(`其中代发 ${p.proxy} 笔`);
	if (p.pendingAmt) bits.push(`待发 ¥${money(p.pendingAmt)}`);
	return bits.length ? `${bits.join(" · ")} · 含代发` : "含代发";
}
function NewHome(p) {
	const unavailable = p.monthsFilled < 12 ? `${12 - p.monthsFilled} 个月没录` : "全年录齐";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "hero-banner rounded-xl bg-gradient-to-r from-accent-strong via-accent to-violet-500 p-5 text-white shadow-panel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "font-display text-xl font-semibold",
								children: [p.year, " 年 · 总览"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-white/85",
								children: p.peopleCount ? `在册 ${p.peopleCount} 人 · ${p.teamCount} 个班组 · ${unavailable}${p.pendingAmt ? ` · 待发放 ¥${money(p.pendingAmt)}` : ""}` : "还没有人员。到「导入」下载模板导入吧。"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "min-w-0 flex-1" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								{
									to: "/attendance",
									label: "📅 录入考勤",
									perm: "attendance.view"
								},
								{
									to: "/payments",
									label: "💰 新增发放",
									perm: "payments.view"
								},
								{
									to: "/export",
									label: "⬇️ 导出台账",
									perm: "export.use"
								}
							].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Can, {
								perm: h.perm,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: h.to,
									className: "inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/15 px-3.5 text-sm text-white transition-colors hover:bg-white/25",
									children: h.label
								})
							}, h.to))
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "flex flex-wrap items-center gap-2",
				children: p.years.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => p.onYear(y),
					className: cn("chip", y === p.year && "on"),
					children: [y, "年"]
				}, y))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "在册人员",
						value: String(p.peopleCount),
						hint: `${p.teamCount} 个班组 · 各年共用`,
						icon: "👥",
						tone: "bg-pink-100 text-pink-600"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "已录月份",
						value: `${p.monthsFilled} / 12`,
						hint: `${p.year} 年`,
						icon: "📆",
						tone: "bg-cyan-100 text-cyan-600"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "应发合计",
						value: `¥${money(p.should)}`,
						hint: p.ambiguousCount ? `${p.ambiguousCount} 组同名待核对，应发暂未计入` : p.noWage ? `${p.noWage} 人未设工资` : "已按规则计算",
						icon: "¥",
						tone: "bg-green-100 text-green-600"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "已发放",
						value: `¥${money(p.paid)}`,
						hint: paidHint(p),
						icon: "💸",
						tone: "bg-orange-100 text-orange-600"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: `${p.year} 年应收`,
						value: `¥${money(p.contractPay)}`,
						hint: "含税报量 × 合同比例",
						icon: "📄",
						tone: "bg-violet-100 text-violet-600"
					})
				]
			}),
			p.pendingAmt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-subtle",
				children: [
					"无日期的待发放记录按当前年份（",
					p.year,
					"）显示，不计入「已发放」。"
				]
			}) : null,
			p.noWage > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-warn-bg bg-warn-bg px-4 py-3 text-sm text-warn",
				children: [
					"还有 ",
					p.noWage,
					" 人没设工资，会算成 0。到「人员」填写，或在「设置」里批量设置。加班选按小时或按折算。"
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-line bg-surface p-5 shadow-panel",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "班组"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-4 space-y-3",
						children: [p.teamRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.team }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums text-muted",
								children: [r.count, " 人"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1.5 h-2 overflow-hidden rounded-full bg-bg-elevated",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
								className: "block h-full rounded-full bg-accent",
								style: { width: `${Math.round(r.count / (p.maxTeam || 1) * 100)}%` }
							})
						})] }, r.key)), !p.teamRows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: "还没有班组。到「人员」创建班组，再新增人员。"
						}) : null]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-line bg-surface p-5 shadow-panel lg:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "快捷入口"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/people",
									title: "人员管理",
									desc: "增减人员、设工资规则、上传证件照",
									perm: "people.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/attendance",
									title: "月度考勤",
									desc: "12 个月格子，点进去录入",
									perm: "attendance.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/payments",
									title: "发放记录",
									desc: "实际收款人入账，收款人只是代收",
									perm: "payments.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/contracts",
									title: "合同管理",
									desc: "报量、开票、收款分开记，保证金独立",
									perm: "contracts.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/expenses",
									title: "报销单",
									desc: "未报销可勾选打印，现金不用传凭证",
									perm: "expenses.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/export",
									title: "导出",
									desc: "按年导出整本 Excel，WPS 可打开",
									perm: "export.use"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickHiddenNote, {}),
						p.over > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverAges, {
							className: "mt-4 rounded-lg bg-warn-bg px-3 py-2 text-xs text-warn",
							count: p.over,
							people: p.overPeople
						}) : null
					]
				})]
			})
		]
	});
}
function ClassicHome(p) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs font-medium tracking-widest text-muted",
					children: [p.year, " 年"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display mt-1 text-3xl font-semibold tracking-tight",
					children: "台账"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: p.peopleCount ? `当前工作年 ${p.year}。人员共用；考勤、发放、合同都按年查看。要加新年到「月度考勤」里点新增年。` : "还没有人员。到各模块下载模板导入，或到「导入」导入整本。"
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "flex flex-wrap items-center gap-2",
				children: p.years.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => p.onYear(y),
					className: `h-9 rounded-sm px-3 text-sm transition-colors duration-150 ${y === p.year ? "bg-accent text-accent-fg" : "border border-line bg-surface text-muted hover:text-ink"}`,
					children: [y, "年"]
				}, y))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "在册人员",
						value: String(p.peopleCount),
						hint: `${p.teamCount} 个班组 · 各年共用`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "已录月份",
						value: `${p.monthsFilled} / 12`,
						hint: `${p.year} 年`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "应发合计",
						value: `¥${money(p.should)}`,
						hint: p.ambiguousCount ? `${p.ambiguousCount} 组同名待核对，应发暂未计入` : p.noWage ? `${p.noWage} 人未设工资` : "已按规则计算"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "已发放",
						value: `¥${money(p.paid)}`,
						hint: paidHint(p)
					})
				]
			}),
			p.pendingAmt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-subtle",
				children: [
					"无日期的待发放记录按当前年份（",
					p.year,
					"）显示，不计入「已发放」。"
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "grid grid-cols-1 gap-3 md:grid-cols-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: `${p.year} 年应收`,
					value: `¥${money(p.contractPay)}`,
					hint: "含税报量 × 合同比例"
				})
			}),
			p.noWage > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-line bg-warn-bg px-4 py-3 text-sm text-warn",
				children: [
					"还有 ",
					p.noWage,
					" 人没设工资，会算成 0。到「人员」填写，或在「设置」里批量设置。加班选按小时或按折算。"
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-line bg-surface p-5 shadow-panel",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "班组"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-2",
						children: p.teamRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.team }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums text-muted",
								children: [r.count, " 人"]
							})]
						}, r.key))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-line bg-surface p-5 shadow-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "快捷入口"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid grid-cols-2 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/people",
									title: "人员管理",
									desc: "增减人员、设工资规则、上传证件照",
									perm: "people.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/attendance",
									title: "月度考勤",
									desc: "12 个月格子，点进去录入",
									perm: "attendance.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/payments",
									title: "发放记录",
									desc: "实际收款人入账，收款人只是代收",
									perm: "payments.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/contracts",
									title: "合同管理",
									desc: "报量、开票、收款分开记，保证金独立",
									perm: "contracts.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/expenses",
									title: "报销单",
									desc: "未报销可勾选打印，现金不用传凭证",
									perm: "expenses.view"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quick, {
									to: "/export",
									title: "导出",
									desc: "按年导出整本 Excel，WPS 可打开",
									perm: "export.use"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickHiddenNote, {}),
						p.over > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverAges, {
							className: "mt-4 text-xs text-warn",
							count: p.over,
							people: p.overPeople
						}) : null
					]
				})]
			})
		]
	});
}
function Kpi({ label, value, hint, icon, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-line bg-surface p-4 shadow-panel",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("flex size-10 shrink-0 items-center justify-center rounded-full text-sm", tone),
					children: icon
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 font-display text-xl font-semibold tabular-nums tracking-tight",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 text-xs text-subtle",
				children: hint
			})
		]
	});
}
function Stat({ label, value, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 font-display text-xl font-semibold tabular-nums tracking-tight",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 text-xs text-subtle",
				children: hint
			})
		]
	});
}
function Quick({ to, title, desc, perm }) {
	if (!useCan(perm)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: "rounded-xl border border-line bg-bg-elevated p-3 transition-colors duration-150 hover:border-accent hover:bg-accent-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-sm font-medium",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1 text-xs text-muted",
			children: desc
		})]
	});
}
function QuickHiddenNote() {
	const [, bump] = import_react.useState(0);
	import_react.useEffect(() => subscribePerms(() => bump((n) => n + 1)), []);
	const hidden = QUICK_PERMS.filter((p) => !can(p)).length;
	if (!hidden) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-3 text-xs text-subtle",
		children: [
			"另有 ",
			hidden,
			" 个入口因为当前账号没有权限，已隐藏。"
		]
	});
}
var QUICK_PERMS = [
	"people.view",
	"attendance.view",
	"payments.view",
	"contracts.view",
	"expenses.view",
	"export.use"
];
function maskIdCard(id) {
	const s = (id || "").trim();
	if (s.length <= 8) return s;
	return `${s.slice(0, 4)}********${s.slice(-4)}`;
}
function fmtBirthday(b) {
	const s = (b || "").trim();
	const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
	if (m) return `${Number(m[1])}年${Number(m[2])}月${Number(m[3])}日`;
	return s || "—";
}
function OverAges({ people, count, className }) {
	const [show, setShow] = import_react.useState(false);
	if (!count) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setShow((v) => !v),
			className: "inline-flex cursor-pointer items-center gap-1 font-medium underline decoration-dotted underline-offset-2 hover:opacity-90",
			children: [
				"超龄提醒：",
				count,
				" 人（男≥55 / 女≥45）",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px]",
					children: show ? "▲" : "▼"
				})
			]
		}), show ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 border-t border-line pt-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-1.5 text-xs font-semibold text-warn",
				children: "超龄人员名单"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "max-h-64 space-y-1 overflow-y-auto",
				children: people.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [p.name, p.gender ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-1 text-muted",
						children: p.gender
					}) : null] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fmtBirthday(p.birthday) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.idCard ? maskIdCard(p.idCard) : "—" })]
					})]
				}, p.id))
			})]
		}) : null]
	});
}
export { Home as component };
