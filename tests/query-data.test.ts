import { test } from "node:test";
import assert from "node:assert/strict";
import { personMonths, summarizeYear } from "../src/lib/attendance-summary";
import { groupBuckets } from "../src/lib/buckets";
import { round2 } from "../src/lib/wage";
import { buildQueryResults, buildQuerySlips, queryMonthRange, queryPrintResults, queryRange, queryTeamResults } from "../src/lib/query-data";
import type { AttendanceRow, Payment, Person } from "../src/lib/types";

function person(over: Partial<Person> & { id: string; name: string }): Person {
  return {
    team: "一组", personNo: "", idCard: "", gender: "男", age: 30, birthday: "", phone: "",
    dailyWage: 100, monthWage: 0, payType: "day", otRule: "按小时:20", mealAllowance: 10,
    bank: "", cardNo: "", address: "", idIssuer: "", idValidFrom: "", idValidTo: "", remark: "", ...over,
  };
}
function att(over: Partial<AttendanceRow> & { id: string; name: string; year: number; month: number }): AttendanceRow {
  return { team: "旧班组", days: 0, otHours: 0, allowance: 0, deduction: 0, remark: "", ...over };
}
function pay(over: Partial<Payment> & { id: string }): Payment {
  return { owner: "张三", receiver: "", date: "", amount: 0, source: "", remark: "", ...over };
}
const range = queryRange({ year: 2025, month: 12, day: 31 }, { year: 2026, month: 1, day: 5 });
const people = [
  person({ id: "p1", name: " 张三 ", team: " 新组 ", wageHistory: [
    { id: "w1", remark: "", fromDate: "2025-01-01", payType: "day", dailyWage: 100, monthWage: 0, otRule: "按小时:20", mealAllowance: 10 },
    { id: "w2", remark: "", fromDate: "2026-01-31", payType: "day", dailyWage: 200, monthWage: 0, otRule: "按小时:20", mealAllowance: 10 },
  ] }),
  person({ id: "p2", name: "李四", team: "旧组" }),
];
const attendance = [
  att({ id: "a1", name: "张三", year: 2025, month: 12, days: 2, otHours: 1, allowance: 0.1, remark: "年末" }),
  att({ id: "a2", name: " 张三", year: 2026, month: 1, days: 1, otHours: 0.5, allowance: 0.2, remark: "前半月" }),
  att({ id: "a3", name: "张三 ", year: 2026, month: 1, days: 2, otHours: 1, deduction: 0.1, remark: "后半月" }),
  att({ id: "excluded", name: "张三", year: 2026, month: 2, days: 30 }),
];
const payments = [
  pay({ id: "self", date: "2025-12-31", amount: 100.1 }),
  pay({ id: "proxy", date: "2026-1-5", amount: 50.2, owner: "张三 ", receiver: " 李四" }),
  pay({ id: "collected", date: "2026/1/5", amount: 75.3, owner: "李四", receiver: "张三" }),
  pay({ id: "pending", amount: 900 }),
  pay({ id: "early", date: "2025-12-30", amount: 10 }),
  pay({ id: "late", date: "2026-01-06", amount: 20 }),
  pay({ id: "invalid", date: "2026-02-31", amount: 30 }),
];

test("查询区间：跨年、整月与按日范围各自正确，反向年月日一起对调", () => {
  assert.deepEqual(range.span, [{ year: 2025, month: 12 }, { year: 2026, month: 1 }]);
  const reversed = queryRange({ year: 2026, month: 1, day: 5 }, { year: 2025, month: 12, day: 31 });
  assert.deepEqual(reversed, { ...range, swapped: true });
  assert.deepEqual(queryRange({ year: 2026, month: 1, day: 20 }, { year: 2026, month: 1, day: 2 }), {
    span: [{ year: 2026, month: 1 }], startDate: "2026-01-02", endDate: "2026-01-20", swapped: true,
  });
});

