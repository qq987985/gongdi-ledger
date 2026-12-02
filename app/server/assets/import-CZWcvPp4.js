import { V as __toESM, c as require_jsx_runtime } from "../server.js";
import "./perms-m4JGqyez.js";
import "./utils-Iyq735Fd.js";
import "./teams-B0mCT0Ko.js";
import "./excel-CDFq1QQb.js";
import "./audit-diff-99U35XcF.js";
import "./store-DJQ7pc4Y.js";
import "./nas-sync-CjGuU_b9.js";
import "./file-pick-BWRGr_bg.js";
import "./button-hOHSZgXB.js";
import "./input-DxfZs1SQ.js";
import { n as Need } from "./can-BPTQFaAR.js";
import "./use-book-resource-href-CWT6KF5V.js";
import { c as TplLink, i as FullBookImport, n as ContractImport, o as PaymentImport, r as ExpenseImport, s as PeopleImport, t as AttendanceImport } from "./excel-import-BbjII2hj.js";
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function ImportPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Need, {
		perm: "import.use",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-semibold",
					children: "导入"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "先下模板、按模板填好，再上传。考勤导入前可核对目标年月。要导出请到「导出」页。"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border border-line bg-surface p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "分模块导入"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "各项独立导入，确认前可核对新增或覆盖范围。参保人员请在「团体保险」里选择保单后导入。"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid gap-4 md:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-surface p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold",
											children: "人员"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-muted",
											children: "新姓名可直接新增。已有人员可勾选覆盖，文件未提供的列保留原值。"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TplLink, {
												href: "/api/file/people-template",
												filename: "人员导入模板.xlsx"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeopleImport, {})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-surface p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold",
											children: "考勤"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-muted",
											children: "月份、姓名、工天、加班、补助、扣款。"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TplLink, {
												href: "/api/file/attendance-template",
												filename: "考勤导入模板.xlsx"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttendanceImport, {})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-surface p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold",
											children: "发放"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-muted",
											children: "实际收款人、金额、日期、发放方、收款人。"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TplLink, {
												href: "/api/file/payment-template",
												filename: "发放记录导入模板.xlsx"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentImport, {})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-surface p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold",
											children: "报销"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-muted",
											children: "项目、金额、支付方式、报销人、收款人、开户行、打款账户。"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TplLink, {
												href: "/api/file/expense-template",
												filename: "报销单导入模板.xlsx"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpenseImport, {})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-surface p-5 md:col-span-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-semibold",
											children: "合同"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-muted",
											children: "项目名称、金额、进度、报量 / 开票 / 收款。按年+名称+编号去重。"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TplLink, {
												href: "/api/file/contract-template",
												filename: "合同导入模板.xlsx"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContractImport, {})]
										})
									]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border border-dashed border-line-strong bg-bg-elevated p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "导入整本台账 / 从备份恢复"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted",
							children: [
								"一次写入人员、各年月考勤、发放、报销、合同+明细、保险+参保人 ——",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "「设置 → 数据 → 立即备份 Excel」生成的备份文件直接用这里恢复" }),
								"（备份文件里含合同 5 张表）。 同键记录（同名人员 / 同保单号 / 重复的发放、报销、合同）会跳过、现有数据保留； 同一人同一月的考勤会用文件里的那一行覆盖； 影像附件（证件照、合同扫描件、报销凭证）不在 Excel 口径内，恢复后要人工核对文件还在不在。"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FullBookImport, {})
						})
					]
				})
			]
		})
	});
}
export { ImportPage as component };
