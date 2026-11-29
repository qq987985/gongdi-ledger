import { s as uid } from "./utils-Iyq735Fd.js";
import { a as xlsx_exports, t as readSync } from "./xlsx-eGzm6qbh.js";
import { S as hasContent, a as monthPay, d as daysBetween, h as localToday, r as getWageAt, s as round2, v as parseDateYmd } from "./wage-DLV8gqjI.js";
import { A as nameKey, D as parseIdCard, F as parseNum, I as parseNumber, M as receiverOf, N as numOr, T as normalizeIdDate, _ as expenseReceiptDate, d as splitLegacyReceipts, f as splitTax, l as normalizeContractStatus, r as mergeTeams, s as contractRollup, u as normalizeEntry } from "./teams-B0mCT0Ko.js";
import { i as summarizeYear, r as indexPeopleByName, t as AMBIGUOUS_NAME_REMARK } from "./attendance-summary-C3sxvyo0.js";
const { utils } = xlsx_exports;
const isInsuranceSheet = (name) => /保险|参保|被保人|保单/.test(name);
const SKIP_SHEETS = new Set([
	"人员信息",
	"发放记录",
	"报销单",
	"汇总",
	"个人查询",
	"年度",
	"封面",
	"填写说明"
]);
function isDerivedSheet(name) {
	const n = String(name || "").trim().replace(/^\d{4}\s*年\s*/, "");
	if (SKIP_SHEETS.has(n)) return true;
	return /^(汇总|工天加班|资金对照|影像资料)/.test(n);
}
var TOTAL_ROW_RE = /^(合计|总计|小计|累计|总数|total|sum)$/i;
function isTotalRow(name) {
	return TOTAL_ROW_RE.test(String(name ?? "").replace(/\s/g, ""));
}
function hasPolicyColumns(row) {
	return [
		"保单号",
		"保险期开始",
		"保险期结束",
		"保险公司",
		"组合保单号"
	].some((key) => Object.hasOwn(row, key));
}
function hasCol(row, keys) {
	return keys.some((k) => k in row);
}
function numCell(row, keys) {
	return {
		has: hasCol(row, keys),
		n: parseNumber(pick(row, keys))
	};
}
function numOut(n) {
	if (typeof n === "number" && Number.isFinite(n)) return n;
	if (n == null || n === "") return "";
	const v = parseNumber(n);
	return Number.isFinite(v) ? v : "";
}
function cellStr(v, header = "") {
	if (v == null || v === "") return "";
	const dateCol = /日期|时间|有效期/.test(header);
	if (v instanceof Date && !Number.isNaN(v.getTime())) return parseDateYmd(v);
	if (typeof v === "number") {
		if (dateCol) return parseDateYmd(v) || String(v);
		return String(v);
	}
	const t = String(v).trim();
	if (dateCol) return parseDateYmd(t) || t;
	return t;
}
function sheetToRows(ws) {
	return utils.sheet_to_json(ws, {
		defval: "",
		raw: true
	}).map((row) => {
		const o = {};
		for (const [k, v] of Object.entries(row)) o[String(k).trim()] = cellStr(v, String(k));
		return o;
	});
}
function sheetRecords(ws) {
	const aoa = utils.sheet_to_json(ws, {
		header: 1,
		defval: "",
		raw: true
	});
	const headerIdx = aoa.findIndex((r) => r.some((c) => [
		"姓名",
		"实际收款人",
		"实际入账人",
		"入账人",
		"项目名称"
	].includes(String(c).trim())));
	if (headerIdx < 0) return sheetToRows(ws);
	const headers = aoa[headerIdx].map((c) => String(c).trim());
	const out = [];
	for (const row of aoa.slice(headerIdx + 1)) {
		const o = {};
		headers.forEach((h, i) => {
			if (h) o[h] = cellStr(row[i], h);
		});
		if (Object.values(o).some((v) => v)) out.push(o);
	}
	return out;
}
function pick(row, keys) {
	for (const k of keys) if (row[k] != null && String(row[k]).trim() !== "") return String(row[k]).trim();
	return "";
}
function numPick(row, keys) {
	return parseNumber(pick(row, keys));
}
function readWb(buf) {
	return readSync(buf, { type: "array" });
}
function detectWorkbookYear(wb, fallback) {
	const sheets = wb.SheetNames.filter((name) => !isInsuranceSheet(name));
	for (const name of sheets) {
		const m = name.match(/(20\d{2})/);
		if (m) return Number(m[1]);
	}
	for (const name of sheets) {
		const aoa = utils.sheet_to_json(wb.Sheets[name], {
			header: 1,
			defval: "",
			raw: false
		});
		for (const row of aoa.slice(0, 3)) {
			const m = String(row[0] ?? "").match(/(20\d{2})\s*年/);
			if (m) return Number(m[1]);
		}
		for (const row of aoa) for (let i = 0; i < row.length; i++) {
			const cell = String(row[i] ?? "");
			const tagged = cell.match(/本年度[：:\s]*?(20\d{2})/);
			if (tagged) return Number(tagged[1]);
			if (cell.includes("本年度") || cell === "年度") {
				const n = Number(row[i + 1]);
				if (n >= 2e3 && n <= 2100) return n;
			}
			if (/^20\d{2}$/.test(cell) && String(row[i - 1] ?? "").includes("年度")) return Number(cell);
		}
	}
	return fallback;
}
function normalizeDate(s) {
	return parseDateYmd(s) || (s || "").trim();
}
var NON_DATE_MARK = /^(在保|是|有|无|否|长期|无期限|--?|—|\/|n\/a|na|none)$/i;
function normalizeEndDate(s) {
	const t = (s || "").trim();
	if (!t || NON_DATE_MARK.test(t)) return "";
	return normalizeDate(t);
}
function isSafeFileName(name) {
	const n = (name || "").trim();
	if (!n || n.length > 200) return false;
	if (/[\\/]/.test(n) || n === "." || n === "..") return false;
	return !/[\u0000-\u001f]/.test(n);
}
function parseContractFiles(raw) {
	return String(raw || "").split(/[、;；,，\n]/).map((x) => x.trim()).filter(isSafeFileName).map((fileName) => ({
		id: uid(),
		fileName
	}));
}
function contractFilesCell(list) {
	return (list || []).map((c) => (c?.fileName || "").trim()).filter(isSafeFileName).join("、");
}
function keyDate(s) {
	const t = (s || "").trim();
	if (!t) return "";
	return normalizeDate(t);
}
function paymentKey(p) {
	return [
		p.owner,
		keyDate(p.date),
		p.amount || 0,
		receiverOf({
			owner: p.owner || "",
			receiver: p.receiver || ""
		})
	].join("");
}
function expenseKey(e) {
	return JSON.stringify([
		e.year,
		e.name.trim(),
		keyDate(e.date || e.period),
		e.amount || 0,
		(e.claimant || "").trim()
	]);
}
function findDuplicateGroups(list, keyOf) {
	const byKey = /* @__PURE__ */ new Map();
	for (const x of list) {
		const k = keyOf(x);
		const group = byKey.get(k);
		if (group) group.push(x);
		else byKey.set(k, [x]);
	}
	const out = [];
	for (const [key, items] of byKey) if (items.length > 1) out.push({
		key,
		items
	});
	return out;
}
function findDuplicatePayments(existing) {
	return findDuplicateGroups(existing, paymentKey);
}
function duplicateNotice(groups, what) {
	if (!groups.length) return "";
	const rows = groups.reduce((s, g) => s + g.items.length, 0);
	return `注意：本台账现有${what}里有 ${groups.length} 组重复（同人、同日期、同金额，共 ${rows} 条）。本次导入不会再新增重复；但这些历史重复会让合计偏大，请到对应页面核对后手动删除 —— 系统不会自动删你的数据。`;
}
function mergePayments(existing, incoming) {
	const ids = new Set(existing.map((p) => p.id).filter(Boolean));
	const keys = new Set(existing.map(paymentKey));
	const merged = [...existing];
	let skipped = 0;
	for (const row of incoming) {
		const key = paymentKey(row);
		if (row.id && ids.has(row.id) || keys.has(key)) {
			skipped++;
			continue;
		}
		if (row.id) ids.add(row.id);
		keys.add(key);
		merged.push(row);
	}
	return {
		merged,
		added: merged.length - existing.length,
		skipped
	};
}
function mergeExpenses(existing, incoming) {
	const incomingIds = new Set(incoming.map((row) => row.id).filter(Boolean));
	const occupiedIds = new Set(existing.map((row) => row.id).filter(Boolean));
	const available = /* @__PURE__ */ new Map();
	for (const row of existing) {
		if (incomingIds.has(row.id)) continue;
		const key = expenseKey(row);
		available.set(key, (available.get(key) || 0) + 1);
	}
	const merged = [...existing];
	let skipped = 0;
	for (const row of incoming) {
		if (row.id) {
			if (occupiedIds.has(row.id)) {
				skipped++;
				continue;
			}
			occupiedIds.add(row.id);
			merged.push(row);
			continue;
		}
		const key = expenseKey(row);
		const count = available.get(key) || 0;
		if (count > 0) {
			available.set(key, count - 1);
			skipped++;
		} else merged.push({
			...row,
			id: uid()
		});
	}
	return {
		merged,
		added: merged.length - existing.length,
		skipped
	};
}
function attendanceImportKey(row) {
	return `${row.year}/${row.month}/${nameKey(row.name)}`;
}
function replaceAttendanceRows(existing, incoming) {
	const keys = new Set(incoming.map(attendanceImportKey));
	return [...existing.filter((row) => !keys.has(attendanceImportKey(row))), ...incoming];
}
function planAttendanceImport(rows, existing, targetYear, targetMonth, keepMonths, keepYears = true) {
	const existingKeys = new Set(existing.map(attendanceImportKey));
	return rows.map((row) => {
		const year = keepYears ? row.year || targetYear : targetYear;
		const month = keepMonths ? row.month || targetMonth : targetMonth;
		return {
			row,
			year,
			month,
			conflict: existingKeys.has(attendanceImportKey({
				year,
				month,
				name: row.name
			}))
		};
	});
}
var titleStyle = () => ({
	alignment: {
		horizontal: "center",
		vertical: "center"
	},
	font: {
		bold: true,
		sz: 14
	}
});
function titledSheet(title, rows) {
	const cols = Math.max(1, ...rows.map((r) => r.length));
	const aoa = [[title], ...rows];
	const ws = utils.aoa_to_sheet(aoa);
	ws["!merges"] = [{
		s: {
			r: 0,
			c: 0
		},
		e: {
			r: 0,
			c: cols - 1
		}
	}];
	const cell = ws["A1"];
	if (cell) cell.s = titleStyle();
	return ws;
}
function sheetFromAoa(aoa) {
	if (aoa.length >= 2 && aoa[0].length === 1 && typeof aoa[0][0] === "string") return titledSheet(String(aoa[0][0]), aoa.slice(1));
	const ws = utils.aoa_to_sheet(aoa);
	const cols = Math.max(1, ...aoa.map((r) => r.length));
	if (aoa[0] && aoa[0].length === 1) {
		ws["!merges"] = [{
			s: {
				r: 0,
				c: 0
			},
			e: {
				r: 0,
				c: cols - 1
			}
		}];
		const cell = ws["A1"];
		if (cell) cell.s = titleStyle();
	}
	return ws;
}
function noteSheet(lines) {
	return utils.aoa_to_sheet(lines.map((x) => [x]));
}
function parseWageHistoryCell(raw) {
	const t = (raw || "").trim();
	if (!t || t === "[]") return [];
	let arr;
	try {
		arr = JSON.parse(t);
	} catch {
		return [];
	}
	if (!Array.isArray(arr)) return [];
	const out = [];
	for (const x of arr) {
		if (!x || typeof x !== "object") continue;
		const e = x;
		const fromDate = normalizeDate(String(e.fromDate || ""));
		if (!fromDate) continue;
		out.push({
			id: String(e.id || uid()),
			fromDate,
			payType: String(e.payType || "") === "month" ? "month" : "day",
			dailyWage: parseNumber(e.dailyWage),
			monthWage: parseNumber(e.monthWage),
			otRule: String(e.otRule || ""),
			mealAllowance: parseNumber(e.mealAllowance),
			remark: String(e.remark || "")
		});
	}
	return out.sort((a, b) => a.fromDate.localeCompare(b.fromDate));
}
function wageHistoryCell(list) {
	const arr = (list || []).filter((h) => (h.fromDate || "").trim() !== "");
	if (!arr.length) return "";
	return JSON.stringify(arr.map((h) => ({
		id: h.id,
		fromDate: h.fromDate,
		payType: h.payType,
		dailyWage: h.dailyWage,
		monthWage: h.monthWage,
		otRule: h.otRule,
		mealAllowance: h.mealAllowance,
		remark: h.remark
	})));
}
function rowToPerson(row, previous) {
	const name = pick(row, ["姓名", "name"]);
	if (!name || hasPolicyColumns(row) || isTotalRow(name) || name.includes("使用说明") || name === "人员信息表") return null;
	function field(key, columns, parse) {
		if (previous && !columns.some((column) => Object.hasOwn(row, column))) return previous[key];
		return parse(pick(row, columns));
	}
	const raw = (value) => value;
	const idColumns = [
		"身份证号",
		"身份证",
		"idCard"
	];
	const idCard = field("idCard", idColumns, raw);
	const parsed = parseIdCard(idCard);
	return {
		id: uid(),
		name,
		idCard,
		team: field("team", ["班组", "team"], raw),
		personNo: field("personNo", [
			"IC卡号",
			"IC卡",
			"人员编号",
			"personNo"
		], raw),
		gender: field("gender", ["性别", ...idColumns], () => parsed.gender || pick(row, ["性别"])),
		age: field("age", idColumns, () => parsed.age),
		birthday: field("birthday", idColumns, () => parsed.birthday),
		phone: field("phone", [
			"联系电话",
			"手机号",
			"电话"
		], raw),
		dailyWage: field("dailyWage", ["日工资", "dailyWage"], parseNumber),
		monthWage: field("monthWage", ["月工资", "monthWage"], parseNumber),
		payType: field("payType", [
			"计薪方式",
			"计薪",
			"payType"
		], (value) => /月|^month$/.test(value) ? "month" : "day"),
		otRule: field("otRule", [
			"加班规则",
			"计算加班规则",
			"otRule"
		], raw),
		mealAllowance: field("mealAllowance", [
			"餐补/天",
			"餐补",
			"mealAllowance"
		], parseNumber),
		wageHistory: field("wageHistory", [
			"工资历史",
			"调薪历史",
			"wageHistory"
		], parseWageHistoryCell),
		bank: field("bank", ["开户行", "bank"], raw),
		cardNo: field("cardNo", [
			"银行卡号",
			"卡号",
			"cardNo"
		], raw),
		address: field("address", [
			"户籍地址",
			"户籍地地址",
			"户籍地",
			"address"
		], raw),
		idIssuer: field("idIssuer", ["身份证签发机关", "签发机关"], raw),
		idValidFrom: field("idValidFrom", [
			"身份证有效期开始时间",
			"身份证有效期开始",
			"有效期开始"
		], (value) => normalizeIdDate(value)),
		idValidTo: field("idValidTo", [
			"身份证有效期结束时间",
			"身份证有效期结束",
			"有效期结束"
		], (value) => normalizeIdDate(value, true)),
		remark: field("remark", ["备注"], raw)
	};
}
function parsePeopleSheet(buf, existing = []) {
	const wb = readWb(buf);
	const sheets = wb.SheetNames.filter((name) => !isInsuranceSheet(name) && !/说明|考勤|发放记录|报销单|合同管理表|工天加班|汇总/.test(name));
	const preferred = sheets.find((n) => n.includes("人员")) || sheets[0];
	if (!preferred) return [];
	const byName = new Map(existing.map((p) => [nameKey(p.name), p]));
	return sheetRecords(wb.Sheets[preferred]).map((row) => rowToPerson(row, byName.get(nameKey(pick(row, ["姓名", "name"]))))).filter((p) => p !== null);
}
const DEMO_PEOPLE = [
	[
		"姓名",
		"班组",
		"IC卡号",
		"身份证号",
		"身份证签发机关",
		"身份证有效期开始",
		"身份证有效期结束",
		"联系电话",
		"计薪方式",
		"日工资",
		"月工资",
		"加班规则",
		"餐补/天",
		"开户行",
		"银行卡号",
		"户籍地址",
		"备注"
	],
	[
		"张三",
		"一班",
		"DEMO001",
		"110101199001011210",
		"北京市公安局东城分局",
		"2020-01-01",
		"2040-01-01",
		"13800001234",
		"按工天",
		"280",
		"",
		"按小时:25",
		"10",
		"中国工商银行北京分行",
		"6222021234567890123",
		"北京市东城区示例路1号",
		"示例数据，导入前请改成自己的人"
	],
	[
		"李四",
		"二班",
		"DEMO002",
		"320106198506154512",
		"上海市公安局浦东分局",
		"2018-06-15",
		"长期",
		"13900005678",
		"按工天",
		"260",
		"",
		"折算:8",
		"0",
		"中国农业银行上海分行",
		"6228481234567890123",
		"上海市浦东新区示例路8号",
		"示例数据，导入前请改成自己的人"
	]
];
function peopleTemplateWb() {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, titledSheet("人员导入模板", DEMO_PEOPLE), "人员导入");
	utils.book_append_sheet(wb, noteSheet([
		"填写说明（此表不会导入）",
		"1. 第二行起是虚构示例：张三、李四，请改成你自己的人再导入。",
		"2. 带 * 必填：姓名、班组。按工天填日工资，按月填月工资。",
		"3. 计薪方式填「按工天」或「按月」。加班规则：按小时:25 或 折算:8，也可空。",
		"4. 身份证号会自动生成性别、年龄、生日。",
		"覆盖已有人员时，文件缺少的列保留原值。文件里存在但留空的列按空值处理。人员名册与参保名单独立维护。",
		"5. 网页可先创建班组，再在新增/编辑人员时选择；导入的班组会保留并出现在选择列表中。"
	]), "填写说明");
	return wb;
}
function peopleSheetAoa(people) {
	const peopleAoa = [["人员信息表"], [
		"序号",
		"姓名",
		"班组",
		"IC卡号",
		"联系电话",
		"计薪方式",
		"日工资",
		"月工资",
		"加班规则",
		"餐补/天",
		"性别",
		"年龄",
		"生日",
		"身份证号",
		"身份证签发机关",
		"身份证有效期开始",
		"身份证有效期结束",
		"开户行",
		"银行卡号",
		"户籍地址",
		"备注",
		"工资历史"
	]];
	people.forEach((p, i) => {
		peopleAoa.push([
			i + 1,
			p.name,
			p.team,
			p.personNo || "",
			p.phone || "",
			p.payType === "month" ? "按月" : "按工天",
			p.dailyWage || "",
			p.monthWage || "",
			p.otRule || "",
			p.mealAllowance || "",
			p.gender || "",
			p.age ?? "",
			p.birthday || "",
			p.idCard || "",
			p.idIssuer || "",
			p.idValidFrom || "",
			p.idValidTo || "",
			p.bank || "",
			p.cardNo || "",
			p.address || "",
			p.remark || "",
			wageHistoryCell(p.wageHistory)
		]);
	});
	return peopleAoa;
}
function buildPeopleWorkbook(people) {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, sheetFromAoa(peopleSheetAoa(people || [])), "人员信息");
	return wb;
}
function attendanceSheetRows(name, sheet) {
	if (isDerivedSheet(name) || isInsuranceSheet(name)) return [];
	const rows = sheetRecords(sheet);
	const first = rows[0];
	if (!first || hasPolicyColumns(first)) return [];
	const hasWorkColumn = [
		"出勤天数",
		"出勤",
		"加班小时",
		"加班",
		"补助",
		"补贴",
		"津贴",
		"扣款",
		"罚款"
	].some((key) => Object.hasOwn(first, key));
	const notesOnly = !/人员|名册|花名|合同|工资|发放|报销/.test(name) && /考勤|^\s*(?:\d{4}年)?\s*\d+月\s*$/.test(name) && Object.hasOwn(first, "备注");
	return hasWorkColumn || notesOnly ? rows : [];
}
function requireAttendanceMonth(month, name) {
	if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error(`工作表「${name}」的月份须在 1 到 12 之间`);
	return month;
}
function attFromRow(row, year, month) {
	const name = pick(row, ["姓名"]);
	if (!name || isTotalRow(name)) return null;
	return {
		id: uid(),
		year,
		month,
		name,
		team: pick(row, ["班组"]),
		days: numPick(row, ["出勤天数", "出勤"]),
		otHours: numPick(row, ["加班小时", "加班"]),
		allowance: numPick(row, [
			"补助",
			"补贴",
			"津贴"
		]),
		deduction: numPick(row, ["扣款", "罚款"]),
		remark: pick(row, ["备注"])
	};
}
function parseAttendanceSheet(buf, year) {
	const wb = readWb(buf);
	const y = detectWorkbookYear(wb, year);
	const out = [];
	for (const name of wb.SheetNames) {
		const monthMatch = name.match(/(\d+)\s*月/);
		const rows = attendanceSheetRows(name, wb.Sheets[name]);
		for (const row of rows) {
			const rawMonth = pick(row, ["月份", "月"]);
			const month = numOr(rawMonth, monthMatch ? Number(monthMatch[1]) : 0);
			const sheetYear = name.match(/(20\d{2})/);
			const rec = attFromRow(row, sheetYear ? Number(sheetYear[1]) : y, month);
			if (!rec) continue;
			if (rawMonth || monthMatch) requireAttendanceMonth(month, name);
			out.push(rec);
		}
	}
	return out;
}
const DEMO_ATT = [
	[
		"姓名",
		"出勤天数",
		"加班小时",
		"补助",
		"扣款"
	],
	[
		"张三",
		26,
		12,
		200,
		0
	],
	[
		"李四",
		22,
		8,
		0,
		50
	]
];
function attendanceTemplateWb(year) {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, titledSheet("考勤导入模板", DEMO_ATT), "考勤");
	utils.book_append_sheet(wb, noteSheet([
		"填写说明（此表不会导入）",
		"只填当月实际出勤的人，不必把全员都写上。",
		"列：姓名、出勤天数、加班小时、补助、扣款。",
		"应发：按工天 = 出勤×日工资 + 加班费 + 补助 − 扣款。按月 = 有出勤则月工资 + 加班费 + 补助 − 扣款。",
		"示例张三、李四请改成自己的姓名。",
		`导入时会询问写入哪一年哪一月。当前默认年：${year}`
	]), "填写说明");
	return wb;
}
function rowToPayment(row) {
	const owner = pick(row, [
		"实际收款人",
		"实际入账人",
		"入账人"
	]) || pick(row, ["姓名"]);
	if (!owner || isTotalRow(owner)) return null;
	const receiver = pick(row, ["收款人"]) || owner;
	return {
		id: pick(row, ["记录编号（勿修改）", "记录编号"]) || uid(),
		owner,
		receiver,
		date: normalizeDate(pick(row, ["发放日期", "日期"])),
		amount: round2(parseNumber(pick(row, [
			"发放金额(元)",
			"发放金额",
			"金额"
		]))),
		source: pick(row, ["发放方", "来源"]),
		remark: pick(row, ["备注"])
	};
}
function paymentRecords(buf) {
	const wb = readWb(buf);
	const sheets = wb.SheetNames.filter((n) => !isInsuranceSheet(n) && !n.includes("说明"));
	const preferred = sheets.find((n) => n.includes("发放")) || sheets[0];
	if (!preferred) return [];
	return sheetRecords(wb.Sheets[preferred]);
}
function inspectPaymentSheet(buf) {
	const records = paymentRecords(buf);
	const rows = [];
	const errors = [];
	const ownerKeys = [
		"实际收款人",
		"实际入账人",
		"入账人",
		"姓名"
	];
	const amountKeys = [
		"发放金额(元)",
		"发放金额",
		"金额"
	];
	if (records.length && (!ownerKeys.some((k) => k in records[0]) || !amountKeys.some((k) => k in records[0]))) return {
		rows,
		errors: ["缺少实际收款人（或姓名）、发放金额列，请使用发放模板或软件导出的发放文件。"]
	};
	for (const [i, row] of records.entries()) {
		const owner = pick(row, ownerKeys);
		if (isTotalRow(owner) || !owner && isTotalRow(pick(row, ["序号"]))) continue;
		if (!owner) errors.push(`第 ${i + 1} 条数据缺少实际收款人，请补全后重新导入。`);
		const amount = parseNum(pick(row, amountKeys));
		if (amount === null || !Number.isFinite(round2(amount))) errors.push(`第 ${i + 1} 条发放金额为空或不是有效数字，请修正后重新导入。`);
		const date = pick(row, ["发放日期", "日期"]);
		if (date && !parseDateYmd(date)) errors.push(`第 ${i + 1} 条发放日期无效；待发放请留空，其余请填真实日期。`);
		const parsed = rowToPayment(row);
		if (parsed) rows.push(parsed);
	}
	return {
		rows: errors.length ? [] : rows,
		errors
	};
}
const DEMO_PAY = [
	[
		"实际收款人",
		"发放日期",
		"发放金额(元)",
		"发放方",
		"收款人",
		"备注",
		"记录编号（勿修改）"
	],
	[
		"张三",
		"2026-04-28",
		1e4,
		"示例工程4月请款",
		"张三",
		"本人",
		""
	],
	[
		"李四",
		"",
		8e3,
		"示例工程4月请款",
		"张三",
		"已上报未发，日期可空",
		""
	]
];
function paymentTemplateWb() {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, titledSheet("发放记录导入模板", DEMO_PAY), "发放记录");
	utils.book_append_sheet(wb, noteSheet([
		"填写说明（此表不会导入）",
		"实际收款人 = 入账人（钱记在谁头上）。",
		"收款人 = 去银行领钱的人，可以帮实际收款人代收。",
		"发放日期可空：空=已上报还没发，以后在软件里勾选再统一补日期。",
		"日期写成 2026/4/28 或 2026-04-28 都可以。",
		"请把张三、李四改成自己的人再导入。",
		"日常追加选「新增导入」；发现错误时先点「导出全部发放」，保留原文件作备份，修改后选「全部替换」，无需逐人匹配。",
		"新增记录请用空白编号；不要复制其他记录的编号。全部替换会覆盖当前台账所有年份的发放记录。"
	]), "填写说明");
	return wb;
}
function paymentSheetAoa(payments) {
	const payAoa = [["发放记录表"], [
		"序号",
		"实际收款人",
		"发放日期",
		"发放金额(元)",
		"发放方",
		"收款人",
		"备注",
		"记录编号（勿修改）"
	]];
	[...payments].sort((a, b) => (a.date || "9").localeCompare(b.date || "9")).forEach((p, i) => {
		payAoa.push([
			i + 1,
			p.owner,
			p.date,
			p.amount,
			p.source,
			p.receiver,
			p.remark,
			p.id
		]);
	});
	return payAoa;
}
function buildPaymentWorkbook(payments) {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, sheetFromAoa(paymentSheetAoa(payments || [])), "发放记录");
	return wb;
}
var NAME_COLUMNS = [
	"项目名称",
	"名称",
	"name"
];
var AMOUNT_COLUMNS = ["金额", "amount"];
var QTY_COLUMNS = ["数量", "qty"];
var PRICE_COLUMNS = ["单价", "price"];
var ID_COLUMN = "记录编号（勿修改）";
var ID_COLUMNS = [ID_COLUMN, "记录编号"];
function safeRecordId(id) {
	return id.length <= 128 && id !== "." && id !== ".." && !/[\\/:*?"<>|\u0000-\u001f\u007f]/.test(id);
}
function rowToExpense(row, fallbackYear) {
	const name = pick(row, NAME_COLUMNS);
	if (isTotalRow(name) || !name && isTotalRow(pick(row, ["序号"]))) return null;
	if (!name) throw new Error("项目名称为空");
	const amountColumn = AMOUNT_COLUMNS.some((column) => column in row);
	const qtyCell = numCell(row, QTY_COLUMNS);
	const priceCell = numCell(row, PRICE_COLUMNS);
	const qty = qtyCell.has ? qtyCell.n : 1;
	let amount = parseNum(pick(row, AMOUNT_COLUMNS));
	if (amountColumn) {
		if (amount === null) throw new Error("金额为空或不是有效数字");
	} else {
		const price$1 = parseNum(pick(row, PRICE_COLUMNS));
		if (price$1 === null || qtyCell.has && parseNum(pick(row, QTY_COLUMNS)) === null) throw new Error("旧表没有金额列，需填写有效的数量和单价才能计算");
		amount = qty * price$1;
		if (!Number.isFinite(amount)) throw new Error("数量乘单价超出有效金额范围");
	}
	const id = pick(row, ID_COLUMNS);
	if (id && !safeRecordId(id)) throw new Error("记录编号格式不正确，请保留导出的编号或将新行编号留空");
	const year = parseNumber(pick(row, ["年份"])) || fallbackYear || (/* @__PURE__ */ new Date()).getFullYear();
	const price = priceCell.has ? priceCell.n : amount;
	return {
		id,
		year,
		name,
		period: pick(row, [
			"期间",
			"购买时间",
			"日期"
		]) || "",
		date: normalizeDate(pick(row, ["购买时间", "日期"])) || "",
		unit: pick(row, ["单位"]) || "项",
		qty,
		price,
		amount,
		remark: pick(row, ["备注"]),
		payMethod: pick(row, ["支付方式"]) || "现金",
		status: /已报销/.test(pick(row, ["状态"])) ? "已报销" : "未报销",
		reimbursedAt: pick(row, ["打款日期"]) || "",
		voucherId: "",
		voucherFileName: pick(row, ["凭证文件"]),
		claimant: pick(row, ["报销人"]),
		forWhom: pick(row, ["收款人"]),
		payAccount: pick(row, ["打款账户", "开户行"]),
		payBank: pick(row, ["开户行"]),
		payCardNo: pick(row, ["打款账户", "卡号"]),
		payoutId: "",
		payoutFileName: pick(row, ["打款凭证"]),
		payoutDate: pick(row, ["打款日期"]),
		payoutMethod: pick(row, ["打款方式"]) || pick(row, ["支付方式"]) || "转账"
	};
}
function parseExpenseWorksheet(sheet, fallbackYear) {
	if (!sheet?.["!ref"]) return [];
	const firstLine = utils.decode_range(sheet["!ref"]).s.r + 1;
	const table = utils.sheet_to_json(sheet, {
		header: 1,
		defval: "",
		raw: true,
		blankrows: true
	});
	const heading = table.findIndex((row) => row.some((value) => NAME_COLUMNS.includes(String(value).trim())));
	if (heading < 0) throw new Error("报销表缺少「项目名称」列，请使用报销模板或软件导出的文件。");
	const headers = table[heading].map((value) => String(value).trim());
	const rows = [];
	const errors = [];
	const idLines = /* @__PURE__ */ new Map();
	for (let index = heading + 1; index < table.length; index++) {
		const row = {};
		headers.forEach((header, column) => {
			if (header) row[header] = cellStr(table[index][column], header);
		});
		if (!Object.values(row).some(Boolean)) continue;
		const line = firstLine + index;
		try {
			const expense = rowToExpense(row, fallbackYear);
			if (!expense) continue;
			if (expense.id) {
				const previous = idLines.get(expense.id);
				if (previous !== void 0) throw new Error(`记录编号与第 ${previous} 行重复，请核对，新增明细的编号留空`);
				idLines.set(expense.id, line);
			}
			rows.push(expense);
		} catch (error) {
			errors.push(`第 ${line} 行：${error instanceof Error ? error.message : "报销数据无效"}`);
		}
	}
	if (errors.length) {
		const shown = errors.slice(0, 8);
		if (errors.length > shown.length) shown.push(`另有 ${errors.length - shown.length} 行有问题。`);
		throw new Error(`报销表有 ${errors.length} 行需要修正，整份文件未导入。\n${shown.join("\n")}`);
	}
	return rows;
}
function parseExpenseSheet(buf, fallbackYear) {
	const wb = readWb(buf);
	const sheets = wb.SheetNames.filter((n) => !isInsuranceSheet(n) && !n.includes("说明"));
	const preferred = sheets.find((n) => n.includes("报销")) || sheets[0];
	if (!preferred) return [];
	return parseExpenseWorksheet(wb.Sheets[preferred], fallbackYear);
}
function expenseTemplateWb() {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, titledSheet("报销单导入模板", [[
		"年份",
		"项目名称",
		"购买时间",
		"期间",
		"单位",
		"数量",
		"单价",
		"金额",
		"支付方式",
		"打款方式",
		"状态",
		"报销人",
		"收款人",
		"开户行",
		"打款账户",
		"打款日期",
		"备注",
		ID_COLUMN
	], [
		2026,
		"示例材料",
		"2026-04-01",
		"2026-04-01",
		"项",
		1,
		100,
		100,
		"现金",
		"转账",
		"未报销",
		"张三",
		"张三",
		"",
		"",
		"",
		"示例，导入前请改",
		""
	]]), "报销单");
	utils.book_append_sheet(wb, noteSheet([
		"填写说明（此表不会导入）",
		"项目名称、金额必填。状态填「未报销」或「已报销」。",
		"金额是零请填 0。首次新增明细的记录编号留空，导出的编号请保留，不要复制到新行。",
		"凭证文件名只作对照，Excel 不包含原件或收款批次关联。"
	]), "填写说明");
	return wb;
}
function expenseSheetAoa(expenses) {
	const expAoa = [["报销单"], [
		"序号",
		"年份",
		"项目名称",
		"购买时间",
		"期间",
		"单位",
		"数量",
		"单价",
		"金额",
		"支付方式",
		"打款方式",
		"状态",
		"报销人",
		"收款人",
		"开户行",
		"打款账户",
		"打款日期",
		"备注",
		"凭证文件",
		"打款凭证",
		ID_COLUMN
	]];
	[...expenses].sort((a, b) => String(a.date || a.period || "").localeCompare(String(b.date || b.period || ""))).forEach((e, i) => {
		expAoa.push([
			i + 1,
			e.year || "",
			e.name || "",
			e.date || "",
			e.period || "",
			e.unit || "",
			numOut(e.qty),
			numOut(e.price),
			numOut(e.amount),
			e.payMethod || "",
			e.payoutMethod || "",
			e.status || "",
			e.claimant || "",
			e.forWhom || "",
			e.payBank || "",
			e.payCardNo || e.payAccount || "",
			expenseReceiptDate(e),
			e.remark || "",
			e.voucherFileName || "",
			e.payoutFileName || "",
			safeRecordId(e.id || "") ? e.id || "" : ""
		]);
	});
	return expAoa;
}
function buildExpenseWorkbook(expenses) {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, sheetFromAoa(expenseSheetAoa(expenses || [])), "报销单");
	return wb;
}
var today = localToday;
const COMBINED_POLICY_NOTE = "组合险（互挂保单）：同一个人可能同时出现在两张保单上，人数与保费按各保单分别计算，不合并去重。";
function datePart(dt) {
	return (dt || "").slice(0, 10);
}
function memberDays(m, clampTo) {
	let start = m.startDate;
	let end = m.endDate || today();
	if (clampTo) {
		if (clampTo.start && (!start || start < clampTo.start)) start = clampTo.start;
		if (clampTo.end && (!end || end > clampTo.end)) end = clampTo.end;
	}
	if (start && end && start > end) return 0;
	return daysBetween(start, end);
}
function isActive(m) {
	if (!m.endDate) return true;
	const end = datePart(m.endDate);
	return end ? end >= today() : true;
}
function prevDayEnd(dt) {
	const d = datePart(dt);
	if (!d) return "";
	const t = /* @__PURE__ */ new Date(`${d}T00:00:00`);
	t.setDate(t.getDate() - 1);
	const p = (n) => String(n).padStart(2, "0");
	return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())} 23:59`;
}
function emptyPolicy() {
	return {
		id: "",
		policyNo: "",
		buyer: "",
		name: "",
		company: "",
		premiumPerPerson: 0,
		headcount: 0,
		coverage: 0,
		periodStart: `${today()} 00:00`,
		periodEnd: "",
		linkedPolicyId: "",
		contracts: [],
		remark: ""
	};
}
function emptyMember(policyId) {
	return {
		id: "",
		policyId,
		name: "",
		leader: "",
		startDate: `${today()} 00:00`,
		endDate: "",
		remark: ""
	};
}
function periodUnsetNotice(policy) {
	if (!policy) return "";
	const start = datePart(policy.periodStart);
	const end = datePart(policy.periodEnd);
	if (!end) return "保险期结束日期未填：算不出保险期天数，本单每个人的保费都是 0。请先在「编辑保单」里补上结束日期。";
	if (!start) return "保险期开始日期未填：算不出保险期天数，本单每个人的保费都是 0。请先补上开始日期。";
	if (end < start) return `保险期结束日期（${end}）早于开始日期（${start}）：算不出天数，本单每个人的保费都是 0。请核对保险期。`;
	return "";
}
function insuranceMemberTemplateWb() {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, titledSheet("保险人员导入模板", [
		[
			"姓名",
			"队长",
			"备注"
		],
		[
			"张三",
			"王队长",
			"示例，导入前请改"
		],
		[
			"李四",
			"王队长",
			"示例，导入前请改"
		]
	]), "保险人员");
	utils.book_append_sheet(wb, noteSheet([
		"填写说明（此表不会导入）",
		"姓名必填；队长手填。",
		"不用填开始/结束日期，导入时会自动用保单的保险期起止。",
		"请把张三、李四改成自己的人再导入。",
		"仅导入当前保单。含保单号的文件应与所选保单一致。覆盖已有参保人时，文件未提供的日期列保留原保险期。"
	]), "填写说明");
	return wb;
}
function parseInsuranceMembersSheet(buf, existing = [], policy) {
	const wb = readWb(buf);
	const preferred = wb.SheetNames.find((n) => isInsuranceSheet(n) && /人员|成员|名单|清单|被保人/.test(n)) ?? wb.SheetNames.find((n) => !/人员信息|人员导入|考勤|工资|发放|合同|报销|说明|保单|汇总/.test(n));
	if (!preferred) return [];
	const byName = new Map(existing.map((m) => [nameKey(m.name), m]));
	return sheetRecords(wb.Sheets[preferred]).map((row) => {
		const name = pick(row, ["姓名", "name"]);
		if (!name || isTotalRow(name)) return null;
		const policyNo = pick(row, ["保单号"]);
		if (policy && policyNo && policyNo !== policy.policyNo) throw new Error("文件含有其他保单的人员。请按保单分开导入，或在整本恢复中导入完整备份。");
		const previous = byName.get(nameKey(name));
		const start = [
			"开始日期",
			"开始时间",
			"日期"
		];
		const end = ["结束日期", "结束时间"];
		const hasColumn = (columns) => columns.some((k) => Object.hasOwn(row, k));
		return {
			id: uid(),
			policyId: "",
			name,
			leader: hasColumn(["队长", "组长"]) ? pick(row, ["队长", "组长"]) : previous?.leader || "",
			startDate: previous && !hasColumn(start) ? previous.startDate : normalizeDate(pick(row, start)) || policy?.periodStart || "",
			endDate: previous && !hasColumn(end) ? previous.endDate : hasColumn(end) ? normalizeEndDate(pick(row, end)) : policy?.periodEnd || "",
			remark: hasColumn(["备注"]) ? pick(row, ["备注"]) : previous?.remark || ""
		};
	}).filter((x) => x !== null);
}
function planInsuranceRestore(existingPolicies, existingMembers, incomingPolicies, incomingMembers) {
	const byNo = new Map(existingPolicies.map((p) => [p.policyNo, p.id]));
	const target = /* @__PURE__ */ new Map();
	const fresh = [];
	for (const policy of incomingPolicies) {
		if (!policy.policyNo) continue;
		if (!byNo.has(policy.policyNo)) {
			byNo.set(policy.policyNo, policy.id);
			fresh.push(policy);
		}
		target.set(policy.id, byNo.get(policy.policyNo));
	}
	const policies = fresh.map((p) => ({
		...p,
		linkedPolicyId: target.get(p.linkedPolicyId || "") || ""
	}));
	const memberKey = (m) => JSON.stringify([
		m.policyId,
		nameKey(m.name),
		datePart(m.startDate)
	]);
	const have = new Set(existingMembers.map(memberKey));
	return {
		policies,
		members: incomingMembers.flatMap((row) => {
			const policyId = target.get(row.policyId);
			if (!policyId) return [];
			const member = {
				...row,
				policyId
			};
			return have.has(memberKey(member)) ? [] : [member];
		})
	};
}
function contractHasPaper(raw) {
	const t = (raw || "").trim();
	if (!t) return true;
	return !(/^(无|否|没有|没|no|n|0)$/i.test(t) || /无合同|没有合同/.test(t));
}
function yesNo(s) {
	const t = (s || "").trim();
	if (!t) return false;
	if (/^(无|否|没有|n|no|0)$/i.test(t)) return false;
	if (/^(有|是|保证金|押金|y|yes|1)$/i.test(t)) return true;
	return (parseNum(t) ?? 0) > 0;
}
function parseTaxMode(s) {
	const t = (s || "").replace(/\s/g, "");
	if (/含税/.test(t) && !/不含/.test(t)) return "incl";
	if (/不含/.test(t)) return "excl";
	if (/^incl$/i.test(t)) return "incl";
	return "excl";
}
function parsePct(s) {
	return parseNumber((s || "").replace(/%/g, "").trim());
}
function parseContractWorkbook(buf) {
	const wb = readWb(buf);
	const contracts = [];
	const entries = [];
	const byKey = /* @__PURE__ */ new Map();
	const keyOf = contractKey;
	const isEntrySheet = (n) => /报量|开票|收款/.test(n) && !n.includes("合同");
	const sheets = wb.SheetNames.filter((n) => !n.includes("填写说明") && !isDerivedSheet(n) && !isInsuranceSheet(n));
	const lookup = (project, year, code) => [...byKey.values()].find((x) => x.name === project && (!year || x.year === year) && (!code || x.code === code)) || contracts.find((x) => x.name === project);
	for (const name of sheets) {
		if (isEntrySheet(name)) continue;
		for (const row of sheetRecords(wb.Sheets[name])) {
			if (pick(row, [
				"流水类型",
				"类型",
				"kind"
			])) continue;
			const project = pick(row, ["项目名称"]);
			if (!project || isTotalRow(project)) continue;
			const year = parseNumber(pick(row, ["年份"])) || (/* @__PURE__ */ new Date()).getFullYear();
			const code = pick(row, ["项目号"]);
			const depositRaw = pick(row, [
				"保证金",
				"是否有保证金",
				"是否有押金",
				"押金"
			]);
			const paperCol = [
				"有无合同",
				"合同原件",
				"有无合同原件"
			].some((k) => k in row);
			const reason = ["无合同原因", "没有合同原因"].some((k) => k in row) ? pick(row, ["无合同原因", "没有合同原因"]) : "";
			const c = {
				id: uid(),
				year,
				code,
				name: project,
				contractor: pick(row, ["总包"]),
				subcontractor: pick(row, ["分包"]),
				contractAmount: numPick(row, [
					"合同金额/结算金额",
					"合同金额",
					"结算金额"
				]),
				taxRate: parsePct(pick(row, ["税率"])),
				reportTaxMode: parseTaxMode(pick(row, [
					"报量含税",
					"报量计税",
					"报量按"
				])),
				payRatio: parsePct(pick(row, ["合同付款比例", "付款比例"])),
				warrantyStart: pick(row, ["质保期开始时间", "质保期开始"]),
				warrantyEnd: pick(row, ["质保期结束时间", "质保期结束"]),
				hasDeposit: yesNo(depositRaw),
				depositAmount: numPick(row, ["保证金金额", "押金金额"]) || (parseNumber(depositRaw) > 1 ? parseNumber(depositRaw) : 0),
				manager: pick(row, [
					"项目部经营人员",
					"经营人员",
					"项目部\n经营人员"
				]),
				status: normalizeContractStatus(pick(row, ["项目进度", "进度"])),
				prelimAmount: numPick(row, ["初审金额"]),
				settleReceivable: numPick(row, ["结算应收金额"]),
				remark: pick(row, ["备注"]),
				hasPaper: paperCol ? contractHasPaper(pick(row, [
					"有无合同",
					"合同原件",
					"有无合同原件"
				])) : true,
				noContractReason: reason,
				scanFileName: pick(row, [
					"合同扫描件",
					"扫描件",
					"合同电子版"
				])
			};
			if (c.hasDeposit && !c.depositAmount && parseNumber(depositRaw) > 1) c.depositAmount = parseNumber(depositRaw);
			contracts.push(c);
			byKey.set(keyOf(c), c);
		}
	}
	const hasDetail = (kw) => wb.SheetNames.some((n) => !n.includes("合同") && n.includes(kw));
	for (const name of sheets) {
		const entrySheet = isEntrySheet(name);
		for (const row of sheetRecords(wb.Sheets[name])) {
			const kindRaw = pick(row, [
				"流水类型",
				"类型",
				"kind"
			]);
			if (entrySheet || kindRaw) {
				const kindLabel = kindRaw || (name.includes("开票") ? "开票" : name.includes("收款") ? "收款" : "报量");
				const kind = kindLabel.includes("开票") ? "invoice" : kindLabel.includes("收款") ? "receipt" : "report";
				const project$1 = pick(row, ["项目名称", "项目"]);
				if (!project$1 || isTotalRow(project$1)) continue;
				const c$1 = lookup(project$1, numOr(pick(row, ["年份"]), 0), pick(row, ["项目号"]));
				if (!c$1) continue;
				const taxCol = ["开票税率", "税率"].some((k) => k in row);
				entries.push(normalizeEntry({
					contractId: c$1.id,
					kind,
					date: pick(row, ["日期", "发放日期"]),
					amount: numPick(row, [
						"录入金额",
						"金额",
						"含税金额",
						"收款总金额",
						"月报量金额",
						"报量金额",
						"开票金额",
						"收款账金额",
						"收款金额"
					]),
					amountExcl: numPick(row, ["不含税金额", "开票不含税"]),
					taxRate: taxCol ? parsePct(pick(row, ["开票税率", "税率"])) : kind === "invoice" ? c$1.taxRate : 0,
					workerPay: numPick(row, [
						"代付农民工",
						"总包代付农民工",
						"农民工代付"
					]),
					payTo: /代付|农民工/.test(pick(row, ["收款去向", "去向"])) ? "worker" : kind === "receipt" ? "sub" : "",
					no: pick(row, [
						"发票号",
						"期次",
						"单号",
						"回单号"
					]),
					fileName: pick(row, ["影像文件", "文件名"]),
					remark: pick(row, ["备注"])
				}));
				continue;
			}
			const project = pick(row, ["项目名称"]);
			if (!project || isTotalRow(project)) continue;
			const c = lookup(project, numOr(pick(row, ["年份"]), 0), pick(row, ["项目号"]));
			if (!c) continue;
			const report = numPick(row, [
				"月报量金额",
				"月报量",
				"报量金额"
			]);
			const invoice = numPick(row, ["开票金额"]);
			const receipt = numPick(row, [
				"收款账金额",
				"收款金额",
				"已付（代付+到分包）",
				"已付(代付+到分包)"
			]);
			if (report && !hasDetail("报量")) entries.push(normalizeEntry({
				contractId: c.id,
				kind: "report",
				date: `${c.year}-01-31`,
				amount: report,
				no: "导入合计",
				remark: "从表合计拆出，可再拆明细"
			}));
			if (invoice && !hasDetail("开票")) entries.push(normalizeEntry({
				contractId: c.id,
				kind: "invoice",
				date: `${c.year}-01-31`,
				amount: invoice,
				taxRate: c.taxRate,
				no: "导入合计",
				remark: "从表合计拆出，可再拆明细"
			}));
			if (receipt && !hasDetail("收款")) entries.push(normalizeEntry({
				contractId: c.id,
				kind: "receipt",
				date: `${c.year}-01-31`,
				amount: receipt,
				payTo: "sub",
				no: "导入合计",
				remark: "从表合计拆出，可再拆明细"
			}));
		}
	}
	return {
		contracts,
		entries: splitLegacyReceipts(entries)
	};
}
function contractKey(c) {
	return `${c.year}|${c.code}|${c.name}`;
}
function mergeContracts(existing, existingEntries, incoming, incomingEntries) {
	const contracts = existing.slice();
	const entries = existingEntries.slice();
	const have = new Set(contracts.map(contractKey));
	let added = 0;
	let skipped = 0;
	for (const c of incoming) {
		const key = contractKey(c);
		if (have.has(key)) {
			skipped += 1;
			continue;
		}
		have.add(key);
		contracts.push(c);
		for (const e of incomingEntries) if (e.contractId === c.id) entries.push(e);
		added += 1;
	}
	return {
		contracts,
		entries,
		added,
		skipped
	};
}
function contractTemplateWb() {
	const wb = utils.book_new();
	utils.book_append_sheet(wb, titledSheet("合同导入模板", [[
		"序号",
		"年份",
		"项目号",
		"项目名称",
		"总包",
		"分包",
		"合同金额/结算金额",
		"税率",
		"报量含税",
		"报量金额",
		"合同付款比例",
		"开票金额",
		"已付（代付+到分包）",
		"质保期开始时间",
		"质保期结束时间",
		"是否有保证金",
		"保证金金额",
		"项目部经营人员",
		"项目进度",
		"初审金额",
		"结算应收金额",
		"有无合同",
		"合同扫描件",
		"无合同原因",
		"备注"
	], [
		1,
		2026,
		"DEMO-A-2026",
		"示例住宅A区",
		"示例建设集团",
		"示例劳务公司",
		12e5,
		"9%",
		"不含税",
		"",
		"80%",
		"",
		"",
		"",
		"",
		"有",
		5e4,
		"王经营",
		"在建",
		0,
		0,
		"有",
		"",
		"",
		"示例，导入前请改"
	]]), "合同管理表");
	utils.book_append_sheet(wb, utils.aoa_to_sheet([
		[
			"年份",
			"项目号",
			"项目名称",
			"流水类型",
			"收款去向",
			"日期",
			"金额",
			"不含税金额",
			"开票税率",
			"发票号",
			"期次",
			"备注"
		],
		[
			2026,
			"DEMO-A-2026",
			"示例住宅A区",
			"报量",
			"",
			"2026-03-31",
			18e4,
			"",
			"",
			"",
			"2026-03",
			"3月报量"
		],
		[
			2026,
			"DEMO-A-2026",
			"示例住宅A区",
			"开票",
			"",
			"2026-04-12",
			2e5,
			183486.24,
			9,
			"1100000001",
			"",
			""
		],
		[
			2026,
			"DEMO-A-2026",
			"示例住宅A区",
			"收款",
			"总包代付农民工",
			"2026-04-15",
			8e4,
			"",
			"",
			"",
			"",
			""
		],
		[
			2026,
			"DEMO-A-2026",
			"示例住宅A区",
			"收款",
			"到分包公司",
			"2026-04-28",
			7e4,
			"",
			"",
			"",
			"",
			""
		]
	]), "报量开票收款");
	utils.book_append_sheet(wb, noteSheet([
		"填写说明（此表不会导入）",
		"合同管理是独立模块。月报量、开票、收款请在第二张表按笔填写。",
		"如果只填第一张表里的月报量/开票/收款合计，导入时会各生成一笔「导入合计」，之后可再拆明细。",
		"「是否有押金」已改为保证金：填 有/无，金额填在保证金金额。",
		"项目进度只能是：在建 / 完工 / 总版图 / 初审 / 终审 / 分包结算 / 结算完成 / 结算已开票 / 质保期 / 退质保金 / 完成。旧表里的「结算」当作分包结算，「审计」当作终审。",
		"报量含税列填「含税」或「不含税」。每个合同可以不同。开票、收款仍按实际金额。",
		"两条线：① 应收 = 含税报量 × 付款比例；合同未付 = 应收 − 已付。② 剩余款 = 开票金额 − 已付。已付 = 代付农民工 + 到分包公司。",
		"收款请拆成两笔：去向填「到分包公司」或「总包代付农民工」，日期可以不同。",
		"「有无合同」填 有/无；填 无 时请在「无合同原因」写清原因（两个字段与导出合同表一一对应）。",
		"「合同扫描件」填文件名字符串（一般留空，在软件里上传更稳妥）；有文件名即算有合同。",
		"合同扫描件在软件里上传，文件名是「项目名称-合同电子版」，存到 data/photos/合同扫描件。有文件即有合同，没传即无合同；原因写在备注。"
	]), "填写说明");
	return wb;
}
function buildContractWorkbook(args) {
	const { contracts, entries } = args;
	const wb = utils.book_new();
	const aoa = [["合同管理表"], [
		"序号",
		"年份",
		"项目号",
		"项目名称",
		"总包",
		"分包",
		"合同金额/结算金额",
		"税率",
		"报量含税",
		"报量金额",
		"合同付款比例",
		"应收（含税报量×比例）",
		"开票金额",
		"已付（代付+到分包）",
		"代付农民工",
		"到分包公司",
		"合同未付（应收−已付）",
		"剩余款（开票金额−已付）",
		"质保期开始时间",
		"质保期结束时间",
		"是否有保证金",
		"保证金金额",
		"项目部经营人员",
		"项目进度",
		"初审金额",
		"结算应收金额",
		"有无合同",
		"合同扫描件",
		"无合同原因",
		"备注"
	]];
	contracts.forEach((c, i) => {
		const r = contractRollup(c, entries);
		aoa.push([
			i + 1,
			c.year,
			c.code,
			c.name,
			c.contractor,
			c.subcontractor,
			c.contractAmount || "",
			c.taxRate ? `${c.taxRate}%` : "",
			c.reportTaxMode === "incl" ? "含税" : "不含税",
			(c.reportTaxMode === "incl" ? r.reportIncl : r.reportExcl) || "",
			c.payRatio ? `${c.payRatio}%` : "",
			r.payable || "",
			r.invoice || "",
			r.receipt || "",
			r.workerPay || "",
			r.subPay || "",
			r.dueRemain || "",
			r.remain || "",
			c.warrantyStart,
			c.warrantyEnd,
			c.hasDeposit ? "有" : "无",
			c.hasDeposit ? c.depositAmount || "" : "",
			c.manager,
			c.status,
			c.prelimAmount || "",
			c.settleReceivable || "",
			c.hasPaper === false ? "无" : "有",
			c.scanFileName || "",
			c.noContractReason || "",
			c.remark
		]);
	});
	utils.book_append_sheet(wb, sheetFromAoa(aoa), "合同管理表");
	const reportRows = [[
		"年份",
		"项目号",
		"项目名称",
		"日期",
		"录入金额",
		"报量按",
		"税率",
		"含税金额",
		"不含税金额",
		"期次",
		"影像文件",
		"备注"
	]];
	const invoiceRows = [[
		"年份",
		"项目号",
		"项目名称",
		"日期",
		"含税金额",
		"不含税金额",
		"开票税率",
		"发票号",
		"影像文件",
		"备注"
	]];
	const receiptRows = [[
		"年份",
		"项目号",
		"项目名称",
		"日期",
		"收款去向",
		"金额",
		"回单号",
		"影像文件",
		"备注"
	]];
	const filesRows = [[
		"类型",
		"年份",
		"项目号",
		"项目名称",
		"日期",
		"文件名",
		"说明"
	]];
	for (const e of entries) {
		const c = contracts.find((x) => x.id === e.contractId);
		if (!c) continue;
		if (e.kind === "report") {
			const tax = splitTax(e.amount, c.taxRate, c.reportTaxMode || "excl");
			reportRows.push([
				c.year,
				c.code,
				c.name,
				e.date,
				numOut(e.amount),
				c.reportTaxMode === "incl" ? "含税" : "不含税",
				numOut(c.taxRate),
				numOut(tax.incl),
				numOut(tax.excl),
				e.no,
				e.fileName,
				e.remark
			]);
		} else if (e.kind === "invoice") invoiceRows.push([
			c.year,
			c.code,
			c.name,
			e.date,
			numOut(e.amount),
			numOut(e.amountExcl),
			numOut(e.taxRate),
			e.no,
			e.fileName,
			e.remark
		]);
		else if (e.kind === "receipt") receiptRows.push([
			c.year,
			c.code,
			c.name,
			e.date,
			e.payTo === "worker" ? "总包代付农民工" : "到分包公司",
			numOut(e.amount),
			e.no,
			e.fileName,
			e.remark
		]);
		if (e.fileName) filesRows.push([
			e.kind === "invoice" ? "开票" : e.kind === "receipt" ? "收款" : "报量",
			c.year,
			c.code,
			c.name,
			e.date,
			e.fileName,
			e.payTo === "worker" ? "代付农民工" : e.remark
		]);
	}
	utils.book_append_sheet(wb, titledSheet("月报量明细", reportRows), "月报量明细");
	utils.book_append_sheet(wb, titledSheet("开票明细", invoiceRows), "开票明细");
	utils.book_append_sheet(wb, titledSheet("收款明细", receiptRows), "收款明细");
	const cmp = [[
		"年份",
		"项目号",
		"项目名称",
		"含税报量",
		"应收（含税报量×比例）",
		"开票金额",
		"已付（代付+到分包）",
		"代付农民工",
		"到分包公司",
		"合同未付（应收−已付）",
		"剩余款（开票金额−已付）"
	]];
	contracts.forEach((c) => {
		const r = contractRollup(c, entries);
		cmp.push([
			c.year,
			c.code,
			c.name,
			r.reportIncl || "",
			r.payable || "",
			r.invoice || "",
			r.receipt || "",
			r.workerPay || "",
			r.subPay || "",
			r.dueRemain || "",
			r.remain || ""
		]);
	});
	utils.book_append_sheet(wb, titledSheet("资金对照", cmp), "资金对照");
	utils.book_append_sheet(wb, titledSheet("影像资料", filesRows), "影像资料");
	utils.book_append_sheet(wb, noteSheet([
		"导出说明（此表不会导入）",
		"合同管理表是汇总。明细在：月报量 / 开票 / 收款。资金对照是公式结果。",
		"应收 = 含税报量 × 付款比例。合同未付 = 应收 − 已付。剩余款 = 开票金额 − 已付。",
		"已付 = 代付农民工 + 到分包公司。收款明细里两笔日期可以不同。",
		"影像资料列出已上传文件名，原件在 NAS 的 data/photos（报量单、发票、收款回单、合同扫描件）。"
	]), "填写说明");
	return wb;
}
function parseFullAttendanceWorkbook(buf, fallbackYear) {
	const wb = readWb(buf);
	const year = detectWorkbookYear(wb, fallbackYear);
	const expName = wb.SheetNames.find((n) => n.includes("报销"));
	const expenses = expName ? parseExpenseWorksheet(wb.Sheets[expName], year) : [];
	const peopleName = wb.SheetNames.find((n) => !isInsuranceSheet(n) && n.includes("人员"));
	const first = wb.SheetNames.find((n) => !isInsuranceSheet(n) && !n.includes("说明"));
	const candidate = peopleName || first;
	const source = candidate ? sheetRecords(wb.Sheets[candidate]) : [];
	const people = peopleName || source[0] && [
		"身份证号",
		"身份证",
		"IC卡号",
		"人员编号",
		"联系电话",
		"日工资",
		"银行卡号",
		"工资历史"
	].some((k) => k in source[0]) ? source.map((row) => rowToPerson(row)).filter((x) => Boolean(x)) : [];
	const teamSheet = wb.Sheets["班组列表"];
	const teams = teamSheet ? mergeTeams([], sheetToRows(teamSheet).map((row) => ({
		id: pick(row, ["班组编号"]),
		name: pick(row, ["班组名称"])
	}))).teams : [];
	const attendance = [];
	for (const name of wb.SheetNames) {
		const monthMatch = name.match(/(\d+)\s*月/);
		if (!monthMatch) continue;
		const rows = attendanceSheetRows(name, wb.Sheets[name]);
		if (!rows.length) continue;
		const month = requireAttendanceMonth(Number(monthMatch[1]), name);
		const sheetYear = name.match(/(20\d{2})/);
		for (const row of rows) {
			const rec = attFromRow(row, sheetYear ? Number(sheetYear[1]) : year, month);
			if (rec) attendance.push(rec);
		}
	}
	const payName = wb.SheetNames.find((n) => n.includes("发放"));
	const policies = [];
	const members = [];
	const polName = wb.SheetNames.find((n) => n.includes("保险保单"));
	if (polName) {
		const aoa = utils.sheet_to_json(wb.Sheets[polName], {
			header: 1,
			defval: "",
			raw: true
		});
		const hi = aoa.findIndex((r) => r.some((c) => String(c).trim() === "保单号"));
		if (hi >= 0) {
			const headers = aoa[hi].map((c) => String(c).trim());
			const rows = [];
			for (const row of aoa.slice(hi + 1)) {
				const o = {};
				headers.forEach((h, i) => {
					if (h) o[h] = cellStr(row[i], h);
				});
				if (Object.values(o).some((v) => v)) rows.push(o);
			}
			const byNo = /* @__PURE__ */ new Map();
			for (const row of rows) {
				const no = pick(row, ["保单号"]);
				if (!no) continue;
				const id = uid();
				byNo.set(no, id);
				policies.push({
					id,
					policyNo: no,
					name: pick(row, ["名称"]),
					buyer: pick(row, ["购买公司"]),
					company: pick(row, ["保险公司"]),
					premiumPerPerson: parseNumber(pick(row, ["每人保费"])),
					headcount: parseNumber(pick(row, ["人数"])),
					coverage: parseNumber(pick(row, ["保额/人"])),
					periodStart: normalizeDate(pick(row, ["保险期开始"])),
					periodEnd: normalizeDate(pick(row, ["保险期结束"])),
					linkedPolicyId: "",
					contracts: parseContractFiles(pick(row, [
						"合同文件",
						"保险合同",
						"保单文件"
					])),
					remark: pick(row, ["备注"])
				});
			}
			for (const row of rows) {
				const p = policies.find((x) => x.policyNo === pick(row, ["保单号"]));
				const linked = byNo.get(pick(row, ["组合保单号"]));
				if (p && linked) p.linkedPolicyId = linked;
			}
			const memName = wb.SheetNames.find((n) => n.includes("保险人员"));
			if (memName) for (const row of sheetRecords(wb.Sheets[memName])) {
				const name = pick(row, ["姓名"]);
				if (!name || isTotalRow(name)) continue;
				members.push({
					id: uid(),
					policyId: byNo.get(pick(row, ["保单号"])) || "",
					name,
					leader: pick(row, ["队长", "组长"]),
					startDate: normalizeDate(pick(row, ["开始日期"])),
					endDate: normalizeEndDate(pick(row, ["结束日期"])),
					remark: pick(row, ["备注"])
				});
			}
		}
	}
	return {
		year,
		people,
		teams,
		attendance,
		payments: payName ? sheetRecords(wb.Sheets[payName]).map(rowToPayment).filter((x) => x !== null) : [],
		expenses,
		policies,
		members
	};
}
function dpart(dt) {
	return (dt || "").slice(0, 10);
}
function hasAttContent(a) {
	return hasContent(a);
}
function buildFullWorkbook(args) {
	const { year, people, attendance, payments, expenses = [], insurancePolicies = [], insuranceMembers = [], contracts = [], contractEntries = [], months: monthArg, skipPeople = false, skipPay = false, skipExp = false } = args;
	const wb = utils.book_new();
	const monthList = Array.isArray(monthArg) && monthArg.length ? monthArg : Array.from({ length: 12 }, (_, i) => ({
		year,
		month: i + 1
	}));
	const yearSet = [...new Set(monthList.map((x) => x.year))].sort((a, b) => a - b);
	const peopleByName = indexPeopleByName(people);
	const singleYear = yearSet.length <= 1;
	if (!skipPeople) utils.book_append_sheet(wb, sheetFromAoa(peopleSheetAoa(people)), "人员信息");
	if (!skipPeople && (args.teams || []).length) utils.book_append_sheet(wb, sheetFromAoa([["班组编号", "班组名称"], ...(args.teams || []).map((team) => [team.id, team.name])]), "班组列表");
	for (const { year: y, month: m } of monthList) {
		const monthRows = attendance.filter((a) => a.year === y && a.month === m && a.name.trim() && hasAttContent(a));
		const aoa = [[`${y}年${m}月考勤`], [
			"序号",
			"姓名",
			"班组",
			"出勤天数",
			"加班小时",
			"补助",
			"扣款",
			"餐补",
			"计薪",
			"工资",
			"加班费",
			"应发工资",
			"加班规则",
			"备注"
		]];
		monthRows.forEach((a, i) => {
			const p = peopleByName.get(nameKey(a.name));
			if (p === null) {
				aoa.push([
					i + 1,
					a.name,
					a.team,
					a.days || "",
					a.otHours || "",
					a.allowance || "",
					a.deduction || "",
					"",
					AMBIGUOUS_NAME_REMARK,
					"",
					"",
					"",
					"",
					a.remark || ""
				]);
				return;
			}
			const wage = getWageAt(p, y, m);
			const calc = monthPay(a, wage);
			aoa.push([
				i + 1,
				a.name,
				a.team || p?.team || "",
				calc.days || "",
				calc.otHours || "",
				calc.allowance || "",
				calc.deduction || "",
				calc.meal || "",
				wage.payType === "month" ? "按月" : "按工天",
				wage.payType === "month" ? wage.monthWage || "" : wage.dailyWage || "",
				calc.ot || "",
				calc.pay || "",
				wage.otRule || "",
				a.remark || ""
			]);
		});
		const sheetName = singleYear ? `${m}月考勤` : `${y}年${m}月考勤`;
		utils.book_append_sheet(wb, sheetFromAoa(aoa), sheetName);
	}
	if (!skipPay) utils.book_append_sheet(wb, sheetFromAoa(paymentSheetAoa(payments)), "发放记录");
	if (!skipExp) utils.book_append_sheet(wb, sheetFromAoa(expenseSheetAoa(expenses)), "报销单");
	if (insurancePolicies.length) {
		const paoa = [["保险保单"], [
			"保单号",
			"名称",
			"购买公司",
			"保险公司",
			"每人保费",
			"人数",
			"保额/人",
			"保险期开始",
			"保险期结束",
			"保险期天数",
			"总保费",
			"组合保单号",
			"合同文件",
			"备注"
		]];
		for (const p of insurancePolicies) {
			const linked = insurancePolicies.find((x) => x.id === p.linkedPolicyId);
			paoa.push([
				p.policyNo,
				p.name,
				p.buyer,
				p.company,
				p.premiumPerPerson || "",
				p.headcount || "",
				p.coverage || "",
				dpart(p.periodStart),
				dpart(p.periodEnd),
				daysBetween(p.periodStart, p.periodEnd) || "",
				(p.premiumPerPerson || 0) * (p.headcount || 0) || "",
				linked?.policyNo || "",
				contractFilesCell(p.contracts),
				p.remark
			]);
		}
		utils.book_append_sheet(wb, sheetFromAoa(paoa), "保险保单");
		const iaoa = [["保险人员"], [
			"保单号",
			"姓名",
			"队长",
			"开始日期",
			"结束日期",
			"状态",
			"备注"
		]];
		for (const m of insuranceMembers) {
			const pol = insurancePolicies.find((p) => p.id === m.policyId);
			iaoa.push([
				pol?.policyNo || "",
				m.name,
				m.leader,
				dpart(m.startDate),
				dpart(m.endDate),
				m.endDate ? "已结束" : "在保",
				m.remark || ""
			]);
		}
		utils.book_append_sheet(wb, sheetFromAoa(iaoa), "保险人员");
	}
	if (contracts.length || contractEntries.length) {
		const cwb = buildContractWorkbook({
			contracts,
			entries: contractEntries
		});
		for (const name of cwb.SheetNames) utils.book_append_sheet(wb, cwb.Sheets[name], name);
	}
	for (const y of yearSet) {
		const sumAoa = [[`${y}年度工资汇总表`], [
			"序号",
			"姓名",
			"班组",
			"1月",
			"2月",
			"3月",
			"4月",
			"5月",
			"6月",
			"7月",
			"8月",
			"9月",
			"10月",
			"11月",
			"12月",
			"全年合计",
			"已发放金额",
			"未发放金额",
			"发放状态"
		]];
		const workAoa = [[`${y}年度工天加班汇总表`], [
			"序号",
			"姓名",
			"班组",
			"1月工天",
			"1月加班",
			"2月工天",
			"2月加班",
			"3月工天",
			"3月加班",
			"4月工天",
			"4月加班",
			"5月工天",
			"5月加班",
			"6月工天",
			"6月加班",
			"7月工天",
			"7月加班",
			"8月工天",
			"8月加班",
			"9月工天",
			"9月加班",
			"10月工天",
			"10月加班",
			"11月工天",
			"11月加班",
			"12月工天",
			"12月加班",
			"全年工天",
			"全年加班"
		]];
		const { rows } = summarizeYear({
			people,
			attendance,
			payments,
			year: y,
			fallbackYear: year
		});
		for (const row of rows) {
			const { person, months } = row;
			const total = round2(row.yearPayAmt);
			const paid = round2(row.paid);
			const unpaid = round2(row.unpaid);
			const status = total === 0 ? "未计" : unpaid <= 0 ? "已结清" : paid > 0 ? "部分发放" : "未发放";
			sumAoa.push([
				sumAoa.length - 1,
				person.name,
				person.team,
				...months.map((m) => round2(m.pay) || ""),
				total || "",
				paid || "",
				row.ambiguous ? "" : unpaid || "",
				row.remark || status
			]);
			if (!row.worked) continue;
			workAoa.push([
				workAoa.length - 1,
				row.ambiguous ? `${person.name}（${row.remark}）` : person.name,
				person.team,
				...months.flatMap((m) => [m.days || "", m.otHours || ""]),
				row.yearDays || "",
				row.yearOt || ""
			]);
		}
		utils.book_append_sheet(wb, sheetFromAoa(sumAoa), singleYear ? "汇总" : `${y}年汇总`);
		utils.book_append_sheet(wb, sheetFromAoa(workAoa), singleYear ? "工天加班" : `${y}年工天加班`);
	}
	return wb;
}
export { isDerivedSheet as $, rowToPayment as A, peopleSheetAoa as B, parseExpenseWorksheet as C, inspectPaymentSheet as D, buildPaymentWorkbook as E, parseAttendanceSheet as F, cellStr as G, rowToPerson as H, requireAttendanceMonth as I, duplicateNotice as J, contractFilesCell as K, DEMO_PEOPLE as L, attFromRow as M, attendanceSheetRows as N, paymentSheetAoa as O, attendanceTemplateWb as P, hasPolicyColumns as Q, buildPeopleWorkbook as R, parseExpenseSheet as S, DEMO_PAY as T, SKIP_SHEETS as U, peopleTemplateWb as V, attendanceImportKey as W, findDuplicateGroups as X, expenseKey as Y, findDuplicatePayments as Z, periodUnsetNotice as _, sheetFromAoa as _t, contractTemplateWb as a, normalizeDate as at, expenseSheetAoa as b, titledSheet as bt, insuranceMemberTemplateWb as c, numCell as ct, COMBINED_POLICY_NOTE as d, parseContractFiles as dt, isInsuranceSheet as et, datePart as f, paymentKey as ft, memberDays as g, replaceAttendanceRows as gt, isActive as h, readWb as ht, contractKey as i, mergePayments as it, DEMO_ATT as j, paymentTemplateWb as k, parseInsuranceMembersSheet as l, numOut as lt, emptyPolicy as m, planAttendanceImport as mt, parseFullAttendanceWorkbook as n, isTotalRow as nt, mergeContracts as o, normalizeEndDate as ot, emptyMember as p, pick as pt, detectWorkbookYear as q, buildContractWorkbook as r, mergeExpenses as rt, parseContractWorkbook as s, noteSheet as st, buildFullWorkbook as t, isSafeFileName as tt, planInsuranceRestore as u, numPick as ut, prevDayEnd as v, sheetRecords as vt, rowToExpense as w, expenseTemplateWb as x, utils as xt, buildExpenseWorkbook as y, sheetToRows as yt, parsePeopleSheet as z };
