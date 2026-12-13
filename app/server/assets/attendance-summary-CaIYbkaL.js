import { a as sumQuantity } from "./num-Dlq2IpKh.js";
import { S as hasContent, a as monthPay, g as monthStatus, p as derivedYears, r as getWageAt, s as round2, y as paymentsInYear } from "./wage-Bs1wF8aN.js";
import { F as ownerKey, P as nameKey } from "./teams-BN6TcUbE.js";
import { b as bucketRaw, i as isPaid, o as isPending, s as isProxyPaid, x as groupBuckets } from "./payments-stats-D3CVaUZy.js";
const NO_ATTENDANCE_REMARK = "本年无考勤记录";
const AMBIGUOUS_NAME_REMARK = "同名待核对";
function indexPeopleByName(people) {
	const indexed = /* @__PURE__ */ new Map();
	for (const person of people) {
		const key = nameKey(person.name);
		if (key) indexed.set(key, indexed.has(key) ? null : person);
	}
	return indexed;
}
function fallbackPayYear(s) {
	const y = Number(s.year);
	if (y >= 2e3 && y <= 2100) return y;
	const years = derivedYears(s);
	return years[years.length - 1] ?? (/* @__PURE__ */ new Date()).getFullYear();
}
function filledMonthsOf(attendance, year) {
	return Array.from({ length: 12 }, (_, i) => monthStatus(attendance, year, i + 1).filled > 0).filter(Boolean).length;
}
function monthlyCells(person, mine, year) {
	return Array.from({ length: 12 }, (_, i) => {
		const month = i + 1;
		const rows = mine.filter((a) => a.month === month);
		const wage = rows.length && person ? getWageAt(person, year, month) : null;
		return {
			days: sumQuantity(rows.map((a) => a.days || 0)),
			otHours: sumQuantity(rows.map((a) => a.otHours || 0)),
			...!person && rows.some(hasContent) ? { ambiguousRecord: true } : {},
			pay: wage ? round2(rows.reduce((sum, a) => sum + monthPay(a, wage).pay, 0)) : 0,
			allowance: round2(rows.reduce((sum, a) => sum + (a.allowance || 0), 0)),
			deduction: round2(rows.reduce((sum, a) => sum + (a.deduction || 0), 0))
		};
	});
}
function summarizeYear(args) {
	const { people, attendance, payments, year, fallbackYear } = args;
	const yearPay = paymentsInYear(payments, year, fallbackYear);
	const paidRows = yearPay.filter(isPaid);
	const attendanceByName = /* @__PURE__ */ new Map();
	for (const a of attendance) {
		if (a.year !== year) continue;
		const key = nameKey(a.name);
		const bucket = attendanceByName.get(key);
		if (bucket) bucket.push(a);
		else attendanceByName.set(key, [a]);
	}
	const paidByName = /* @__PURE__ */ new Map();
	for (const p of paidRows) {
		const key = ownerKey(p);
		paidByName.set(key, (paidByName.get(key) ?? 0) + p.amount);
	}
	const peopleByName = indexPeopleByName(people);
	const rows = [];
	for (const [key, person] of peopleByName) {
		const mine = attendanceByName.get(key) ?? [];
		const worked = mine.some(hasContent);
		if (!worked) continue;
		const months = monthlyCells(person, mine, year);
		const yearPayAmt = round2(months.reduce((s, m) => s + m.pay, 0));
		const yearDays = sumQuantity(months.map((m) => m.days));
		const yearOt = sumQuantity(months.map((m) => m.otHours));
		const paid = round2(paidByName.get(key) ?? 0);
		rows.push({
			person: person ?? {
				id: `ambiguous:${key}`,
				name: key,
				team: ""
			},
			ambiguous: !person,
			months,
			yearPayAmt,
			yearDays,
			yearOt,
			paid,
			unpaid: person ? round2(yearPayAmt - paid) : 0,
			worked,
			noAttendance: false,
			remark: person ? "" : AMBIGUOUS_NAME_REMARK
		});
	}
	const rowNames = new Set(rows.map((r) => nameKey(r.person.name)));
	const orphans = /* @__PURE__ */ new Map();
	for (const p of paidRows) {
		const name = ownerKey(p);
		if (rowNames.has(name)) continue;
		orphans.set(name, (orphans.get(name) || 0) + (p.amount || 0));
	}
	const zeroMonths = () => Array.from({ length: 12 }, () => ({
		days: 0,
		pay: 0,
		otHours: 0,
		allowance: 0,
		deduction: 0
	}));
	const orphanRows = [...orphans.entries()].map(([name, amount]) => {
		const paid = round2(amount);
		const known = peopleByName.get(name);
		const ambiguous = known === null;
		return {
			person: known ?? {
				id: `${ambiguous ? "ambiguous" : "pay-only"}:${name}`,
				name,
				team: ""
			},
			ambiguous,
			months: zeroMonths(),
			yearPayAmt: 0,
			yearDays: 0,
			yearOt: 0,
			paid,
			unpaid: ambiguous ? 0 : -paid,
			worked: false,
			noAttendance: true,
			remark: ambiguous ? AMBIGUOUS_NAME_REMARK : NO_ATTENDANCE_REMARK
		};
	}).sort((a, b) => b.paid - a.paid || a.person.name.localeCompare(b.person.name, "zh"));
	rows.push(...orphanRows);
	const rowsPaidSum = round2(rows.reduce((s, r) => s + r.paid, 0));
	const paidTotal = round2(paidRows.reduce((s, p) => s + p.amount, 0));
	const includedNames = new Set(rows.map((r) => nameKey(r.person.name)));
	const offRows = paidRows.filter((p) => !includedNames.has(ownerKey(p)));
	const proxyRows = paidRows.filter(isProxyPaid);
	return {
		rows,
		should: round2(rows.reduce((s, r) => s + r.yearPayAmt, 0)),
		paid: paidTotal,
		unpaid: round2(rows.reduce((s, r) => s + r.unpaid, 0)),
		ambiguousCount: rows.filter((r) => r.ambiguous).length,
		rowsPaidSum,
		offRowsPaid: {
			count: offRows.length,
			amount: round2(offRows.reduce((s, p) => s + p.amount, 0))
		},
		proxyAmt: round2(proxyRows.reduce((s, p) => s + p.amount, 0)),
		proxyCount: proxyRows.length,
		pendingAmt: round2(yearPay.filter(isPending).reduce((s, p) => s + p.amount, 0)),
		filledMonths: filledMonthsOf(attendance, year)
	};
}
function teamRows(people, registeredNames = []) {
	const counts = /* @__PURE__ */ new Map();
	for (const p of people) {
		const key = String(p.team ?? "").trim();
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}
	return groupBuckets([...people.map((p) => p.team), ...registeredNames], "未分班组").map((b) => ({
		key: b.value,
		team: !b.empty && b.label === "未分班组" ? `${b.label}（班组名）` : b.label,
		count: counts.get(bucketRaw(b.value)) ?? 0
	})).sort((a, b) => b.count - a.count || a.team.localeCompare(b.team, "zh"));
}
export { teamRows as a, summarizeYear as i, fallbackPayYear as n, indexPeopleByName as r, AMBIGUOUS_NAME_REMARK as t };
