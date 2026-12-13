import { a as sumQuantity, n as numOrWarn, t as numOr } from "./num-Dlq2IpKh.js";
import { s as uid } from "./utils-ByBPGW40.js";
import { s as round2, v as parseDateYmd } from "./wage-Bs1wF8aN.js";
function nameKey(v) {
	return String(v ?? "").trim();
}
function receiverOf(p) {
	return nameKey(p.receiver) || nameKey(p.owner);
}
function ownerKey(p) {
	return nameKey(p.owner);
}
function isProxyReceiver(p) {
	return receiverOf(p) !== ownerKey(p);
}
function parseIdCard(idCard) {
	const s = (idCard || "").trim().toUpperCase();
	if (s.length !== 15 && s.length !== 18) return {
		gender: "",
		age: null,
		birthday: ""
	};
	try {
		let birth;
		let gcode;
		if (s.length === 18) {
			birth = /* @__PURE__ */ new Date(`${s.slice(6, 10)}-${s.slice(10, 12)}-${s.slice(12, 14)}T00:00:00`);
			gcode = Number(s[16]);
		} else {
			birth = /* @__PURE__ */ new Date(`19${s.slice(6, 8)}-${s.slice(8, 10)}-${s.slice(10, 12)}T00:00:00`);
			gcode = Number(s[14]);
		}
		if (Number.isNaN(birth.getTime())) return {
			gender: "",
			age: null,
			birthday: ""
		};
		const yIn = Number(s.length === 18 ? s.slice(6, 10) : "19" + s.slice(6, 8));
		const mIn = Number(s.slice(s.length === 18 ? 10 : 8, s.length === 18 ? 12 : 10));
		const dIn = Number(s.slice(s.length === 18 ? 12 : 10, s.length === 18 ? 14 : 12));
		if (birth.getFullYear() !== yIn || birth.getMonth() + 1 !== mIn || birth.getDate() !== dIn) return {
			gender: "",
			age: null,
			birthday: ""
		};
		const gender = gcode % 2 === 1 ? "男" : "女";
		const today = /* @__PURE__ */ new Date();
		let age = today.getFullYear() - birth.getFullYear();
		const md = today.getMonth() - birth.getMonth();
		if (md < 0 || md === 0 && today.getDate() < birth.getDate()) age -= 1;
		const y = birth.getFullYear();
		const m = String(birth.getMonth() + 1).padStart(2, "0");
		const d = String(birth.getDate()).padStart(2, "0");
		return {
			gender,
			age,
			birthday: `${y}-${m}-${d}`
		};
	} catch {
		return {
			gender: "",
			age: null,
			birthday: ""
		};
	}
}
function validateIdCard(idCard) {
	const s = (idCard || "").trim().toUpperCase();
	if (!s) return "";
	if (/^\d{15}$/.test(s)) {
		const yy = Number(s.slice(6, 8));
		const year = yy >= 70 ? 1900 + yy : 2e3 + yy;
		const birth$1 = /* @__PURE__ */ new Date(`${year}-${s.slice(8, 10)}-${s.slice(10, 12)}T00:00:00`);
		if (Number.isNaN(birth$1.getTime())) return "身份证号中的出生日期无效";
		if (birth$1.getMonth() + 1 !== Number(s.slice(8, 10)) || birth$1.getDate() !== Number(s.slice(10, 12))) return "身份证号中的出生日期无效";
		return "";
	}
	if (s.length < 18) return `身份证号应为 15 位或 18 位（现在是 ${s.length} 位）`;
	if (s.length > 18) return "身份证号应为 18 位";
	if (!/^\d{17}[\dX]$/.test(s)) return "身份证号格式不对：前 17 位数字，末位数字或 X";
	const birth = /* @__PURE__ */ new Date(`${s.slice(6, 10)}-${s.slice(10, 12)}-${s.slice(12, 14)}T00:00:00`);
	if (Number.isNaN(birth.getTime())) return "身份证号中的出生日期无效";
	if (birth.getMonth() + 1 !== Number(s.slice(10, 12)) || birth.getDate() !== Number(s.slice(12, 14))) return "身份证号中的出生日期无效";
	const w = [
		7,
		9,
		10,
		5,
		8,
		4,
		2,
		1,
		6,
		3,
		7,
		9,
		10,
		5,
		8,
		4,
		2
	];
	const codes = "10X98765432";
	let sum = 0;
	for (let i = 0; i < 17; i++) sum += Number(s[i]) * w[i];
	if (codes[sum % 11] !== s[17]) return "身份证号校验码不对，请核对";
	return "";
}
function overAgeLabel(age, gender) {
	if (age == null) return "";
	return age >= (gender === "女" ? 45 : 55) ? "超龄" : "未超龄";
}
function normalizeIdDate(value, allowLong = false) {
	const t = String(value ?? "").trim();
	if (!t) return "";
	if (allowLong && /长期/.test(t)) return "长期";
	return parseDateYmd(t) || t;
}
function indexRecordsById(rows) {
	const index = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const valid = typeof row.id === "string" && row.id.trim() && !index.has(row.id);
		index.set(row.id, valid ? row : null);
	}
	return index;
}
function uniqueTargetIds(rows, ids) {
	const index = indexRecordsById(rows);
	const targets = new Set(ids);
	return ids.length && targets.size === ids.length && ids.every((id) => index.get(id)) ? targets : null;
}
var isIterable = (obj) => Symbol.iterator in obj;
var hasIterableEntries = (value) => "entries" in value;
var compareEntries = (valueA, valueB) => {
	const mapA = valueA instanceof Map ? valueA : new Map(valueA.entries());
	const mapB = valueB instanceof Map ? valueB : new Map(valueB.entries());
	if (mapA.size !== mapB.size) return false;
	for (const [key, value] of mapA) if (!mapB.has(key) || !Object.is(value, mapB.get(key))) return false;
	return true;
};
var compareIterables = (valueA, valueB) => {
	const iteratorA = valueA[Symbol.iterator]();
	const iteratorB = valueB[Symbol.iterator]();
	let nextA = iteratorA.next();
	let nextB = iteratorB.next();
	while (!nextA.done && !nextB.done) {
		if (!Object.is(nextA.value, nextB.value)) return false;
		nextA = iteratorA.next();
		nextB = iteratorB.next();
	}
	return !!nextA.done && !!nextB.done;
};
function shallow(valueA, valueB) {
	if (Object.is(valueA, valueB)) return true;
	if (typeof valueA !== "object" || valueA === null || typeof valueB !== "object" || valueB === null) return false;
	if (Object.getPrototypeOf(valueA) !== Object.getPrototypeOf(valueB)) return false;
	if (isIterable(valueA) && isIterable(valueB)) {
		if (hasIterableEntries(valueA) && hasIterableEntries(valueB)) return compareEntries(valueA, valueB);
		return compareIterables(valueA, valueB);
	}
	return compareEntries({ entries: () => Object.entries(valueA) }, { entries: () => Object.entries(valueB) });
}
const PAY_METHODS = [
	"现金",
	"转账",
	"微信",
	"支付宝",
	"对公",
	"其他"
];
function expenseEditMatches(list, id, session) {
	if (typeof id !== "string" || !id.trim() || session.voucherPeers.some((row) => typeof row.id !== "string" || !row.id.trim())) return false;
	const originals = new Map(session.voucherPeers.map((row) => [row.id, row]));
	if (originals.size !== session.voucherPeers.length || originals.has(id)) return false;
	if (session.expected) {
		if (session.expected.id !== id) return false;
		originals.set(id, session.expected);
	}
	const matched = /* @__PURE__ */ new Set();
	for (const item of list) {
		if (item.id !== id && !originals.has(item.id)) continue;
		if (matched.has(item.id) || !shallow(originals.get(item.id), item)) return false;
		matched.add(item.id);
	}
	return matched.size === originals.size;
}
function needsVoucher(method) {
	return (method || "现金") !== "现金";
}
function expenseFormFromDraft(draft) {
	return {
		...draft,
		payBank: draft.payBank || (!draft.payCardNo ? draft.payAccount : "") || "",
		payCardNo: draft.payCardNo || "",
		payoutDate: draft.status === "已报销" ? draft.payoutDate || "" : ""
	};
}
var text = (value) => String(value ?? "").trim();
var common = (rows, field) => {
	const value = text(rows[0]?.[field]);
	return rows.length && rows.every((row) => text(row[field]) === value) ? value : "";
};
var validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && parseDateYmd(value) === value;
var joined = (values) => [...new Set(values.filter(Boolean))].join("、");
var snapshot = (row) => JSON.parse(JSON.stringify(row));
function expenseReceiptDate(row) {
	return parseDateYmd(row.payoutDate) || parseDateYmd(row.reimbursedAt);
}
function expenseReceiptDateChanges(rows, date) {
	return rows.filter((row) => row.status === "已报销" && expenseReceiptDate(row) !== date);
}
function expensePayoutBatches(expenses) {
	const groups = /* @__PURE__ */ new Map();
	for (const row of expenses) {
		if (!row.payoutId) continue;
		const rows = groups.get(row.payoutId) || [];
		rows.push(row);
		groups.set(row.payoutId, rows);
	}
	return [...groups].map(([id, rows]) => {
		const dates = rows.map((row) => expenseReceiptDate(row) || parseDateYmd(row.date) || parseDateYmd(row.period));
		const status = rows.every((row) => row.status === rows[0].status) ? rows[0].status : "状态不一致";
		const issues = [];
		if (status === "状态不一致") issues.push("收款状态不一致");
		if (new Set(rows.filter((row) => row.status === "已报销").map(expenseReceiptDate)).size > 1) issues.push("收款日期不一致");
		for (const [field, label] of [
			["forWhom", "收款人"],
			["payBank", "开户行"],
			["payCardNo", "收款账户"],
			["payoutMethod", "收款方式"],
			["payoutFileName", "收款凭证"]
		]) if (new Set(rows.map((row) => text(row[field]))).size > 1) issues.push(`${label}不一致`);
		return {
			id,
			rows,
			total: round2(sumQuantity(rows.map((row) => numOr(row.amount, 0)))),
			status,
			date: dates.sort().at(-1) || "",
			claimant: joined(rows.map((row) => text(row.claimant))),
			payee: joined(rows.map((row) => text(row.forWhom))),
			fileName: common(rows, "payoutFileName"),
			issues
		};
	}).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}
