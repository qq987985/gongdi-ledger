import * as XLSX from "xlsx";
import { buildFullWorkbook, mergeExpenses, mergePayments, parseAttendanceSheet, parseFullAttendanceWorkbook } from "../../src/lib/excel";
import { check, eq, okv } from "./harness";
import { att, buf, expense, member, payment, person, policy } from "./fixtures";

export function runFullBook() {
  check("整本", "整本导出→整本导入：人员/考勤/发放/报销/保险 一个模块都不丢，数值抽样正确", () => {
    const p1 = person();
    const p2 = person({ name: "李四", personNo: "D2", team: "二班" });
    const pol = policy();
    const wb = buildFullWorkbook({
      year: 2026,
      teams: [{ id: "empty-team", name: "待进场班组" }],
      people: [p1, p2],
      attendance: [att({ name: "张三", month: 4 }), att({ name: "李四", month: 4, days: 18 })],
      payments: [payment(), payment({ id: "p2", owner: "李四", amount: 8000 })],
      expenses: [expense(), expense({ id: "x2", name: "差旅", amount: 1200, qty: 1, price: 1200 })],
      insurancePolicies: [pol],
      insuranceMembers: [member({ policyId: pol.id, name: "张三" }), member({ policyId: pol.id, name: "李四", endDate: "2026-08-31" })],
      months: [{ year: 2026, month: 4 }],
    });
    const parsed = parseFullAttendanceWorkbook(buf(wb), 2026);
    eq(parsed.teams, [{ id: "empty-team", name: "待进场班组" }], "无人班组");
    eq(
      [parsed.people.length, parsed.attendance.length, parsed.payments.length, parsed.expenses.length, parsed.policies.length, parsed.members.length],
      [2, 2, 2, 2, 1, 2],
      "整本模块条数",
    );
    eq([parsed.people[0].name, parsed.people[1].name], ["张三", "李四"], "人员");
    eq(parsed.attendance.map((a) => [a.name, a.month, a.days]), [["张三", 4, 22], ["李四", 4, 18]], "考勤");
    eq(parsed.payments.map((p) => p.amount), [10000, 8000], "发放金额");
    eq(parsed.expenses.map((e) => e.amount), [300, 1200], "报销金额");
    okv(parsed.policies[0].policyNo === "P-2026-001", "保单号");
  });

  check("整本", "整本导出→整本导入：两年考勤 sheet 互不串（2025 的行不能落到 2026）", () => {
    const wb = buildFullWorkbook({
      year: 2025, people: [person()],
      attendance: [att({ year: 2025, month: 3, days: 20 }), att({ year: 2026, month: 3, days: 30 })],
      payments: [],
      months: [{ year: 2025, month: 3 }, { year: 2026, month: 3 }],
    });
    const parsed = parseFullAttendanceWorkbook(buf(wb), 2025);
    eq(parsed.attendance.map((a) => [a.year, a.month, a.days]).sort(), [[2025, 3, 20], [2026, 3, 30]], "两年考勤");
  });

  check("整本", "真实 XLSX 的年度工资和工天加班逐笔汇总，同名历史不重复计入个人", () => {
    const people = [
      person({ name: "甲 ", dailyWage: 100.05, mealAllowance: 0, otRule: "" }),
      person({ name: "乙", team: "一班" }), person({ name: "乙 ", team: "二班" }),
    ];
    const entry = (name: string, month: number, days: number, otHours: number, year = 2026) =>
      att({ name, year, month, days, otHours, allowance: 0, deduction: 0 });
    const attendance = [
      entry("甲", 4, 0.1, 0.1), entry("甲", 4, 0.1, 0.2), entry("甲 ", 4, 0.2, 0.3),
      entry("甲", 5, 0.3, 0.3), entry("甲", 4, 1, 2, 2025), entry("乙", 4, 3, 4),
    ];
    const payments = [
      payment({ owner: "甲", receiver: "甲", amount: 20.1 }),
      payment({ owner: "甲 ", receiver: "代收人", amount: 1.01 }),
      payment({ owner: "甲", amount: 80, date: "" }),
      payment({ owner: "甲", amount: 10, date: "2025-11-01" }),
      payment({ owner: "乙", amount: 200 }),
    ];
    const file = buf(buildFullWorkbook({
      year: 2026, people, attendance, payments,
      months: [{ year: 2025, month: 4 }, { year: 2026, month: 4 }, { year: 2026, month: 5 }],
    }));
    const wb = XLSX.read(file, { type: "array" });
    const data = (sheet: string) => XLSX.utils.sheet_to_json<(string | number)[]>(wb.Sheets[sheet], { header: 1, defval: "" }).slice(2);
    const [salary, ...ambiguousSalary] = data("2026年汇总");
    eq([salary[6], salary[7], ...salary.slice(15)], [40.03, 30.02, 70.05, 21.11, 48.94, "部分发放"], "单行取分、跨月、含代收且排除待发");
    const [work, ...ambiguousWork] = data("2026年工天加班");
    eq([...work.slice(9, 13), ...work.slice(27)], [0.4, 0.6, 0.3, 0.3, 0.7, 0.9], "逐月和全年工时");
    const [prior] = data("2025年汇总");
    eq([prior[6], ...prior.slice(15, 18)], [100.05, 100.05, 10, 90.05], "上年单独归集");
    eq(ambiguousSalary.length, 1, "同名只列一个姓名组");
    eq([ambiguousSalary[0][1], ambiguousSalary[0][2], ambiguousSalary[0][6], ...ambiguousSalary[0].slice(15)],
      ["乙", "", "", "", 200, "", "同名待核对"], "同名已发一次，工资和差额待核对");
    eq(ambiguousWork.map((r) => [r[1], r[2], ...r.slice(27)]), [["乙（同名待核对）", "", 3, 4]], "工时按姓名一组合计");
    const raw = data("2026年4月考勤").find((r) => r[1] === "乙");
    eq(raw?.slice(7, 14), ["", "同名待核对", "", "", "", "", ""], "原始月表不套用同名档案标准，备注保留");
    eq(parseFullAttendanceWorkbook(file, 2026).attendance.map((a) => [a.year, a.month, a.name.trim(), a.days, a.otHours]),
      [[2025, 4, "甲", 1, 2], [2026, 4, "甲", 0.1, 0.1], [2026, 4, "甲", 0.1, 0.2],
       [2026, 4, "甲", 0.2, 0.3], [2026, 4, "乙", 3, 4], [2026, 5, "甲", 0.3, 0.3]], "各月原始行完整保留");
  });

  check("整本", "单年度整本备份/考勤导出（sheet 名不带年份）在导入年份不同时，考勤年份不能被改", () => {
    const wb = buildFullWorkbook({
      year: 2025, people: [person()],
      attendance: [att({ year: 2025, month: 3, days: 20 }), att({ year: 2025, month: 7, days: 15 })],
      payments: [],
    });
    const parsed = parseFullAttendanceWorkbook(buf(wb), 2026);
    const attOnly = buildFullWorkbook({
      year: 2025, people: [person()], attendance: [att({ year: 2025, month: 3, days: 20 })],
      payments: [], skipPeople: true, skipPay: true, skipExp: true,
    });
    const viaAttImport = parseAttendanceSheet(buf(attOnly), 2026);
    eq(
      [[...new Set(parsed.attendance.map((a) => a.year))], [...new Set(viaAttImport.map((a) => a.year))]],
      [[2025], [2025]],
      "整本导入 / 导入考勤 两条入口解析出的年份（fallback=2026，文件标题是「2025年3月考勤」）",
    );
  });

  check("整本", "重复导入同一份整本：发放/报销记录不翻倍（走真实 mergePayments / mergeExpenses）", () => {
    const pwb = buildFullWorkbook({
      year: 2026, people: [person()], attendance: [], payments: [payment(), payment({ id: "p2", owner: "李四", amount: 8000 })],
      months: [{ year: 2026, month: 4 }],
    });
    const ewb = buildFullWorkbook({
      year: 2026, people: [person()], attendance: [], payments: [], expenses: [expense()],
      months: [{ year: 2026, month: 4 }],
    });
    const pp = parseFullAttendanceWorkbook(buf(pwb), 2026);
    const pe = parseFullAttendanceWorkbook(buf(ewb), 2026);
    let pays: any[] = [];
    let exps: any[] = [];
    const merge = () => {
      pays = mergePayments(pays, pp.payments).merged;
      exps = mergeExpenses(exps, pe.expenses || []).merged;
    };
    merge(); merge();
    eq([pays.length, exps.length], [2, 1], "两次导入后的发放/报销条数（第一次 2 条 / 1 条）");
  });
}