test("查询区间：日夹到真实月末，闰年与非法年月不溢出", () => {
  assert.equal(queryRange({ year: 2024, month: 2, day: 31 }, { year: 2024, month: 3, day: 1 }).startDate, "2024-02-29");
  assert.equal(queryRange({ year: 2026, month: 2, day: 31 }, { year: 2026, month: 3, day: 1 }).startDate, "2026-02-28");
  assert.deepEqual(queryRange({ year: 2026, month: 13, day: 1 }, { year: 2026, month: 3, day: 1 }).span, []);
});

test("3至10月查询只列实际考勤：10月新进人员不补到3至9月，中断/离开月份也不补零", () => {
  const r = queryMonthRange({ year: 2026, month: 3 }, { year: 2026, month: 10 });
  const roster = [person({ id: "early", name: "早进" }), person({ id: "late", name: "晚进" }), person({ id: "none", name: "未进场" })];
  const rows = [
    att({ id: "early-mar", name: "早进", year: 2026, month: 3, days: 2 }),
    att({ id: "early-jun", name: "早进", year: 2026, month: 6, days: 3 }),
    att({ id: "late-oct", name: "晚进", year: 2026, month: 10, days: 4 }),
    att({ id: "late-empty", name: "晚进", year: 2026, month: 9 }),
    att({ id: "none-empty", name: "未进场", year: 2026, month: 10 }),
  ];
  const results = buildQueryResults({ people: roster, attendance: rows, payments: [], range: r });
  const summary = queryTeamResults(results, "一组", r.span, "attendance");
  assert.deepEqual(summary.months.map((month) => [month.month, month.rows.map((row) => row.person.name)]), [[3, ["早进"]], [6, ["早进"]], [10, ["晚进"]]]);
  assert.deepEqual(summary.members.map((row) => row.person.name), ["早进", "晚进"]);
  assert.equal(summary.totals.days, 9);
  assert.equal(summary.totals.pay, 990);
  assert.deepEqual(results[1].recordMonths, [{ year: 2026, month: 10 }]);
  assert.deepEqual(results[1].months.filter((month) => month.hasRecord).map((month) => month.month), [10]);
});

test("实际考勤包含纯备注、补助、扣款及历史负工时，空白零行和姓名班组不触发记录", () => {
  const r = queryMonthRange({ year: 2026, month: 1 }, { year: 2026, month: 8 });
  const p = person({ id: "content", name: "工友" });
  const rows = [
    att({ id: "blank", name: "工友", year: 2026, month: 1, remark: " \n " }),
    att({ id: "remark", name: "工友", year: 2026, month: 2, remark: "停工待料" }),
    att({ id: "allowance", name: "工友", year: 2026, month: 3, allowance: 30 }),
    att({ id: "deduction", name: "工友", year: 2026, month: 4, deduction: 20 }),
    att({ id: "days", name: "工友", year: 2026, month: 5, days: -1 }),
    att({ id: "ot", name: "工友", year: 2026, month: 6, otHours: -2 }),
    att({ id: "cancel-positive", name: "工友", year: 2026, month: 7, days: 1 }),
    att({ id: "cancel-negative", name: "工友", year: 2026, month: 7, days: -1 }),
  ];
  const before = JSON.stringify({ p, rows });
  const result = buildQueryResults({ people: [p], attendance: rows, payments: [], range: r })[0];
  assert.deepEqual(result.recordMonths.map(({ month }) => month), [2, 3, 4, 5, 6, 7]);
  const team = queryTeamResults([result], "一组", r.span, "attendance");
  assert.deepEqual(team.months.map(({ month }) => month), [2, 3, 4, 5, 6, 7]);
  assert.equal(team.months[5].totals.days, 0, "实际正负记录相抵后仍有记录");
  assert.equal(team.totals.days, result.totals.days);
  assert.equal(team.totals.pay, result.totals.pay);
  assert.equal(round2(team.months.reduce((sum, month) => sum + month.totals.pay, 0)), result.totals.pay);
  assert.equal(JSON.stringify({ p, rows }), before);
});