function expensePayoutDraft(rows) {
	const claimant = common(rows, "claimant");
	const status = rows.length && rows.every((row) => row.status === "已报销") ? "已报销" : "未报销";
	const sameAccount = rows.length > 0 && rows.every((row) => [
		"forWhom",
		"payBank",
		"payCardNo"
	].every((field) => text(row[field]) === text(rows[0][field])));
	const forWhom = sameAccount ? common(rows, "forWhom") : "";
	const completeAccount = sameAccount && !!forWhom && !!common(rows, "payBank") && !!common(rows, "payCardNo");
	const paidRows = rows.filter((row) => row.status === "已报销");
	const firstPaidDate = paidRows.length ? expenseReceiptDate(paidRows[0]) : "";
	const date = firstPaidDate && paidRows.every((row) => expenseReceiptDate(row) === firstPaidDate) ? firstPaidDate : "";
	return {
		claimant,
		forWhom: forWhom || claimant,
		payBank: completeAccount ? common(rows, "payBank") : "",
		payCardNo: completeAccount ? common(rows, "payCardNo") : "",
		payoutMethod: common(rows, "payoutMethod") || "转账",
		payoutDate: date,
		status
	};
}
function selectedRows(all, ids) {
	if (!ids.length) throw new Error("请先选择报销明细");
	if (new Set(ids).size !== ids.length || ids.some((id) => typeof id !== "string" || !id.trim())) throw new Error("所选明细重复或编号无效，请重新选择");
	const selected = new Set(ids);
	const rows = all.filter((row) => selected.has(row.id));
	if (rows.length !== ids.length || new Set(rows.map((row) => row.id)).size !== ids.length) throw new Error("所选明细已变化或被删除，请重新打开");
	return rows;
}
function assertCompleteGroups(all, rows) {
	const selected = new Set(rows.map((row) => row.id));
	const groups = new Set(rows.map((row) => row.payoutId).filter(Boolean));
	if (all.some((row) => groups.has(row.payoutId) && !selected.has(row.id))) throw new Error("必须打开完整收款批次后操作，不能只修改其中几笔");
}
function planExpensePayout(args) {
	const { all, ids, editingId, draft, payoutId, fileName } = args;
	const rows = selectedRows(all, ids);
	if (editingId) {
		const existing = all.filter((row) => row.payoutId === editingId);
		if (!existing.length) throw new Error("该收款批次已变化，请重新打开");
		const selected$1 = new Set(ids);
		if (existing.some((row) => !selected$1.has(row.id))) throw new Error("请保留本批全部明细，解除批次需单独操作");
		if (rows.some((row) => row.payoutId && row.payoutId !== editingId)) throw new Error("不能把其他收款批次并入本批");
	} else if (rows.some((row) => row.payoutId)) throw new Error("所选明细已有收款批次，请从该批次打开，不要重新合并");
	if (!text(payoutId)) throw new Error("收款批次编号为空，请重新打开");
	const selected = new Set(ids);
	if (all.some((row) => row.payoutId === payoutId && !selected.has(row.id))) throw new Error("收款批次编号已被其他明细使用，请重新打开");
	if (draft.status !== "已报销" && draft.status !== "未报销") throw new Error("请选择收款状态");
	if (!PAY_METHODS.includes(draft.payoutMethod)) throw new Error("请选择收款方式");
	const date = text(draft.payoutDate);
	if (draft.status === "已报销") {
		if (!text(draft.forWhom)) throw new Error("请填写收款人");
		if (rows.some((row) => !text(row.claimant) && !text(draft.claimant))) throw new Error("请给未填报销人的明细补填报销人");
		if (draft.payoutMethod !== "现金" && (!text(draft.payBank) || !text(draft.payCardNo))) throw new Error("非现金收款需填写开户行和账户");
		if (!validDate(date)) throw new Error("请填写有效的收款日期");
	}
	return {
		before: rows.map(snapshot),
		after: rows.map((row) => ({
			...snapshot(row),
			claimant: text(row.claimant) ? row.claimant : text(draft.claimant),
			forWhom: text(draft.forWhom),
			payBank: text(draft.payBank),
			payCardNo: text(draft.payCardNo),
			payAccount: [draft.payBank, draft.payCardNo].map(text).filter(Boolean).join(" "),
			payoutMethod: draft.payoutMethod,
			payoutDate: draft.status === "已报销" ? date : "",
			reimbursedAt: draft.status === "未报销" ? "" : row.status === "已报销" && expenseReceiptDate(row) === date && text(row.reimbursedAt) ? row.reimbursedAt : date,
			status: draft.status,
			payoutId,
			payoutFileName: text(fileName)
		})),
		...editingId ? { groupId: editingId } : {}
	};
}
function planDissolveExpensePayout(all, ids, resetPaid) {
	const rows = selectedRows(all, ids);
	assertCompleteGroups(all, rows);
	const groups = [...new Set(rows.map((row) => row.payoutId).filter(Boolean))];
	return {
		before: rows.map(snapshot),
		after: rows.map((row) => ({
			...snapshot(row),
			payoutId: "",
			payoutFileName: "",
			...resetPaid ? {
				status: "未报销",
				payoutDate: "",
				reimbursedAt: ""
			} : {}
		})),
		...groups.length === 1 ? { groupId: groups[0] } : {}
	};
}
function stable(value) {
	if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
	if (value && typeof value === "object") return `{${Object.entries(value).filter(([, v]) => v !== void 0).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(",")}}`;
	return JSON.stringify(value) ?? "null";
}
function expenseBatchMatches(all, before, groupId) {
	if (!before.length || before.some((row) => !row.id) || new Set(before.map((row) => row.id)).size !== before.length) return false;
	const current = indexRecordsById(all);
	if (before.some((row) => !current.get(row.id) || stable(current.get(row.id)) !== stable(row))) return false;
	const groups = new Set(before.map((row) => row.payoutId).filter(Boolean));
	if (groupId) groups.add(groupId);
	for (const id of groups) {
		const expected = new Set(before.filter((row) => row.payoutId === id).map((row) => row.id));
		const actual = all.filter((row) => row.payoutId === id);
		if (actual.length !== expected.size || actual.some((row) => !expected.has(row.id))) return false;
	}
	return true;
}
var PAYOUT_FIELDS = new Set([
	"claimant",
	"forWhom",
	"payBank",
	"payCardNo",
	"payAccount",
	"payoutId",
	"payoutFileName",
	"payoutMethod",
	"payoutDate",
	"reimbursedAt",
	"status"
]);
function canApplyExpenseBatch(all, before, after, groupId) {
	if (!expenseBatchMatches(all, before, groupId) || before.length !== after.length) return false;
	const originals = new Map(before.map((row) => [row.id, row]));
	const selected = new Set(before.map((row) => row.id));
	const otherGroups = new Set(all.filter((row) => !selected.has(row.id)).map((row) => row.payoutId).filter(Boolean));
	if (new Set(after.map((row) => row.id)).size !== after.length) return false;
	return after.every((row) => {
		const original = originals.get(row.id);
		if (!original || row.status !== "已报销" && row.status !== "未报销") return false;
		const withoutPayout = (value) => Object.fromEntries(Object.entries(value).filter(([field]) => !PAYOUT_FIELDS.has(field)));
		if (stable(withoutPayout(original)) !== stable(withoutPayout(row))) return false;
		return !row.payoutId || !otherGroups.has(row.payoutId);
	});
}
function contractKey(c) {
	return JSON.stringify([
		c.year,
		(c.code || "").trim(),
		(c.name || "").trim()
	]);
}
const CONTRACT_STATUSES = [
	"在建",
	"完工",
	"总版图",
	"初审",
	"终审",
	"分包结算",
	"结算完成",
	"结算已开票",
	"质保期",
	"退质保金",
	"完成"
];
function normalizeContractStatus(raw) {
	const s = String(raw || "").trim();
	if (CONTRACT_STATUSES.includes(s)) return s;
	if (/退质保/.test(s)) return "退质保金";
	if (/质保/.test(s)) return "质保期";
	if (/结算已开票|已开票/.test(s)) return "结算已开票";
	if (/结算完成/.test(s)) return "结算完成";
	if (/分包结算/.test(s)) return "分包结算";
	if (/总版图/.test(s)) return "总版图";
	if (/终审|审计/.test(s)) return "终审";
	if (/初审/.test(s)) return "初审";
	if (/完工/.test(s)) return "完工";
	if (/完成/.test(s)) return "完成";
	if (/结算/.test(s)) return "分包结算";
	return "在建";
}
function emptyContract(year) {
	return {
		id: uid(),
		year,
		code: "",
		name: "",
		contractor: "",
		subcontractor: "",
		contractAmount: 0,
		taxRate: 9,
		reportTaxMode: "excl",
		payRatio: 80,
		warrantyStart: "",
		warrantyEnd: "",
		hasDeposit: false,
		depositAmount: 0,
		manager: "",
		status: "在建",
		prelimAmount: 0,
		settleReceivable: 0,
		remark: "",
		hasPaper: true,
		noContractReason: "",
		scanFileName: ""
	};
}
function splitTax(amount, taxRate, mode) {
	const rate = (taxRate || 0) / 100;
	const n = amount || 0;
	if (mode === "incl") return {
		entered: n,
		incl: n,
		excl: rate > 0 ? round2(n / (1 + rate)) : n
	};
	return {
		entered: n,
		excl: n,
		incl: round2(n * (1 + rate))
	};
}
function normalizeEntry(e) {
	const amount = round2(numOrWarn(e.amount, 0, "合同明细.金额"));
	const taxRate = numOrWarn(e.taxRate, 0, "合同明细.税率");
	let amountExcl = numOrWarn(e.amountExcl, 0, "合同明细.不含税金额");
	if (e.kind === "invoice" && amount && !amountExcl && taxRate > 0) amountExcl = round2(amount / (1 + taxRate / 100));
	const payTo = e.kind === "receipt" ? e.payTo === "worker" ? "worker" : "sub" : "";
	return {
		id: e.id || uid(),
		contractId: e.contractId,
		kind: e.kind,
		date: e.date || "",
		amount,
		amountExcl,
		taxRate,
		workerPay: numOrWarn(e.workerPay, 0, "合同明细.代付金额"),
		workerPayDate: e.workerPayDate || "",
		payTo,
		no: e.no || "",
		remark: e.remark || "",
		fileName: e.fileName || "",
		workerFileName: e.workerFileName || ""
	};
}
function contractEntryChanges(before, after) {
	const labels = [
		["date", "日期"],
		["amount", "金额"],
		["amountExcl", "不含税"],
		["taxRate", "税率"],
		["payTo", "收款去向"],
		["no", "单号"],
		["remark", "备注"],
		["fileName", "影像文件"]
	];
	const show = (k, v) => {
		if (k === "payTo") return v === "worker" ? "代付农民工" : v === "sub" ? "到分包" : "";
		if (v === void 0 || v === null || v === "") return "";
		return String(v);
	};
	const out = [];
	for (const [k, label] of labels) {
		const a = show(k, before?.[k]);
		const b = show(k, after?.[k]);
		if (a !== b) out.push(`${label}：${a || "（空）"} → ${b || "（空）"}`);
	}
	return out;
}
function splitLegacyReceipts(entries) {
	const out = [];
	for (const raw of entries) {
		const e = normalizeEntry(raw);
		if (e.kind !== "receipt") {
			out.push(e);
			continue;
		}
		if (raw.payTo === "worker" || raw.payTo === "sub") {
			out.push(e);
			continue;
		}
		const w = numOrWarn(raw.workerPay, 0, "收款.代付金额");
		const sub = round2(numOrWarn(raw.amount, 0, "收款.金额") - w);
		if (w > 0 && sub > 0) {
			out.push(normalizeEntry({
				...e,
				payTo: "sub",
				amount: sub,
				workerPay: 0
			}));
			out.push(normalizeEntry({
				...e,
				id: uid(),
				payTo: "worker",
				amount: w,
				date: raw.workerPayDate || e.date,
				fileName: raw.workerFileName || "",
				workerPay: 0
			}));
		} else if (w > 0) out.push(normalizeEntry({
			...e,
			payTo: "worker",
			amount: w,
			date: raw.workerPayDate || e.date
		}));
		else out.push(normalizeEntry({
			...e,
			payTo: "sub"
		}));
	}
	return out;
}
function contractRollup(c, entries) {
	const mine = entries.filter((e) => e.contractId === c.id);
	const report = round2(mine.filter((e) => e.kind === "report").reduce((s, e) => s + (e.amount || 0), 0));
	const invoice = round2(mine.filter((e) => e.kind === "invoice").reduce((s, e) => s + (e.amount || 0), 0));
	const invoiceExcl = round2(mine.filter((e) => e.kind === "invoice").reduce((s, e) => s + (e.amountExcl || 0), 0));
	const recs = mine.filter((e) => e.kind === "receipt");
	const workerPay = round2(recs.filter((e) => e.payTo === "worker").reduce((s, e) => s + (e.amount || 0), 0));
	const subPay = round2(recs.filter((e) => e.payTo !== "worker").reduce((s, e) => s + (e.amount || 0), 0));
	const paid = round2(workerPay + subPay);
	const tax = splitTax(report, c.taxRate, c.reportTaxMode || "excl");
	const receivable = round2(tax.incl * ((c.payRatio || 0) / 100));
	const remain = round2(invoice - paid);
	const dueRemain = round2(receivable - paid);
	return {
		report,
		reportIncl: tax.incl,
		reportExcl: tax.excl,
		invoice,
		invoiceExcl,
		receipt: paid,
		workerPay,
		subPay,
		payable: receivable,
		remain,
		dueRemain
	};
}
const TEAM_NAME_LIMIT = 100;
function availableTeamNames(teams = [], people = []) {
	return [...new Set([...teams.map((team) => team.name), ...people.map((person) => person.team)].filter((name) => typeof name === "string" && name.trim()).map((name) => name.trim()))].sort((a, b) => a.localeCompare(b, "zh-CN"));
}
function teamNameError(raw, teams, people = []) {
	const name = raw.trim();
	if (!name) return "请填写班组名称";
	if (name.length > 100) return `班组名称最多 100 字`;
	if (availableTeamNames(teams, people).some((value) => value.trim() === name)) return "已有同名班组，请直接选择";
	return "";
}
function mergeTeams(existing, incoming) {
	const teams = existing.slice();
	const ids = new Set(teams.map((team) => team.id));
	for (const row of incoming) {
		if (teamNameError(row.name, teams)) continue;
		const id = row.id && !ids.has(row.id) ? row.id : uid();
		teams.push({
			id,
			name: row.name.trim()
		});
		ids.add(id);
	}
	return {
		teams,
		added: teams.length - existing.length
	};
}
export { overAgeLabel as A, expenseEditMatches as C, indexRecordsById as D, shallow as E, ownerKey as F, receiverOf as I, validateIdCard as M, isProxyReceiver as N, uniqueTargetIds as O, nameKey as P, PAY_METHODS as S, needsVoucher as T, expensePayoutDraft as _, CONTRACT_STATUSES as a, planDissolveExpensePayout as b, contractRollup as c, normalizeEntry as d, splitLegacyReceipts as f, expensePayoutBatches as g, expenseBatchMatches as h, teamNameError as i, parseIdCard as j, normalizeIdDate as k, emptyContract as l, canApplyExpenseBatch as m, availableTeamNames as n, contractEntryChanges as o, splitTax as p, mergeTeams as r, contractKey as s, TEAM_NAME_LIMIT as t, normalizeContractStatus as u, expenseReceiptDate as v, expenseFormFromDraft as w, planExpensePayout as x, expenseReceiptDateChanges as y };
