import { test } from "node:test";
import assert from "node:assert/strict";
import * as XLSX from "xlsx";
import { planNamedImport, applyNamedImport } from "../src/lib/named-import";
import { parsePeopleSheet, parseAttendanceSheet, parseFullAttendanceWorkbook, parseInsuranceMembersSheet,
  planAttendanceImport, replaceAttendanceRows, planInsuranceRestore } from "../src/lib/excel";
import { handWb, buf, person, att, policy, member } from "./roundtrip/fixtures";

test("同名档案只按原编号覆盖，缺列保留银行卡与工资等已有字段，明确填零能覆盖", () => {
  const previous = person({ id: "old", name: " 合成甲 ", dailyWage: 500 });
  const untouched = person({ id: "other", name: "合成丙" });
  const source = [previous, untouched];
  const rows = parsePeopleSheet(buf(handWb("人员信息", [["姓名", "班组", "日工资"], ["合成甲", "新班", 0], ["合成乙", "新班", 200]])), source);
  const plan = planNamedImport(source, rows);
  const result = applyNamedImport(source, plan, new Set(["old"]));
  assert.deepEqual(result.map((p) => p.name.trim()), ["合成甲", "合成丙", "合成乙"]);
  assert.equal(result[0].id, "old");
  assert.equal(result[0].team, "新班");
  assert.equal(result[0].dailyWage, 0);
  assert.equal(result[0].cardNo, previous.cardNo);
  assert.deepEqual(result[0].wageHistory, previous.wageHistory);
  assert.equal(result[1], untouched);
  assert.equal(applyNamedImport(source, plan, new Set())[0], previous);
});

test("文件或目标存在重名时不猜覆盖对象，保留其他可确认的行", () => {
  const names = (values: string[]) => values.map((name, i) => ({ name, id: String(i) }));
  const source = names(["甲", " 甲", "乙", "丙", "constructor"]);
  const plan = planNamedImport(source, names(["甲", "乙", "乙 ", "丁", "constructor"]));
  assert.deepEqual(plan.ambiguous, ["甲", "乙"]);
  assert.deepEqual(plan.fresh.map((p) => p.name), ["丁"]);
  assert.deepEqual(plan.matches.map((m) => m.existing.id), ["4"]);
});

test("跨月替换只触及原文件列出的人员月份，保留同人其他月及另外一人", () => {
  const existing = [att({ id: "1", name: " 甲", month: 3 }), att({ id: "2", name: "甲", month: 4 }),
    att({ id: "3", name: "乙", month: 3 }), att({ id: "4", name: "乙", month: 4 })];
  const incoming = [att({ id: "a", name: "甲", month: 3 }), att({ id: "b", name: "乙", month: 4 })];
  assert.deepEqual(replaceAttendanceRows(existing, incoming).map((p) => p.id), ["2", "3", "a", "b"]);
  const plan = planAttendanceImport(incoming, existing, 2025, 5, false, false);
  assert.deepEqual(plan.map((p) => [p.year, p.month, p.conflict]), [[2025, 5, false], [2025, 5, false]]);
});

test("参保清单不能成为人员或考勤，保险日期不参与考勤推断", () => {
  const insuranceOnly = handWb("2025年参保人员", [["姓名", "队长"], ["参保甲", "队长乙"]]);
  assert.deepEqual(parsePeopleSheet(buf(insuranceOnly)), []);
  assert.deepEqual(parseAttendanceSheet(buf(insuranceOnly), 2026), []);
  assert.deepEqual(parseFullAttendanceWorkbook(buf(insuranceOnly), 2026).people, []);
  XLSX.utils.book_append_sheet(insuranceOnly, XLSX.utils.aoa_to_sheet([["姓名", "出勤天数"], ["工人甲", 12]]), "3月考勤");
  const raw = buf(insuranceOnly);
  assert.deepEqual(parseAttendanceSheet(raw, 2026).map((r) => [r.name, r.year, r.month]), [["工人甲", 2026, 3]]);
  assert.deepEqual(parseFullAttendanceWorkbook(raw, 2026).people, []);
  assert.deepEqual(parseInsuranceMembersSheet(buf(handWb("人员信息", [["姓名"], ["工人甲"]]))), []);
});

test("参保覆盖保留原保期，拒绝混入其他保单，并保留该姓名在其他保单的记录", () => {
  const current = policy({ id: "local", policyNo: "A" });
  const base = member({ id: "m", name: "甲", policyId: current.id, startDate: "2026-01-01", endDate: "2026-02-01" });
  const other = member({ id: "n", name: "甲", policyId: "unrelated" });
  const read = (number: string) => parseInsuranceMembersSheet(buf(handWb("保险人员", [["姓名", "队长", "保单号"], ["甲", "新队长", number]])), [base], current);
  assert.throws(() => read("B"), /其他保单/);
  const fresh = read("A").map((row) => ({ ...row, policyId: current.id }));
  const updated = applyNamedImport([base, other], planNamedImport([base], fresh), new Set(["m"]));
  assert.deepEqual(updated, [{ ...base, leader: "新队长" }, other]);
});

test("误选保险或名册 Excel 时，普通分项导入不会把同名者变成空白考勤", () => {
  const renamed = handWb("Sheet1", [["保单号", "姓名", "开始日期", "结束日期", "备注"], ["P01", "合成甲", "2026-01-01", "", "在保"]]);
  assert.deepEqual(parsePeopleSheet(buf(renamed)), []);
  assert.deepEqual(parseAttendanceSheet(buf(renamed), 2026), []);
  const ledger = handWb("3月新增人员", [["姓名", "日工资", "备注"], ["合成甲", 200, "已建档"]]);
  XLSX.utils.book_append_sheet(ledger, XLSX.utils.aoa_to_sheet([["姓名", "备注"], ["合成乙", "工伤休息"]]), "3月考勤");
  assert.deepEqual(parseAttendanceSheet(buf(ledger), 2026).map((row) => row.name), ["合成乙"]);
  assert.deepEqual(parseFullAttendanceWorkbook(buf(ledger), 2026).attendance.map((row) => row.name), ["合成乙"]);
  for (const invalid of ["0月考勤", "13月考勤"]) {
    const input = buf(handWb(invalid, [["姓名", "出勤天数"], ["合成甲", 1]]));
    assert.throws(() => parseFullAttendanceWorkbook(input, 2026), /月份/);
    assert.throws(() => parseAttendanceSheet(input, 2026), /月份/);
  }
});

test("保险恢复的组合险和成员使用当前保单编号，重新参保的不同期间可补回", () => {
  const old = policy({ id: "saved-a", policyNo: "A" });
  const a = policy({ id: "file-a", policyNo: "A" });
  const b = policy({ id: "file-b", policyNo: "B", linkedPolicyId: a.id });
  const before = member({ policyId: old.id, name: "甲", startDate: "2026-01-01 00:00" });
  const rows = [member({ policyId: a.id, name: "甲", startDate: "2026-01-01" }),
    member({ policyId: a.id, name: "甲", startDate: "2026-07-01" })];
  const result = planInsuranceRestore([old], [before], [b, a], rows);
  assert.equal(result.policies[0].linkedPolicyId, old.id);
  assert.deepEqual(result.members.map((m) => [m.policyId, m.startDate]), [[old.id, "2026-07-01"]]);
  assert.deepEqual(planInsuranceRestore([old, ...result.policies], [before, ...result.members], [b, a], rows), { policies: [], members: [] });
});