test("跨年查询保留真实月份顺序，跨年中的空月不生成考勤表", () => {
  const r = queryMonthRange({ year: 2025, month: 12 }, { year: 2026, month: 2 });
  const p = person({ id: "cross-year", name: "跨年工友" });
  const rows = [
    att({ id: "feb", name: p.name, year: 2026, month: 2, days: 3 }),
    att({ id: "jan-empty", name: p.name, year: 2026, month: 1 }),
    att({ id: "dec", name: p.name, year: 2025, month: 12, days: 2 }),
  ];
  const result = buildQueryResults({ people: [p], attendance: rows, payments: [], range: r })[0];
  assert.equal(result.months.length, 3, "金额内部仍覆盖完整查询区间");
  assert.deepEqual(result.recordMonths, [{ year: 2025, month: 12 }, { year: 2026, month: 2 }]);
  const summary = queryTeamResults([result], "一组", r.span, "attendance");
  assert.deepEqual(summary.months.map(({ year, month }) => [year, month]), [[2025, 12], [2026, 2]]);
  assert.equal(summary.totals.days, 5);
  assert.equal(summary.totals.pay, result.totals.pay);
});

test("工资班组保留仅发放和代收者，考勤班组不补入他们，待发或区间外发放不触发成员", () => {
  const r = queryMonthRange({ year: 2026, month: 10 }, { year: 2026, month: 10 });
  const roster = [
    person({ id: "owner", name: "本人" }), person({ id: "receiver", name: "代收人" }),
    person({ id: "pending", name: "待发人" }), person({ id: "outside", name: "区间外" }),
  ];
  const paid = [
    pay({ id: "proxy-only", owner: "本人", receiver: "代收人", date: "2026-10-05", amount: 50 }),
    pay({ id: "pending-only", owner: "待发人", amount: 20 }),
    pay({ id: "outside-only", owner: "区间外", date: "2026-09-30", amount: 30 }),
  ];
  const results = buildQueryResults({ people: roster, attendance: [], payments: paid, range: r });
  const attendanceOnly = queryTeamResults(results, "一组", r.span, "attendance");
  assert.deepEqual(attendanceOnly.members, []);
  assert.deepEqual(attendanceOnly.months, []);
  const wages = queryTeamResults(results, "一组", r.span, "wage");
  assert.deepEqual(wages.members.map((row) => row.person.name), ["本人", "代收人"]);
  assert.deepEqual(wages.months, [], "仅发放不能伪造考勤月");
  assert.equal(wages.paidAsOwner, 50);
  assert.equal(wages.difference, -50);
  assert.deepEqual(queryTeamResults(results, "一组", r.span).members, wages.members, "默认工资口径兼容原调用");
  const slips = buildQuerySlips(wages.members);
  assert.equal(slips.length, 2);
  assert.ok(slips.every((slip) => !slip.months.length && slip.pays.length === 1));
  assert.equal(results[0].proxyOut, 50);
  assert.equal(results[1].collected, 50);
});

test("查询按整月累加重复考勤，工资历史按月末生效，与年度 personMonths 同口径", () => {
  const result = buildQueryResults({ people, attendance, payments, range })[0];
  assert.equal(result.totals.days, 5, "月末到月初的日期范围仍查询两个完整考勤月份");
  assert.equal(result.totals.otHours, 2.5);
  assert.equal(result.months[0].pay, 240.1, "200 底薪 + 20 加班 + 20 餐补 + 0.1 补助");
  assert.equal(result.months[1].pay, 660.1, "两个同月原始行分别算薪后累加：220.2 + 439.9");
  assert.equal(result.totals.pay, 900.2);
  assert.equal(result.months[1].remark, "前半月；后半月");
  assert.equal(result.months[1].pay, round2(personMonths(people[0], attendance, 2026)[0].pay));
  const slips = buildQuerySlips([result]);
  assert.equal(slips[0].total, 900.2);
  assert.deepEqual(slips[0].months, result.months);
});

test("月薪的同月重复行逐行计算，保留既有 personMonths 口径而不静默去重", () => {
  const p = person({ id: "month", name: "王五", payType: "month", monthWage: 6000, mealAllowance: 0 });
  const rows = [att({ id: "m1", name: "王五", year: 2026, month: 1, days: 1 }), att({ id: "m2", name: "王五", year: 2026, month: 1, days: 2 })];
  const result = buildQueryResults({ people: [p], attendance: rows, payments: [], range })[0];
  assert.equal(result.months[1].pay, 12000);
  assert.equal(result.months[1].pay, personMonths(p, rows, 2026)[0].pay);
});

