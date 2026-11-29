import "./utils-Iyq735Fd.js";
import { S as hasContent } from "./wage-DLV8gqjI.js";
import "./teams-B0mCT0Ko.js";
import { t as buildFullWorkbook } from "./excel-CDFq1QQb.js";
function backupMonths(input) {
	const years = /* @__PURE__ */ new Set();
	for (const y of input.years || []) if (y >= 2e3 && y <= 2100) years.add(Math.round(y));
	for (const a of input.attendance) if (a.year >= 2e3 && a.year <= 2100) years.add(Math.round(a.year));
	if (input.year >= 2e3 && input.year <= 2100) years.add(Math.round(input.year));
	if (!years.size) years.add(input.year);
	const list = [];
	for (const y of [...years].sort((a, b) => a - b)) for (let m = 1; m <= 12; m += 1) list.push({
		year: y,
		month: m
	});
	return list;
}
function buildBackupWorkbook(input) {
	return buildFullWorkbook({
		year: input.year,
		people: input.people,
		teams: input.teams || [],
		attendance: input.attendance,
		payments: input.payments,
		expenses: input.expenses || [],
		insurancePolicies: input.insurancePolicies || [],
		insuranceMembers: input.insuranceMembers || [],
		contracts: input.contracts || [],
		contractEntries: input.contractEntries || [],
		months: backupMonths(input)
	});
}
function backupCounts(input) {
	return {
		teams: (input.teams || []).length,
		people: input.people.length,
		attendance: input.attendance.filter((a) => (a.name || "").trim() && hasContent(a)).length,
		payments: input.payments.length,
		expenses: (input.expenses || []).length,
		contracts: (input.contracts || []).length,
		contractEntries: (input.contractEntries || []).length,
		policies: (input.insurancePolicies || []).length,
		insuranceMembers: (input.insuranceMembers || []).length
	};
}
function backupSummaryText(c) {
	return [
		`已备份 ${c.people} 人`,
		`${c.teams} 个班组`,
		`${c.attendance} 条考勤`,
		`${c.payments} 笔发放`,
		`${c.expenses} 条报销`,
		`${c.contracts} 份合同（含 ${c.contractEntries} 条明细）`,
		`${c.policies} 份保单`,
		`${c.insuranceMembers} 位参保人`
	].join(" / ");
}
export { backupCounts, backupSummaryText, buildBackupWorkbook };
