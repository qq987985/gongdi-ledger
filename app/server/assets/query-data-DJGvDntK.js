import { a as sumQuantity, t as numOr } from "./num-Dlq2IpKh.js";
import { a as money } from "./utils-ByBPGW40.js";
import { S as hasContent, a as monthPay, b as ymKey, f as daysInMonth, i as isMonthly, m as isValidYear, n as foldDaily, o as parseOtRule, r as getWageAt, s as round2, v as parseDateYmd, x as ymd } from "./wage-Bs1wF8aN.js";
import { F as ownerKey, I as receiverOf, P as nameKey } from "./teams-BN6TcUbE.js";
import { S as inBucket, a as isPaidSelf, i as isPaid } from "./payments-stats-D3CVaUZy.js";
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
function workerAttendance(name, attendance) {
	const groups = /* @__PURE__ */ new Map();
	for (const row of attendance) {
		if (nameKey(row.name) !== name || !isValidYear(row.year) || !Number.isInteger(row.month) || row.month < 1 || row.month > 12 || !hasAttendanceRecord(row)) continue;
		const key = ymKey(row.year, row.month);
		const rows = groups.get(key) ?? [];
		rows.push(row);
		groups.set(key, rows);
	}
	const months = Array.from(groups.values(), (rows) => ({
		year: rows[0].year,
		month: rows[0].month,
		days: sumQuantity(rows.map((row) => numOr(row.days))),
		otHours: sumQuantity(rows.map((row) => numOr(row.otHours)))
	})).sort((a, b) => b.year - a.year || b.month - a.month);
	return {
		months,
		days: sumQuantity(months.map((row) => row.days)),
		otHours: sumQuantity(months.map((row) => row.otHours))
	};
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
export { queryPrintResults as a, queryWageAdditions as c, queryMonthRange as i, queryWageRoundingNote as l, buildQuerySlips as n, queryTeamResults as o, queryAvailableDates as r, workerAttendance as s, buildQueryResults as t, queryWageTotal as u };