test("发放按规范化起止日筛选：owner 已发含代发，工资条本人/代收/他人代领分列", () => {
  const results = buildQueryResults({ people, attendance, payments, range });
  const row = results[0];
  assert.deepEqual(row.pays.map((item) => item.id), ["self", "proxy", "collected"], "同日记录保留原顺序");
  assert.deepEqual(row.pays.map((item) => item.date), ["2025-12-31", "2026-01-05", "2026-01-05"]);
  assert.equal(row.paidAsOwner, 150.3, "100.1 本人 + 50.2 代发，不计代收他人的钱");
  assert.equal(row.difference, 749.9);
  assert.equal(row.paidSelf, 100.1);
  assert.equal(row.collected, 75.3);
  assert.equal(row.proxyOut, 50.2);
  const slip = buildQuerySlips([row])[0];
  assert.equal(slip.paid, 100.1);
  assert.equal(slip.unpaidSelf, 800.1);
  assert.equal(slip.collected, 75.3);
  assert.equal(slip.proxyOut, 50.2);
  assert.equal(results[1].paidAsOwner, 75.3, "代领张三的钱不能再计入李四 owner 金额");
});

test("班组按当前人员档案 trim 分桶，保留未分组选项但不补入无记录成员，合计舍入到分", () => {
  const currentPeople = [...people, person({ id: "empty1", name: "赵六", team: " " }), person({ id: "empty2", name: "钱七", team: "" })];
  const results = buildQueryResults({ people: currentPeople, attendance, payments, range });
  const teams = groupBuckets(currentPeople.map((item) => item.team), "未分班组");
  assert.ok(teams.some((bucket) => bucket.value === "" && bucket.label === "未分班组"));
  const current = queryTeamResults(results, "新组");
  assert.deepEqual(current.members.map((row) => row.person.id), ["p1"]);
  assert.equal(current.totals.days, 5);
  assert.equal(current.totals.pay, 900.2);
  assert.equal(current.paidAsOwner, 150.3);
  assert.equal(current.difference, 749.9);
  const empty = queryTeamResults(results, "");
  assert.deepEqual(empty.members, []);
  assert.deepEqual(empty.months, []);
  assert.equal(empty.totals.pay, 0);
  assert.equal(empty.totals.days, 0);
  assert.deepEqual(queryTeamResults(results, "不存在").members, []);
});

test("同名歧义保留不同人员行，但不猜测历史归属或重复计入班组合计/工资条", () => {
  const currentPeople = [...people, person({ id: "duplicate", name: "张三", team: "旧组" })];
  const results = buildQueryResults({ people: currentPeople, attendance, payments, range });
  assert.equal(results[0].ambiguous, true);
  assert.equal(results[2].ambiguous, true);
  assert.deepEqual(results[0].months, []);
  assert.deepEqual(results[0].recordMonths, range.span);
  assert.deepEqual(results[0].pays, []);
  assert.equal(results[0].paidAsOwner, 0);
  assert.equal(queryTeamResults(results, "新组").ambiguousCount, 1);
  assert.equal(queryTeamResults(results, "新组").totals.pay, 0);
  assert.deepEqual(queryPrintResults(results, ["p1", "duplicate"]), []);
  assert.deepEqual(buildQuerySlips([results[0], results[2]]), []);
});

test("只计算当前人或班组时沿用全册的重名、跨组代收和顺序，不选择人员或查无此人时返回空", () => {
  const roster = [...people, person({ id: "same", name: "张三", team: "另一组" })];
  const ledger = { people: roster, attendance, payments, range };
  const all = buildQueryResults(ledger);
  assert.deepEqual(buildQueryResults({ ...ledger, target: { name: " 李四 " } }), [all[1]]);
  assert.equal(all[1].collected, 50.2, "保留其他组转来的代收");
  assert.deepEqual(buildQueryResults({ ...ledger, target: { name: "张三" } }), [all[0], all[2]]);
  const team = buildQueryResults({ ...ledger, target: { team: "新组" } });
  assert.deepEqual(team, [all[0]]);
  assert.equal(team[0].ambiguous, true, "另一组的同名仍参与歧义判定");
  assert.deepEqual(buildQueryResults({ ...ledger, target: { name: "" } }), []);
  assert.deepEqual(buildQueryResults({ ...ledger, target: { name: "查无此人" } }), []);
});

