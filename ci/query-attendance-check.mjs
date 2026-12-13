/** 班组/个人核对与月度班组打印：只使用专用临时 DATA_DIR、构建产物和已有浏览器。
 * 先 DATA_DIR=/tmp/gongdi-team-query.XXXX node ci/mobile-print-check.mjs seed，启动 app 后执行本文件。
 * 环境：DATA_DIR、PORT（默认4700）、PLAYWRIGHT_CORE、E2E_CHROME。
 */
import assert from "node:assert/strict";
import { mkdir, copyFile, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pdfPageTexts } from "./print-pdf.mjs";

assert.ok(process.env.DATA_DIR && resolve(process.env.DATA_DIR).startsWith("/tmp/gongdi-team-query."), "仅允许专用临时数据目录");
assert.ok(process.env.PLAYWRIGHT_CORE && process.env.E2E_CHROME, "请指定已有浏览器工具路径");
const driver = await import(process.env.PLAYWRIGHT_CORE);
const browser = await (driver.chromium || driver.default?.chromium).launch({ executablePath: process.env.E2E_CHROME, headless: true });
const ctx = await browser.newContext({ baseURL: `http://127.0.0.1:${process.env.PORT || 4700}`, viewport: { width: 1440, height: 1000 } });
await ctx.addInitScript(() => {
  window.__printCount = 0;
  window.print = () => { window.__printCount++; window.__printSnapshot = [...document.querySelectorAll(".print-only")].map((el) => el.textContent).join("\n"); };
});
const page = await ctx.newPage();
const out = process.env.E2E_OUTPUT_DIR || "browser-screenshots/query-attendance-20261113";
await mkdir(out, { recursive: true });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("dialog", (d) => d.accept());
const report = [];
const clean = (s) => s.normalize("NFKC").replace(/⻓/g, "长").replace(/\s/g, "");
try {
  const status = await (await ctx.request.get("/api/auth")).json();
  const auth = await ctx.request.post("/api/auth", { data: { op: status.needSetup ? "setup" : "login", username: "admin", password: "12345678", name: "合成核对测试" } });
  assert.equal(auth.status(), 200);
  const seed = await (await ctx.request.get("/api/ledger")).json();
  const fixture = JSON.parse(await readFile(resolve(process.env.DATA_DIR, "books/default/ledger.json"), "utf8"));
  assert.ok(fixture.people.length >= 12 && fixture.attendance.length, "请先生成专用合成数据");
  assert.deepEqual(seed.people, fixture.people, "测试端口与 DATA_DIR 中的合成台账须一致");
  const names = ["核对甲", "核对乙", "核对丙", "核对丁"];
  const teams = ["乙组", "甲组", "乙组", ""];
  const people = names.map((name, i) => ({ ...seed.people[0], id: `q-p${i}`, name, team: teams[i], dailyWage: 100, mealAllowance: 0, wageHistory: [], otRule: "按小时:20", idCard: "ID-SYNTHETIC-SECRET", cardNo: "BANK-SYNTHETIC-SECRET" }));
  const attendance = names.map((name, i) => ({ ...seed.attendance[0], id: `q-a${i}`, name, year: 2026, month: 11, team: ["甲组", "甲组", "乙组", ""][i], days: [20.5, 10, 5, 3][i], otHours: [2.25, 1, 0, 4][i], allowance: 0, deduction: 0, remark: `合成备注${i}` }));
  attendance.push({ ...attendance[0], id: "q-previous", year: 2025, month: 12, days: 2, otHours: 0, remark: "跨年记录" });
  const payments = [
    { ...seed.payments[0], id: "q-self", owner: names[0], receiver: names[0], date: "2026-11-01", amount: 500 },
    { ...seed.payments[0], id: "q-proxy", owner: names[0], receiver: names[1], date: "2026-11-02", amount: 200 },
    { ...seed.payments[0], id: "q-pending", owner: names[0], receiver: names[0], date: "", amount: 900 },
  ];
  const sample = { ...seed, year: 2026, people, attendance, payments, attendanceDocs: [] };
  async function put(data) {
    const old = await ctx.request.get("/api/ledger");
    const response = await ctx.request.put("/api/ledger", { headers: { "if-match": old.headers()["x-ledger-revision"] || "" }, data });
    assert.equal(response.status(), 200, await response.text());
  }
  async function load(data = sample, route = "/query") {
    await page.goto("about:blank");
    await put(data);
    await page.goto(route, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: route === "/query" ? "查询" : "2026年考勤", exact: true }).waitFor();
  }
  async function prepareRefresh() {
    await page.evaluate(async () => {
      const src = [...document.scripts].find((s) => /\/assets\/index-[^/]+\.js/.test(s.src))?.src;
      if (!src) throw Error("找不到构建入口");
      const mod = await import(src);
      const candidates = Object.values(mod).filter((fn) => typeof fn === "function" && /\.seed/.test(fn.toString()) && /\.then/.test(fn.toString()) && /\.catch/.test(fn.toString()));
      if (candidates.length !== 1) throw Error(`同步入口识别失败 ${candidates.length}`);
      window.__pullLedger = candidates[0];
    });
  }
  async function print(button = "打印查询结果") {
    const before = await page.evaluate(() => window.__printCount);
    await page.getByRole("button", { name: button, exact: true }).click();
    await page.waitForFunction((count) => window.__printCount > count, before);
    return clean(await page.evaluate(() => window.__printSnapshot));
  }
  function attendanceOnly(text) {
    for (const banned of ["应发", "工资", "已记入", "ID-SYNTHETIC", "BANK-SYNTHETIC", "银行卡", "身份证"]) assert.ok(!text.includes(banned), `考勤件泄漏 ${banned}`);
  }
  async function range(fy = 2026, fm = 11, ty = 2026, tm = 11) {
    await page.getByLabel("从年", { exact: true }).selectOption(String(fy));
    await page.getByLabel("从月", { exact: true }).selectOption(String(fm));
    await page.getByLabel("到年", { exact: true }).selectOption(String(ty));
    await page.getByLabel("到月", { exact: true }).selectOption(String(tm));
  }
  async function pdf(file, expected, forbidden = []) {
    const viewport = page.viewportSize();
    // 按 A4 减去 24mm 页边距后的约 703px 内容宽测量，不沿用手机屏宽。
    await page.setViewportSize({ width: 703, height: 1000 });
    await page.emulateMedia({ media: "print" });
    const clipped = await page.locator(".query-number").evaluateAll((cells) => cells.filter((cell) => cell.scrollWidth > cell.clientWidth + 1).map((cell) => cell.textContent));
    assert.deepEqual(clipped, [], `${file} 数值超出列宽`);
    const crowded = await page.locator(".print-only .query-number").evaluateAll((cells) => cells.filter((cell) => {
      const box = cell.getBoundingClientRect(); if (!box.width) return false;
      const range = document.createRange(); range.selectNodeContents(cell);
      const style = getComputedStyle(cell);
      return range.getBoundingClientRect().right > box.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth) + 0.5;
    }).map((cell) => cell.textContent));
    assert.deepEqual(crowded, [], `${file} 数值侵入单元格内边距`);
    const bytes = await page.pdf({ path: `${out}/${file}.pdf`, preferCSSPageSize: true, displayHeaderFooter: false });
    const pages = pdfPageTexts(bytes);
    const text = clean(pages.flatMap((p) => p.lines.map((l) => l.text)).join(""));
    assert.ok(pages.length && pages.every((p) => !p.blank));
    for (const word of expected) assert.ok(text.includes(clean(word)), `${file} PDF 缺 ${word}`);
    for (const word of forbidden) assert.ok(!text.includes(clean(word)), `${file} PDF 多出 ${word}`);
    report.push({ file, pages: pages.length, bytes: bytes.length });
    await page.emulateMedia({ media: "screen" });
    await page.setViewportSize(viewport);
    return pages;
  }
  await load();
  await range();
  assert.equal(await page.getByLabel("查询内容", { exact: true }).inputValue(), "attendance");
  await page.getByLabel("查询姓名", { exact: true }).fill(names[0]);
  let text = await print();
  assert.ok(text.includes("20.5") && text.includes("2.25"));
  attendanceOnly(text);
  attendanceOnly(await page.getByRole("region", { name: "个人查询汇总", exact: true }).innerText());
  assert.ok(!(await page.locator("main").innerText()).includes("SYNTHETIC-SECRET"));
  await pdf("person-attendance", [names[0], "20.5", "2.25"], [names[1], "应发", "银行卡"]);
  // 用户复现：班组跨月数量合计上千，不能越过列线或挤进下一列。
  const quantities = [[159.2, 237], [132.4, 294], [175.6, 403.5], [60, 129], [204.1, 405.5], [183.7, 176.5], [21, 47], [70.6, 119], [0, 0], [2, 1]];
  const quantityPeople = quantities.map((_, index) => ({ ...people[0], id: `quantity-p${index}`, name: `合成${String(index + 1).padStart(2, "0")}`, team: "合成数量班组", dailyWage: 300 }));
  const quantityRows = quantityPeople.flatMap((person, index) => Array.from({ length: 8 }, (_, month) => ({ ...attendance[0], id: `quantity-a${index}-${month}`, name: person.name, team: person.team, month: month + 3, days: quantities[index][0] / 8, otHours: quantities[index][1] / 8, remark: "" })));
  await load({ ...sample, people: quantityPeople, attendance: quantityRows, payments: [{ ...payments[0], owner: quantityPeople[8].name, receiver: quantityPeople[8].name, date: "2026-07-01", amount: 45000 }] });
  await range(2026, 3, 2026, 10);
  await page.getByLabel("查询方式", { exact: true }).selectOption("team");
  await page.getByLabel("查询内容", { exact: true }).selectOption("wage");
  await print();
  const quantityTotals = page.locator(".print-only .query-result-sheet").last().locator("tfoot tr").first().locator("td");
  assert.equal(await quantityTotals.nth(1).textContent(), "1008.6");
  assert.equal(await quantityTotals.nth(2).textContent(), "1812.5");
  await page.setViewportSize({ width: 703, height: 1000 });
  await page.emulateMedia({ media: "print" });
  const quantityBounds = await quantityTotals.evaluateAll((cells) => cells.slice(1, 3).map((cell) => {
    const range = document.createRange(); range.selectNodeContents(cell);
    const text = range.getBoundingClientRect(); const box = cell.getBoundingClientRect(); const style = getComputedStyle(cell);
    return { value: cell.textContent, rightGap: box.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth) - text.right };
  }));
  assert.ok(quantityBounds.every((cell) => cell.rightGap >= -0.5), JSON.stringify(quantityBounds));
  await page.emulateMedia({ media: "screen" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await pdf("team-thousand-quantities", ["1008.6", "1812.5", "区间合计", "合成数量班组"], ["身份证", "银行卡"]);
  await page.setViewportSize({ width: 703, height: 1000 });
  await page.emulateMedia({ media: "print" });
  await mkdir("output/pdf", { recursive: true });
  const summaryOnly = await page.addStyleTag({ content: "@media print { .query-result-sheet:not(:last-child) { display: none !important; } }" });
  await page.pdf({ path: "output/pdf/工资汇总千位数量修复样例-1.9.11.pdf", preferCSSPageSize: true, displayHeaderFooter: false });
  await summaryOnly.evaluate((element) => element.remove());
  await page.emulateMedia({ media: "screen" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  // 合法历史数值压力样本：个人查询及工资条的明细/合计也必须容纳五位整数与两位小数。
  const quantityStress = { ...sample, people: [quantityPeople[0]], attendance: [
    { ...attendance[0], id: "quantity-positive", name: quantityPeople[0].name, days: 12345.67, otHours: 23456.78, remark: "合成数量压力样本" },
    { ...attendance[0], id: "quantity-negative", name: quantityPeople[0].name, month: 10, days: -1234.56, otHours: -2345.67, remark: "合成历史调整" },
  ], payments: [] };
  await load(quantityStress);
  await range(2026, 10, 2026, 11);
  await page.getByLabel("查询姓名", { exact: true }).fill(quantityPeople[0].name);
  await page.getByLabel("查询内容", { exact: true }).selectOption("wage");
  await print();
  await pdf("person-large-quantities", ["12345.67", "23456.78", "-1234.56", "-2345.67", "11111.11", "21111.11"], ["身份证", "银行卡"]);
  await page.getByRole("button", { name: "选择人员", exact: true }).click();
  await page.getByRole("checkbox", { name: quantityPeople[0].name, exact: true }).check();
  await print("打印工资条 1 张");
  await pdf("payslip-large-quantities", ["12345.67", "23456.78", "11111.11", "21111.11"], ["身份证", "银行卡"]);
  report.push({ scenario: "thousand-quantity-totals-and-large-person-slip", quantityBounds, passed: true });
  await load();
  await range();
  await page.getByLabel("查询姓名", { exact: true }).fill(names[0]);
  await page.getByLabel("查询方式", { exact: true }).selectOption("team");
  await page.getByLabel("查询班组", { exact: true }).selectOption("乙组");
  text = await print();
  assert.ok(text.includes(names[0]) && text.includes(names[2]) && !text.includes(names[1]));
  assert.ok(text.includes("25.5")); attendanceOnly(text);
  await pdf("team-attendance", ["乙组", names[0], names[2], "25.5"], [names[1], "应发", "身份证"]);
  await page.getByLabel("查询内容", { exact: true }).selectOption("wage");
  text = await print();
  assert.ok(text.includes("2,095.00") && text.includes("700.00"), text);
  assert.ok(!text.includes("900.00"), "待发不能计入已发");
  await pdf("team-wage", ["工资汇总", "2,095.00", "700.00"], ["ID-SYNTHETIC", "BANK-SYNTHETIC"]);
  await page.getByRole("button", { name: "选择人员", exact: true }).click();
  await page.getByRole("button", { name: "全选本班组", exact: true }).click();
  text = await print("打印工资条 2 张");
  assert.ok(text.includes("工资条"));
  assert.equal(await page.locator(".print-only .query-result-sheet").count(), 0, "打印工资条时不得同时输出查询汇总单");
  assert.equal(await page.locator(".payslip").count(), 2);
  assert.ok(!text.includes(`姓名:${names[1]}`), "代领人可出现在打款明细，但不能多印其工资条");
  const twoSlips = await pdf("two-person-slips", ["工资条", names[0], names[2]], ["工资计算"]);
  assert.equal(twoSlips.length, 1, "少量两人的工资条保持同页，并留出间隔");
  await page.emulateMedia({ media: "print" });
  assert.ok(await page.locator(".payslip + .payslip").evaluateAll((slips) => slips.every((slip) => parseFloat(getComputedStyle(slip).marginTop) >= 14)), "工资条之间需有实际间隔");
  await page.emulateMedia({ media: "screen" });
  text = await print(); assert.ok(text.includes("工资汇总") && !text.includes("台账·工资条"));
  await page.getByLabel("查询班组", { exact: true }).selectOption("甲组");
  assert.ok(await page.getByRole("button", { name: "打印工资条 0 张", exact: true }).count());
  await page.getByLabel("查询班组", { exact: true }).selectOption("");
  text = await print(); assert.ok(text.includes(names[3]) && !text.includes(names[0]));
  await page.getByLabel("查询方式", { exact: true }).selectOption("person");
  await page.getByLabel("查询姓名", { exact: true }).fill(names[0]);
  await range(2026, 11, 2025, 12);
  text = await print(); assert.ok(text.includes("2025年12月") && text.includes("22.5"));
  await pdf("person-wage", [names[0], "工资汇总", "2025年12月", "22.5"], [names[1], "身份证"]);
  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const details = page.getByRole("button", { name: "人员资料与证件影像" });
    const copyCard = page.getByRole("button", { name: "复制银行卡号", exact: true });
    assert.equal(await details.getAttribute("aria-expanded"), "false");
    assert.equal(await copyCard.count(), 0);
    await details.focus();
    await page.keyboard.press("Enter");
    assert.equal(await details.getAttribute("aria-expanded"), "true");
    assert.ok(await copyCard.isVisible());
    await page.getByLabel("查询姓名", { exact: true }).fill(names[1]);
    assert.equal(await details.getAttribute("aria-expanded"), "false", "换人后收起上个人的资料");
    await page.getByLabel("查询姓名", { exact: true }).fill(names[0]);
    await page.getByRole("button", { name: "选择人员", exact: true }).click();
    await page.getByRole("combobox", { name: "筛选班组", exact: true }).selectOption("乙组");
    await page.getByRole("button", { name: "加选筛选结果", exact: true }).click();
    assert.ok(await page.getByRole("button", { name: "打印工资条 2 张", exact: true }).isVisible());
    await page.getByRole("combobox", { name: "筛选班组", exact: true }).selectOption("甲组");
    await page.getByLabel("查找人员", { exact: true }).fill("不存在");
    assert.ok(await page.getByRole("button", { name: "加选筛选结果", exact: true }).isDisabled());
    assert.ok(await page.getByText("没有匹配的人员，可更换姓名或筛选条件。").isVisible());
    assert.ok(await page.getByRole("button", { name: "打印工资条 2 张", exact: true }).isVisible());
    await page.getByLabel("查找人员", { exact: true }).fill(names[1].slice(-1));
    await page.getByRole("button", { name: "加选筛选结果", exact: true }).click();
    const picked = await print("打印工资条 3 张");
    for (const name of names.slice(0, 3)) assert.ok(picked.includes(`姓名:${name}`));
    assert.ok(!picked.includes(`姓名:${names[3]}`));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width} 工资条筛选器横向溢出`);
    await page.getByRole("button", { name: "清空全部已选", exact: true }).click();
    assert.ok(await page.getByRole("button", { name: "打印工资条 0 张", exact: true }).isVisible());
    await page.getByRole("button", { name: "选择人员", exact: true }).click();
  }
  await prepareRefresh();
  await page.getByRole("button", { name: "选择人员", exact: true }).click();
  await page.getByRole("checkbox", { name: names[1], exact: true }).check();
  await print("打印工资条 1 张");
  await pdf("proxy-incoming-slip", [names[1], `代${names[0]}收`, "200.00"]);
  await put({ ...sample, people: people.filter((p) => p.id !== people[1].id) });
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  await page.getByRole("button", { name: "打印工资条 0 张", exact: true }).waitFor();
  await put(sample);
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  assert.equal(await page.getByRole("checkbox", { name: names[1], exact: true }).isChecked(), false, "同编号重新导入须重新勾选");
  await page.getByRole("button", { name: "选择人员", exact: true }).click();
  report.push({ scenario: "wage-archive-disclosure-and-cross-filter-additive-slip-selection", widths: [1440, 375, 390], passed: true });
  await range(2026, 11, 2026, 11);
  await page.getByRole("button", { name: "选择人员", exact: true }).click();
  await page.getByRole("checkbox", { name: names[1], exact: true }).check();
  await range(2025, 12, 2025, 12);
  const clearSlips = page.getByRole("button", { name: "清空全部已选", exact: true });
  assert.ok(await clearSlips.isEnabled(), "当前月份没有可印工资条也可清空跨月已选");
  assert.ok((await page.getByText(/找到 .* 人 · 已选/).innerText()).includes("已选 1 人 · 本次可打印 0 人"));
  await page.getByLabel("查找人员", { exact: true }).fill(names[0]);
  await page.getByRole("button", { name: "加选筛选结果", exact: true }).click();
  assert.ok((await page.getByText(/找到 .* 人 · 已选/).innerText()).includes("另有 1 人不符合当前月份或打印条件"));
  await page.getByLabel("查找人员", { exact: true }).fill("");
  await range(2026, 11, 2026, 11);
  for (const name of names.slice(0, 2)) assert.ok(await page.getByRole("checkbox", { name, exact: true }).isChecked());
  await range(2025, 12, 2025, 12);
  await page.getByRole("checkbox", { name: names[0], exact: true }).uncheck();
  assert.ok((await page.getByText(/找到 .* 人 · 已选/).innerText()).includes("已选 1 人 · 本次可打印 0 人"));
  await clearSlips.click();
  await range(2026, 11, 2026, 11);
  assert.equal(await page.getByRole("checkbox", { name: names[1], exact: true }).isChecked(), false);
  assert.ok(await page.getByRole("button", { name: "打印工资条 0 张", exact: true }).isVisible());
  await page.getByRole("button", { name: "选择人员", exact: true }).click();
  report.push({ scenario: "preserve-out-of-range-selection-and-clear-across-months", passed: true });

  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const scope of ["person", "team"]) for (const content of ["attendance", "wage"]) {
      await page.getByLabel("查询方式", { exact: true }).selectOption(scope);
      await page.getByLabel("查询内容", { exact: true }).selectOption(content);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width} ${scope} ${content} 溢出`);
      const narrowHeaders = await page.locator(".query-results-table th").evaluateAll((cells) => cells.filter((cell) => cell.clientHeight > 50).map((cell) => cell.textContent));
      assert.deepEqual(narrowHeaders, [], `${width} ${scope} ${content} 表头不应逐字挤成竖排`);
    }
    await page.screenshot({ path: `${out}/query-${width}.png`, fullPage: true });
  }
  console.log("PASS 四种查询、日期范围、工资条互斥、1440/375/390布局");
  await load(sample, "/attendance");
  await page.getByRole("button", { name: /^11月/ }).first().click();
  await page.getByRole("button", { name: "按班组打印考勤", exact: true }).waitFor();
  text = await print("按班组打印考勤"); attendanceOnly(text);
  assert.ok(text.includes("30.5") && text.includes("3.25") && text.includes("未分班组"));
  await pdf("month-teams", ["甲组", "乙组", "未分班组", "30.5", "3.25"], ["应发", "工资", "身份证"]);
  await page.getByLabel("打印班组", { exact: true }).selectOption("甲组");
  text = await print("按班组打印考勤");
  assert.ok(text.includes(names[0]) && text.includes(names[1]) && !text.includes(names[2]));
  text = await print("打印月表"); assert.ok(text.includes("应发"));
  text = await print("按班组打印考勤"); attendanceOnly(text);
  const firstRow = page.locator(".no-print tbody tr").filter({ hasText: names[0] }).first();
  await firstRow.locator('input[type="number"]').first().fill("21.5");
  text = await print("按班组打印考勤"); assert.ok(text.includes("31.5") && text.includes("含未保存"));
  await page.getByLabel("考勤月份", { exact: true }).selectOption("10");
  await page.getByRole("heading", { name: "2026年10月考勤", exact: true }).waitFor();
  assert.equal(await page.getByRole("button", { name: "按班组打印考勤", exact: true }).isDisabled(), true);
  text = clean((await page.locator(".print-only").allTextContents()).join(""));
  assert.ok(!text.includes("31.5") && !text.includes("20.5"));
  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width} 月表溢出`);
    await page.screenshot({ path: `${out}/month-${width}.png`, fullPage: true });
  }
  console.log("PASS 月表班组范围、当前编辑、切空月份、1440/375/390布局");
  // 在构建后的同一模块实例上触发同步，覆盖仅靠页面刷新无法验证的发布时序。
  const refreshSample = { ...sample, attendance: sample.attendance.map((row) => row.id === "q-a0" ? { ...row, team: "" } : row) };
  await load(refreshSample, "/attendance");
  await page.getByRole("button", { name: /^11月/ }).first().click();
  await print("按班组打印考勤");
  await prepareRefresh();
  await put({ ...refreshSample, people: people.map((p, i) => i ? p : { ...p, team: "刷新组", dailyWage: 110 }) });
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  await page.getByLabel("打印班组", { exact: true }).selectOption("刷新组");
  text = await print("按班组打印考勤");
  assert.ok(text.includes(names[0]) && text.includes("刷新组") && !text.includes(names[2]));
  text = await print("打印月表"); assert.ok(text.includes("2,300.00"), "同册工资变更须重新发布月表");
  const localDays = page.locator(".no-print tbody tr").filter({ hasText: names[0] }).first().locator('input[type="number"]').first();
  await localDays.fill("21.5");
  const refreshedPeople = people.map((p, i) => i ? p : { ...p, team: "刷新组", dailyWage: 110 });
  const extraPerson = { ...people[0], id: "q-new", name: "无关新增人员", team: "旁组" };
  await put({ ...refreshSample, people: [...refreshedPeople, extraPerson] });
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  assert.equal(await localDays.inputValue(), "21.5", "同册增加无关人员不能丢失月表编辑");
  await put({ ...refreshSample, people: refreshedPeople });
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  assert.equal(await localDays.inputValue(), "21.5", "同册减少人员也不能丢失月表编辑");
  await put({ ...refreshSample, people: refreshedPeople, year: 2027, years: [2026, 2027] });
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  await page.getByRole("heading", { name: "2026年11月考勤", exact: true }).waitFor();
  assert.equal(await localDays.inputValue(), "21.5", "同册其他人切年后不能丢掉月表草稿");
  const saved = page.waitForResponse((response) => response.url().endsWith("/api/ledger") && response.request().method() === "PUT" && response.status() === 200);
  await page.getByRole("button", { name: "保存本月", exact: true }).click();
  await saved;
  const savedMonth = await (await ctx.request.get("/api/ledger")).json();
  assert.equal(savedMonth.attendance.find((row) => row.year === 2026 && row.id === "q-a0").days, 21.5);
  assert.ok(!savedMonth.attendance.some((row) => row.year === 2027), "旧月草稿不能写入其他年度");
  const changedRows = refreshSample.attendance.map((row) => row.id === "q-a0" ? { ...row, days: 20.5 } : row);
  await put({ ...refreshSample, people: [...refreshedPeople, extraPerson], attendance: changedRows });
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  assert.equal(await localDays.inputValue(), "20.5", "未编辑月表应接纳服务器的新数据");
  let release;
  const blocked = new Promise((resolve) => { release = resolve; });
  let requestStarted;
  const started = new Promise((resolve) => { requestStarted = resolve; });
  const failPull = async (route) => { requestStarted(); await blocked; await route.abort("failed"); };
  await page.route("**/api/ledger", failPull);
  await page.evaluate(() => { window.__pullPromise = window.__pullLedger({ discardLocal: true }); });
  await started;
  assert.equal(await page.getByRole("button", { name: "按班组打印考勤", exact: true }).isDisabled(), true);
  await page.locator(".no-print tbody tr").filter({ hasText: names[0] }).first().locator('input[type="number"]').first().fill("22.5");
  release();
  await page.evaluate(() => window.__pullPromise);
  await page.unroute("**/api/ledger", failPull);
  text = await print("按班组打印考勤");
  assert.ok(text.includes("22.5") && text.includes("含未保存"), "失败恢复不能丢修改或永久禁用打印");
  report.push({ scenario: "same-book-refresh-and-failed-pull", passed: true });
  const duplicated = { ...sample, attendance: [...attendance, { ...attendance[0], id: "same-person-extra", days: 4 }] };
  await load(duplicated, "/attendance");
  await page.getByRole("button", { name: /^11月/ }).first().click();
  const repeated = page.getByRole("checkbox", { name: `选择 ${names[0]}`, exact: true });
  assert.equal(await repeated.count(), 2);
  await repeated.first().check();
  assert.equal(await repeated.last().isChecked(), false);
  const secondDay = page.locator(".no-print tbody tr").filter({ hasText: names[1] }).getByRole("spinbutton").first();
  await secondDay.fill("-1");
  await page.getByRole("button", { name: /^删除所选/ }).click();
  assert.equal(await repeated.count(), 2, "非法草稿不能随删除落盘");
  await page.getByRole("button", { name: `移出 ${names[0]}`, exact: true }).first().click();
  assert.equal(await repeated.count(), 2);
  await secondDay.fill("11");
  const written = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().endsWith("/api/ledger") && r.status() === 200);
  await page.getByRole("button", { name: /^删除所选/ }).click();
  await written;
  const latest = await (await ctx.request.get("/api/ledger")).json();
  assert.deepEqual(latest.attendance.map((r) => r.id).sort(), duplicated.attendance.filter((r) => r.id !== attendance[0].id).map((r) => r.id).sort());
  assert.equal(latest.attendance.find((r) => r.id === attendance[1].id).days, 11);
  await prepareRefresh();
  await secondDay.fill("12");
  await put({ ...latest, attendance: latest.attendance.map((row) => row.id === attendance[1].id ? { ...row, days: 15 } : row) });
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  assert.equal(await secondDay.inputValue(), "12", "服务器异动时保留本地草稿");
  assert.ok(await page.getByRole("button", { name: "保存本月", exact: true }).isDisabled());
  await page.getByRole("button", { name: "载入最新月表" }).click();
  assert.equal(await secondDay.inputValue(), "15");
  report.push({ scenario: "distinct-month-rows-negative-remove-and-concurrent-edit", passed: true });
  const printGroup = page.getByRole("combobox", { name: "打印班组", exact: true });
  await printGroup.selectOption("乙组");
  await page.getByRole("button", { name: `移出 ${names[2]}`, exact: true }).click();
  await page.waitForFunction(() => document.querySelector('select[aria-label="打印班组"]')?.selectedIndex === 0);
  text = await print("按班组打印考勤");
  assert.ok(text.includes(names[1]) && !text.includes(names[2]), "所选班组最后一行移除后，打印范围与全部班组下拉同步");
  report.push({ scenario: "last-member-of-month-print-group-removed", passed: true });
  const picker = page.getByRole("combobox", { name: "选择加入月表的人员" });
  await picker.selectOption(names[2]);
  const current = await (await ctx.request.get("/api/ledger")).json();
  await put({ ...current, people: current.people.filter((p) => p.name !== names[2]) });
  await page.evaluate(() => window.__pullLedger({ discardLocal: true }));
  assert.equal(await picker.inputValue(), "");
  assert.ok(await page.getByRole("button", { name: "加入", exact: true }).isDisabled(), "不能从旧选项加入已删除人员");
  report.push({ scenario: "removed-person-cleared-from-month-add-picker", passed: true });
  const longName = "长姓名测试工友甲";
  await load({ ...sample, people: [{ ...people[0], name: longName, team: "超长名称班组核对测试", dailyWage: 456789 }], attendance: [{ ...attendance[0], name: longName, remark: "现场核对备注及工时调整说明。".repeat(12) }], payments: [] });
  await range();
  await page.getByLabel("查询方式", { exact: true }).selectOption("team");
  await page.getByLabel("查询内容", { exact: true }).selectOption("wage");
  await print();
  assert.equal(await page.locator(".query-result-sheet .query-wage-amount td").first().textContent(), longName);
  // 名字正常折成两行，PDF按纵坐标抽取时会被相邻金额行隔开；分别核对两段及完整DOM姓名。
  await pdf("team-wage-long", ["长姓名测试工", "友甲", "9,364,219.50", "现场核对备注"], ["ID-SYNTHETIC", "BANK-SYNTHETIC"]);
  await page.getByLabel("查询方式", { exact: true }).selectOption("person");
  await page.getByLabel("查询姓名", { exact: true }).fill(longName);
  await print();
  await pdf("person-wage-long", [longName, "9,364,219.50", "现场核对备注"], ["ID-SYNTHETIC", "BANK-SYNTHETIC"]);
  await page.getByRole("button", { name: "选择人员", exact: true }).click();
  await page.getByRole("checkbox", { name: longName, exact: true }).check();
  await print("打印工资条 1 张");
  assert.ok((await page.locator(".payslip").textContent()).includes(`姓名：${longName}`));
  // 工资条抬头分栏后末字正常续行：完整DOM与PDF各段、渲染页一起核对。
  await pdf("payslip-wage-long", ["长姓名测试工友", "甲", "9,364,219.50", "日工资", "现场核对备注"], ["ID-SYNTHETIC", "BANK-SYNTHETIC", "工资计算"]);
  const manyPeople = Array.from({ length: 60 }, (_, i) => ({ ...people[0], id: `many-p${i}`, name: `测试工友${String(i + 1).padStart(2, "0")}`, team: "长表班组" }));
  const manyRows = manyPeople.map((p, i) => ({ ...attendance[0], id: `many-a${i}`, name: p.name, team: p.team, days: 1, otHours: 0.5 }));
  await load({ ...sample, people: manyPeople, attendance: manyRows, payments: [] }, "/attendance");
  await page.getByRole("button", { name: /^11月/ }).first().click();
  await print("按班组打印考勤");
  const pages = await pdf("month-team-multipage", ["测试工友01", "测试工友60", "60", "30"], ["应发", "工资"]);
  assert.ok(pages.length > 1);
  assert.ok(pages.every((p) => clean(p.lines.map((l) => l.text).join("")).includes("长表班组")), "跨页重复班组抬头");
  assert.equal((clean(pages.flatMap((p) => p.lines.map((l) => l.text)).join("")).match(/班组合计/g) || []).length, 1);
  await page.goto("/query", { waitUntil: "networkidle" });
  await range();
  await page.getByLabel("查询方式", { exact: true }).selectOption("team");
  await page.getByLabel("查询内容", { exact: true }).selectOption("wage");
  await print();
  const queryPages = await pdf("team-month-wage-multipage", ["长表班组", "测试工友01", "测试工友60", "本月小计", "区间合计", "6,600.00"], ["身份证", "银行卡"]);
  assert.ok(queryPages.length > 1);
  const queryText = clean(queryPages.flatMap((p) => p.lines.map((line) => line.text)).join(""));
  assert.equal((queryText.match(/本月小计/g) || []).length, 1);
  assert.equal((queryText.match(/区间合计/g) || []).length, 1);
  assert.ok(queryPages.every((p) => clean(p.lines.map((line) => line.text).join("")).includes("长表班组")), "班组查询续页也须有抬头");
  const monthPages = queryPages.filter((p) => !clean(p.lines.map((line) => line.text).join("")).includes("按当前人员档案班组"));
  for (const person of manyPeople) {
    // 姓名换行后直接拼整页会把“测试工友”+工天1+加班0.5误认成“测试工友10”。
    // 按独立标准行定位人员，再在同页该人的标题与下一人标准之间核对金额。
    const personPages = monthPages.filter((p) => p.lines.some((line) => clean(line.text).startsWith(`${person.name}·日工资`)));
    assert.equal(personPages.length, 1, `${person.name} 的工资标准应只出现一次`);
    const lines = personPages[0].lines;
    const standard = lines.find((line) => clean(line.text).startsWith(`${person.name}·日工资`));
    const title = lines.find((line) => line.y < standard.y && clean(line.text).endsWith(`工资汇总·${person.name}`));
    assert.ok(title, `${person.name} 的标准与标题必须同页`);
    const next = Math.max(0, ...lines.filter((line) => line.y < standard.y && clean(line.text).includes("·日工资")).map((line) => line.y));
    assert.ok(lines.some((line) => line.y < title.y && line.y > next && clean(line.text).includes("100.0010.000.000.00110.00")), `${person.name} 的金额必须在同页对应标准之后`);
  }
  await page.goto("about:blank");
  const created = await ctx.request.post("/api/auth", { data: { op: "createBook", name: "合成空册验证" } });
  assert.equal(created.status(), 200);
  const bookB = (await created.json()).bookId;
  assert.equal((await ctx.request.post("/api/auth", { data: { op: "useBook", id: "default" } })).status(), 200);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/attendance", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^11月/ }).first().click();
  await print("按班组打印考勤");
  let releaseBook;
  const bookGate = new Promise((resolve) => { releaseBook = resolve; });
  let reachedBook;
  const bookReached = new Promise((resolve) => { reachedBook = resolve; });
  const holdBook = async (route) => { reachedBook(); await bookGate; await route.continue(); };
  await page.route("**/api/ledger", holdBook);
  await page.getByLabel("当前台账", { exact: true }).first().selectOption(bookB);
  await bookReached;
  assert.equal(await page.getByRole("button", { name: "按班组打印考勤", exact: true }).isDisabled(), true);
  releaseBook();
  await page.waitForFunction((id) => document.querySelector('select[aria-label="当前台账"]')?.value === id, bookB);
  await page.unroute("**/api/ledger", holdBook);
  await page.waitForFunction(() => ![...document.querySelectorAll('select[aria-label="打印班组"] option')].some((o) => o.textContent.includes("长表班组")));
  assert.equal(await page.getByRole("button", { name: "按班组打印考勤", exact: true }).isDisabled(), true);
  assert.ok(!(await page.locator(".print-only").allTextContents()).join("").includes("测试工友"), "切空册不得沿用前册打印数据");
  report.push({ scenario: "book-switch-pending-and-empty", passed: true });
  await page.goto("about:blank");
  assert.equal((await ctx.request.post("/api/auth", { data: { op: "useBook", id: "default" } })).status(), 200);
  const username = `query-read-${Date.now()}`;
  assert.equal((await ctx.request.post("/api/auth", { data: { op: "createUser", username, password: "12345678", perms: "people.view attendance.view query.view query.print" } })).status(), 200);
  const readonly = await browser.newContext({ baseURL: `http://127.0.0.1:${process.env.PORT || 4700}`, viewport: { width: 375, height: 900 } });
  assert.equal((await readonly.request.post("/api/auth", { data: { op: "login", username, password: "12345678" } })).status(), 200);
  const readPage = await readonly.newPage();
  let writes = 0;
  let uploads = 0;
  let dialogs = 0;
  readPage.on("pageerror", (e) => errors.push(e.message));
  readPage.on("dialog", async (dialog) => { dialogs++; await dialog.accept(); });
  readPage.on("request", (request) => { if (request.method() === "PUT" && request.url().includes("/api/ledger")) writes++; });
  readPage.on("request", (request) => { if (request.method() === "POST" && request.url().includes("/api/images")) uploads++; });
  await readPage.addInitScript(() => { window.__printed = false; window.print = () => { window.__printed = true; }; });
  await readPage.goto("/query", { waitUntil: "networkidle" });
  await readPage.getByLabel("查询姓名", { exact: true }).fill(manyPeople[0].name);
  await readPage.getByRole("button", { name: "打印查询结果", exact: true }).click();
  await readPage.waitForFunction(() => window.__printed);
  await readPage.getByLabel("查询内容", { exact: true }).selectOption("wage");
  await readPage.getByRole("button", { name: "人员资料与证件影像" }).click();
  assert.equal(await readPage.locator('input[type="file"]').count(), 0, "只读查询不能上传影像");
  const dropAreas = readPage.locator("main div.rounded-lg.border-dashed");
  assert.equal(await dropAreas.count(), 2, "银行/IC拖放区域必须实际被覆盖");
  const transfer = await readPage.evaluateHandle(() => {
    const data = new DataTransfer();
    const bytes = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jFZkAAAAASUVORK5CYII="), (char) => char.charCodeAt(0));
    data.items.add(new File([bytes], "synthetic.png", { type: "image/png" }));
    return data;
  });
  for (let index = 0; index < 2; index++) await dropAreas.nth(index).dispatchEvent("drop", { dataTransfer: transfer });
  await readPage.waitForTimeout(300);
  assert.equal(dialogs, 0, "只读拖放不应询问上传");
  assert.equal(uploads, 0, "只读拖放不应发起影像上传");
  assert.equal(writes, 0, "查询与打印不能写台账");
  await readPage.goto("/attendance", { waitUntil: "networkidle" });
  await readPage.getByRole("button", { name: /^11月/ }).first().click();
  const readDays = readPage.locator(".no-print tbody input[type=number]").first();
  assert.ok(await readDays.isVisible());
  assert.equal(await readDays.isEditable(), false);
  assert.equal(await readPage.getByRole("button", { name: "加入全部在册" }).count(), 0);
  await readPage.getByRole("button", { name: "按班组打印考勤", exact: true }).click();
  await readPage.waitForFunction(() => window.__printed);
  assert.equal(writes, 0);
  await readonly.close();
  report.push({ scenario: "readonly-query-print-no-write", passed: true });
  // 用户核对场景：不同月份必须能分别看数，不能只给一行区间总数。
  const monthlySample = { ...sample, attendance: [...attendance, { ...attendance[0], id: "q-january", year: 2026, month: 1, days: 7, otHours: 3, remark: "一月核对记录" }] };
  await load(monthlySample);
  await range(2025, 12, 2026, 1);
  await page.getByLabel("查询方式", { exact: true }).selectOption("team");
  await page.getByLabel("查询班组", { exact: true }).selectOption("乙组");
  const december = page.getByRole("region", { name: "2025年12月班组汇总", exact: true });
  const january = page.getByRole("region", { name: "2026年1月班组汇总", exact: true });
  assert.equal(await december.locator("tfoot td").nth(1).textContent(), "2");
  assert.equal(await january.locator("tfoot td").nth(1).textContent(), "7");
  assert.equal(await january.locator("tfoot td").nth(2).textContent(), "3");
  assert.equal(await page.getByRole("region", { name: "班组查询汇总", exact: true }).locator("tbody tr").last().locator("td").nth(1).textContent(), "9");
  text = await print(); attendanceOnly(text);
  assert.equal(await page.locator(".print-only [data-query-month]").count(), 2);
  await pdf("team-months-attendance", ["2025年12月", "2026年1月", "本月小计", "区间合计", "一月核对记录"], ["应发", "工资", "身份证"]);
  await page.getByLabel("查询内容", { exact: true }).selectOption("wage");
  assert.equal(await december.locator("tfoot td").nth(7).textContent(), "200.00");
  assert.equal(await january.locator("tfoot td").nth(7).textContent(), "760.00");
  assert.equal(await january.locator("tfoot td").nth(3).textContent(), "700.00", "出勤工资独立列示");
  assert.equal(await january.locator("tfoot td").nth(4).textContent(), "60.00", "加班工资紧跟出勤工资");
  assert.deepEqual((await january.locator("thead tr").last().locator("th").allTextContents()).slice(3, 7), ["出勤工资", "加班工资", "其他补助", "罚款/扣款"], "班组逐月表按工资、加班、补助、扣款排列");
  await print();
  await pdf("team-months-wage", ["2025年12月", "2026年1月", "出勤工资", "加班工资", "700.00", "60.00", "200.00", "760.00", "960.00", "本月小计", "区间合计"], ["身份证", "银行卡"]);
  await range(2025, 12, 2026, 2);
  const february = page.getByRole("region", { name: "2026年2月班组汇总", exact: true });
  assert.equal(await february.count(), 0, "没有考勤的月份不补零或生成名单");
  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `逐月 ${width}px 页面溢出`);
    assert.ok(await december.isVisible());
    await january.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }));
    const monthBox = await january.boundingBox();
    const visibleBottom = await page.evaluate(() => Math.min(innerHeight, ...[...document.querySelectorAll("nav")].filter((nav) => {
      const rect = nav.getBoundingClientRect();
      return getComputedStyle(nav).position === "fixed" && rect.width > 0 && rect.height > 0 && rect.bottom >= innerHeight - 1;
    }).map((nav) => nav.getBoundingClientRect().top)));
    assert.ok(monthBox && monthBox.y >= 0 && monthBox.y + monthBox.height <= visibleBottom + 1, `逐月 ${width}px 月表可滚动到导航上方`);
    await page.screenshot({ path: `${out}/query-months-${width}.png` });
    const summaryRegion = page.getByRole("region", { name: "班组查询汇总", exact: true });
    await summaryRegion.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}/query-months-summary-${width}.png` });
  }
  report.push({ scenario: "per-month-values-subtotals-range-and-empty-month", passed: true });
  const specialPeople = people.map((p, i) => ({ ...p, team: ["__all__", "普通组", "__bucket__:__all__", ""][i] }));
  const specialRows = [
    { ...attendance[0], id: "fraction-a", team: "__all__", days: 0.1, otHours: 0.1 },
    { ...attendance[0], id: "fraction-b", team: "__all__", days: 0.2, otHours: 0.2 },
    { ...attendance[1], team: "普通组", days: 1, otHours: 2 },
    { ...attendance[2], team: "__bucket__:__all__", days: 1, otHours: 1 },
  ];
  const specialPays = [
    { ...payments[0], id: "special-paid-a", source: "__all__", amount: 100 },
    { ...payments[0], id: "special-paid-b", owner: names[1], receiver: names[1], source: "其他发放方", amount: 40 },
  ];
  await load({ ...sample, people: specialPeople, attendance: specialRows, payments: specialPays });
  await range();
  await page.getByLabel("查询方式", { exact: true }).selectOption("team");
  await page.getByLabel("查询班组", { exact: true }).selectOption({ label: "__all__" });
  const specialMonth = page.getByRole("region", { name: "2026年11月班组汇总", exact: true });
  assert.equal(await specialMonth.locator("tfoot td").nth(1).textContent(), "0.3");
  assert.equal(await specialMonth.locator("tfoot td").nth(2).textContent(), "0.3");
  text = await print(); attendanceOnly(text);
  assert.ok(text.includes(names[0]) && !text.includes(names[1]) && !text.includes(names[2]));
  await pdf("reserved-team-fractions", ["__all__", names[0], "0.3", "区间合计"], [names[1], names[2], "0.300000", "__bucket__:", "工资"]);
  await page.getByLabel("查询内容", { exact: true }).selectOption("wage");
  text = await print();
  assert.ok(text.includes("100.00") && !text.includes("140.00"), "特殊班组已发不能混入其他组");
  await page.getByLabel("查询班组", { exact: true }).selectOption({ label: "__bucket__:__all__" });
  text = await print(); assert.ok(text.includes(names[2]) && !text.includes(names[0]));
  await page.goto("/attendance", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^11月/ }).first().click();
  await page.getByLabel("打印班组", { exact: true }).selectOption({ label: "__all__" });
  text = await print("按班组打印考勤");
  assert.ok(text.includes(names[0]) && !text.includes(names[1]) && text.includes("0.3"));
  await page.goto("/people", { waitUntil: "networkidle" });
  await page.getByLabel("人员班组筛选", { exact: true }).selectOption({ label: "__all__" });
  text = await print("打印人员名单");
  assert.ok(text.includes(names[0]) && !text.includes(names[1]) && !text.includes("__bucket__:"));
  await page.goto("/payments", { waitUntil: "networkidle" });
  await page.getByLabel("发放方筛选", { exact: true }).selectOption({ label: "__all__" });
  const detailButton = page.getByRole("button", { name: /^打印明细/ }).first();
  text = await print(await detailButton.innerText());
  assert.ok(text.includes("__all__") && !text.includes("__bucket__:") && !text.includes(names[1]));
  await page.getByRole("button", { name: "按应发生成待发放", exact: true }).click();
  const generated = page.waitForResponse((response) => response.url().endsWith("/api/ledger") && response.request().method() === "PUT" && response.status() === 200);
  await page.getByRole("button", { name: /^确认生成 \d+ 笔$/ }).click();
  await generated;
  const pending = (await (await ctx.request.get("/api/ledger")).json()).payments.filter((payment) => !payment.date);
  assert.ok(pending.length > 0 && pending.every((payment) => payment.source === "__all__"), "生成待发放必须保存原始发放方，不能落盘选项编码");
  report.push({ scenario: "reserved-buckets-fractional-quantities-and-original-source-save", passed: true });
  assert.deepEqual(errors, []);
  await mkdir("output/pdf", { recursive: true });
  await copyFile(`${out}/team-attendance.pdf`, "output/pdf/班组考勤核对样例.pdf");
  await copyFile(`${out}/team-months-attendance.pdf`, "output/pdf/班组逐月考勤核对样例.pdf");
  await copyFile(`${out}/reserved-team-fractions.pdf`, "output/pdf/查询复核样例-20261114.pdf");
  await writeFile(`${out}/result.json`, JSON.stringify({ pdf: report, screenWidths: [1440, 375, 390], runtimeErrors: errors.length }, null, 2));
  console.log(JSON.stringify({ pdf: report, screenWidths: [1440, 375, 390], runtimeErrors: errors.length }, null, 2));
} finally { await browser.close(); }
