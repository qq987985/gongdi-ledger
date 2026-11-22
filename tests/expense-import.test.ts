import assert from "node:assert/strict";
import { test } from "node:test";
import { buildBackupWorkbook } from "../src/lib/backup-book";
import { buildExpenseWorkbook, expenseTemplateWb, mergeExpenses, parseExpenseSheet, parseFullAttendanceWorkbook } from "../src/lib/excel";
import { buf, expense, handWb } from "./roundtrip/fixtures";

test("报销导入分别保留合法零值并拒绝空白、非法金额，报告实际 Excel 行号", () => {
  const head = ["年份", "项目名称", "金额", "数量", "单价"];
  const zero = [2026, "合成零元", 0, 2, 150];
  const valid = handWb("报销单", [["导入模板"], head, zero, ["总计", "总计", 0]]);
  const [row] = parseExpenseSheet(buf(valid), 2026);
  assert.deepEqual([row.amount, row.qty, row.price], [0, 2, 150]);

  const malformed = handWb("报销单", [["导入模板"], head, zero, [], [2026, "合成空白", "", 2, 150], [2026, "合成非法", "三百", 2, 150]]);
  for (const parse of [parseExpenseSheet, parseFullAttendanceWorkbook]) {
    assert.throws(() => parse(buf(malformed), 2026), /2 行需要修正.*\n第 5 行：金额.*\n第 6 行：金额/);
  }
});

test("旧报销表只有缺少金额列时才允许根据有效数量和单价计算", () => {
  const valid = handWb("旧报销", [["名称", "数量", "单价"], ["旧金额", 2, "¥1,200"], ["真实零数量", 0, 150]]);
  assert.deepEqual(parseExpenseSheet(buf(valid), 2026).map((row) => row.amount), [2400, 0]);
  const single = handWb("旧报销", [["name", "price"], ["单项", 150]]);
  assert.deepEqual(parseExpenseSheet(buf(single), 2026).map((row) => row.amount), [150]);
  const malformed = handWb("旧报销", [["名称", "数量", "单价"], ["旧金额", "无效", 150], ["未填单价", 2, ""]]);
  assert.throws(() => parseExpenseSheet(buf(malformed), 2026), /第 2 行：旧表没有金额列.*\n第 3 行：旧表没有金额列/);
});

test("真实整本备份保留合法跨年和同年同内容费用，再次恢复不增加金额", () => {
  const items = [2025, 2026, 2026].map((year, i) => expense({
    id: `exp-${i}`, year, date: "", period: "", name: "同名费用", amount: 120, payoutId: "old-batch", voucherId: "old-voucher",
  }));
  const workbook = buildBackupWorkbook({ year: 2026, years: [2025, 2026], people: [], attendance: [], payments: [], expenses: items });
  const restore = () => parseFullAttendanceWorkbook(buf(workbook), 2026).expenses;
  const initial = mergeExpenses([], restore());
  assert.deepEqual(initial.merged.map((row) => [row.id, row.year, row.amount]), [["exp-0", 2025, 120], ["exp-1", 2026, 120], ["exp-2", 2026, 120]]);
  assert.ok(initial.merged.every((row) => !row.payoutId && !row.voucherId), "普通 Excel 不创建批次或凭证关系");
  const again = mergeExpenses(initial.merged, restore());
  assert.deepEqual([again.added, again.skipped, again.merged.reduce((sum, row) => sum + row.amount, 0)], [0, 3, 360]);
});

test("无编号旧表按现有笔数逐一核对，同内容独立行保留且重新解析仍可幂等", () => {
  const header = ["年份", "项目名称", "金额", "购买时间", "报销人"];
  const entry = [2026, "旧表同内容", 120, "2026/10/1", "合成人员"];
  const file = buf(handWb("报销单", [header, entry, entry, [2025, "旧表同内容", 120, "", "合成人员"]]));
  const existing = expense({ id: "already", name: "旧表同内容", claimant: "合成人员", year: 2026, amount: 120, date: "2026-10-01" });
  const first = mergeExpenses([existing], parseExpenseSheet(file, 2026));
  assert.deepEqual([first.added, first.skipped], [2, 1]);
  assert.deepEqual(first.merged.map((row) => row.year), [2026, 2026, 2025]);
  assert.equal(new Set(first.merged.map((row) => row.id)).size, 3);
  assert.ok(first.merged.every((row) => row.id));
  const second = mergeExpenses(first.merged, parseExpenseSheet(file, 2026));
  assert.deepEqual([second.added, second.skipped, second.merged], [0, 3, first.merged]);
});

test("带编号旧报销只按身份匹配，同一导出表补录空编号的同内容费用可追加且幂等", () => {
  const original = expense({ id: "source-exp", year: 2026, name: "合成采购", amount: 30 });
  const exportRows = parseExpenseSheet(buf(buildExpenseWorkbook([{ ...original, amount: 31 }, { ...original, id: "" }])), 2026);
  const first = mergeExpenses([original], exportRows);
  assert.deepEqual([first.added, first.skipped], [1, 1]);
  assert.deepEqual(first.merged.map((row) => row.amount), [30, 30], "已存在 ID 的金额不会被增加模式改写");
  const second = mergeExpenses(first.merged, exportRows);
  assert.deepEqual([second.added, second.skipped], [0, 2]);
  assert.ok(first.merged[1].id && first.merged[1].id !== original.id);
});

test("报销模板新增行不预生成编号，重复或非法编号提示精确行号并拒绝导入", () => {
  assert.equal(parseExpenseSheet(buf(expenseTemplateWb()), 2026)[0].id, "");
  const invalid = handWb("报销单", [["项目名称", "金额", "记录编号（勿修改）"], ["第一行", 10, "same"], ["第二行", 20, "same"], ["第三行", 30, "错误/编号"]]);
  assert.throws(() => parseExpenseSheet(buf(invalid), 2026), /第 3 行：记录编号与第 2 行重复.*\n第 4 行：记录编号格式不正确/);
});