test("工资条范围绑定当前班组，陈旧勾选与重复ID不能打印其他班组人员", () => {
  const results = buildQueryResults({ people, attendance, payments, range });
  assert.deepEqual(queryPrintResults(results, ["p1", "p2", "p1"], "新组").map((row) => row.person.id), ["p1"]);
  assert.deepEqual(queryPrintResults(results, ["p1"], "旧组"), []);
  assert.deepEqual(queryPrintResults(results, ["p1", "p2"]).map((row) => row.person.id), ["p1", "p2"]);
});

test("只有备注仍显示、打印，无内容与空人员不会生成工资空单，查询不修改输入", () => {
  const p = person({ id: "remark", name: "工友" });
  const rows = [att({ id: "r", name: "工友", year: 2026, month: 1, remark: "工伤休息" })];
  const before = JSON.stringify({ people: [p], attendance: rows, payments });
  const result = buildQueryResults({ people: [p], attendance: rows, payments, range })[0];
  assert.equal(result.months[1].hasContent, true);
  assert.equal(result.months[1].hasRecord, true);
  assert.equal(result.months[0].hasRecord, false);
  assert.equal(result.totals.days, 0);
  assert.equal(result.totals.pay, 0);
  assert.equal(buildQuerySlips([result])[0].months[0].remark, "工伤休息");
  assert.equal(JSON.stringify({ people: [p], attendance: rows, payments }), before);
  const noData = buildQueryResults({ people: [p], attendance: [], payments: [], range });
  assert.equal(noData[0].months.length, 2);
  assert.deepEqual(noData[0].recordMonths, []);
  assert.ok(noData[0].months.every((month) => !month.hasRecord));
  assert.equal(noData[0].totals.pay, 0);
  assert.deepEqual(buildQuerySlips(noData), []);
  assert.deepEqual(buildQueryResults({ people: [], attendance: rows, payments, range }), []);
});

test("班组逐月列出每个人、当月小计和区间汇总，跨年与重复考勤不串月", () => {
  const members = [...people, person({ id: "p3", name: "王五", team: "新组" })];
  const rows = [...attendance, att({ id: "p3-dec", name: "王五", year: 2025, month: 12, days: 3 })];
  const results = buildQueryResults({ people: members, attendance: rows, payments, range });
  const before = JSON.stringify(results);
  const summary = queryTeamResults(results, "新组", range.span);
  assert.deepEqual(summary.months.map(({ year, month }) => [year, month]), [[2025, 12], [2026, 1]]);
  assert.deepEqual(summary.months[0].rows.map((row) => [row.person.id, row.month.days]), [["p1", 2], ["p3", 3]]);
  assert.deepEqual(summary.months[1].rows.map((row) => [row.person.id, row.month.days]), [["p1", 3]]);
  assert.equal(summary.months[0].totals.days, 5);
  assert.equal(summary.months[0].totals.pay, 570.1);
  assert.equal(summary.months[1].totals.otHours, 1.5);
  assert.equal(summary.months[1].totals.pay, 660.1);
  assert.equal(summary.totals.days, 8);
  assert.equal(summary.totals.pay, round2(summary.months.reduce((sum, month) => sum + month.totals.pay, 0)));
  assert.equal(summary.paidAsOwner, 150.3, "逐月工资不会改变按发放日期统计的区间已发");
  assert.equal(JSON.stringify(results), before);
});

test("逐月班组只在实际来源月份提示同名，不为无记录人员和空册生成月份", () => {
  const duplicate = person({ id: "duplicate", name: "张三", team: "新组" });
  const results = buildQueryResults({ people: [...people, duplicate], attendance, payments, range });
  const summary = queryTeamResults(results, "新组", range.span);
  assert.equal(summary.months.length, 2);
  assert.equal(summary.ambiguousCount, 2);
  for (const month of summary.months) {
    assert.equal(month.rows.length, 2);
    assert.ok(month.rows.every((row) => row.ambiguous));
    assert.equal(month.totals.days, 0);
    assert.equal(month.totals.pay, 0);
  }
  const noRows = buildQueryResults({ people, attendance: [], payments: [], range });
  assert.deepEqual(queryTeamResults(noRows, "新组", range.span).months, []);
  assert.deepEqual(queryTeamResults([], "新组", range.span).months, []);
});

test("全员同名时也只在实际有记录的10月提示，不猜分配且默认范围不丢失或重复月份", () => {
  const r = queryMonthRange({ year: 2026, month: 3 }, { year: 2026, month: 10 });
  const roster = [person({ id: "same-a", name: "同名" }), person({ id: "same-b", name: " 同名 " })];
  const rows = [att({ id: "blank-sep", name: "同名", year: 2026, month: 9 }), att({ id: "oct", name: "同名", year: 2026, month: 10, days: 10 })];
  const results = buildQueryResults({ people: roster, attendance: rows, payments: [], range: r });
  for (const result of results) {
    assert.deepEqual(result.recordMonths, [{ year: 2026, month: 10 }]);
    assert.deepEqual(result.months, []);
    assert.equal(result.totals.days, 0);
    assert.equal(result.totals.pay, 0);
  }
  for (const summary of [queryTeamResults(results, "一组", r.span, "attendance"), queryTeamResults(results, "一组")]) {
    assert.deepEqual(summary.months.map(({ month }) => month), [10]);
    assert.deepEqual(summary.months[0].rows.map(({ person: p }) => p.id), ["same-a", "same-b"]);
    assert.ok(summary.months[0].rows.every((row) => row.ambiguous && row.month.hasRecord));
    assert.equal(summary.totals.days, 0);
    assert.equal(summary.totals.pay, 0);
  }
});

test("特殊名称班组不混入其他人员或代发金额，小数工时各层合计与年度一致", () => {
  const members = [person({ id: "a", name: "甲", team: "__all__" }), person({ id: "b", name: "乙", team: "其他组" })];
  const rows = [
    att({ id: "a1", name: "甲", year: 2026, month: 1, days: 0.1, otHours: 0.1 }),
    att({ id: "a2", name: "甲", year: 2026, month: 1, days: 0.2, otHours: 0.2 }),
    att({ id: "b1", name: "乙", year: 2026, month: 1, days: 2, otHours: 3 }),
  ];
  const values = buildQueryResults({ people: members, attendance: rows, payments: [pay({ id: "paid-a", owner: "甲", date: "2026-01-02", amount: 100 }), pay({ id: "paid-b", owner: "乙", date: "2026-01-02", amount: 40 })], range });
  const selected = groupBuckets(members.map((p) => p.team), "未分班组").find((bucket) => bucket.label === "__all__")!.value;
  const summary = queryTeamResults(values, selected, range.span);
  assert.deepEqual(summary.members.map((row) => row.person.name), ["甲"]);
  assert.equal(summary.paidAsOwner, 100);
  assert.equal(summary.totals.days, 0.3);
  assert.deepEqual(summary.months.map(({ year, month }) => [year, month]), [[2026, 1]]);
  assert.equal(summary.months[0].totals.otHours, 0.3);
  assert.equal(values[0].months[1].days, 0.3);
  assert.equal(personMonths(members[0], rows, 2026)[0].days, 0.3);
  const crossMonth = rows.slice(0, 2).map((row, index) => ({ ...row, month: index + 1 }));
  const annual = summarizeYear({ people: members, attendance: crossMonth, payments: [], year: 2026, fallbackYear: 2026 });
  assert.equal(annual.rows[0].yearDays, 0.3);
  assert.equal(annual.rows[0].yearOt, 0.3);
  assert.deepEqual(queryPrintResults(values, ["a", "b"], selected).map((row) => row.person.name), ["甲"]);
});
