/** 发放导入浏览器回归。仅允许临时 DATA_DIR，先用 mobile-print-check.mjs seed 并启动构建产物。
 * DATA_DIR=/tmp/gongdi-payment-e2e.XXXX PORT=4698 PLAYWRIGHT_CORE=/.../index.js
 * E2E_CHROME=/.../Chrome node ci/payment-import-check.mjs
 */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, sep } from "node:path";
import * as XLSX from "xlsx";
import { pdfPageTexts } from "./print-pdf.mjs";

assert.ok(process.env.DATA_DIR && [resolve(tmpdir()), "/tmp"].some((dir) => resolve(process.env.DATA_DIR).startsWith(`${dir}${sep}gongdi-payment-e2e.`)), "仅允许专用临时测试目录，禁止生产数据");
assert.ok(process.env.PLAYWRIGHT_CORE && process.env.E2E_CHROME, "请指定已有的浏览器与 playwright-core 路径");
const driver = await import(process.env.PLAYWRIGHT_CORE);
const chromium = driver.chromium || driver.default?.chromium;
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROME, headless: true });
const baseURL = `http://127.0.0.1:${process.env.PORT || 4698}`;
const ctx = await browser.newContext({ baseURL, viewport: { width: 1440, height: 1000 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
let rejectAll = false;
page.on("dialog", (d) => rejectAll && d.message().startsWith("全部替换") ? d.dismiss() : d.accept());
const report = [];
const shotDir = process.env.E2E_OUTPUT_DIR || "browser-screenshots/payment-import-simple-20261101";
await mkdir(shotDir, { recursive: true });
const p = (id, amount, date = "2026-11-01") => ({ id, amount, date, owner: "合成测试甲", receiver: "合成测试甲", source: "合成工程", remark: "" });
const originals = [p("synthetic-a", 100), p("synthetic-b", 200), p("synthetic-last-year", 300, "2025-11-01")];
const header = ["序号", "实际收款人", "发放日期", "发放金额(元)", "发放方", "收款人", "备注", "记录编号（勿修改）"];
const xlsx = (rows) => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "发放记录");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
};
const fileFor = (rows, ids = true) => xlsx([header.slice(0, ids ? 8 : 7), ...rows.map((r, i) => [i + 1, r.owner, r.date, r.amount, r.source, r.receiver, r.remark, ...(ids ? [r.id] : [])])]);
const preview = () => page.getByRole("region", { name: "发放导入确认" });
const read = async () => { const r = await ctx.request.get("/api/ledger"); assert.equal(r.status(), 200); return r.json(); };
async function upload(buffer, name = "合成发放.xlsx") {
  await page.getByLabel("导入发放", { exact: true }).setInputFiles({ name, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer });
}
async function mode(name) { await preview().getByRole("radio", { name, exact: true }).check(); }
async function save(name = "确认导入") {
  const written = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
  await preview().getByRole("button", { name, exact: true }).click();
  assert.equal((await written).status(), 200, "应实际保存至临时服务器");
}
async function loaded() {
  await page.getByRole("heading", { name: "发放记录", exact: true }).waitFor();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("gongdi-ledger-v5") || "{}").state?.payments?.some((r) => r.id === "synthetic-a"));
}
let seed;
async function writePayments(payments, year = 2026) {
  const before = await ctx.request.get("/api/ledger");
  const res = await ctx.request.put("/api/ledger", { headers: { "if-match": before.headers()["x-ledger-revision"] || "" }, data: { ...seed, year, payments } });
  assert.equal(res.status(), 200);
}
async function reset(payments = originals) {
  await page.goto("about:blank");
  await writePayments(payments);
  await page.goto("/payments");
  await loaded();
}
async function pullWhileEditing() {
  // 与查询回归一致，在构建产物中调用同一实例的拉取入口，保留已打开的编辑器。
  await page.evaluate(async () => {
    const entry = [...document.scripts].find((s) => /\/assets\/index-[^/]+\.js/.test(s.src));
    if (!entry) throw Error("找不到已构建的客户端入口");
    const mod = await import(entry.src);
    const pulls = Object.values(mod).filter((fn) => typeof fn === "function" && /\.seed/.test(fn.toString())
      && /\.then/.test(fn.toString()) && /\.catch/.test(fn.toString()));
    if (pulls.length !== 1) throw Error("无法识别台账拉取入口");
    await pulls[0]({ discardLocal: true });
  });
}
try {
  const status = await (await ctx.request.get("/api/auth")).json();
  const auth = await ctx.request.post("/api/auth", { data: { op: status.needSetup ? "setup" : "login", username: "admin", password: "12345678", name: "隔离测试管理员" } });
  assert.equal(auth.status(), 200);
  seed = await read();
  const unrelated = (s) => Object.fromEntries(["people", "attendance", "expenses", "contracts", "contractEntries", "insurancePolicies", "insuranceMembers"].map((k) => [k, s[k]]));

  // 两页待发与一笔已发：操作范围只包含当前筛选仍匹配的勾选项。
  const pending = Array.from({ length: 11 }, (_, i) => p(`pick-${i}`, i + 1, ""));
  const hidden = { ...p("pick-hidden", 300), owner: "合成测试乙", receiver: "合成测试乙" };
  const beforePick = await ctx.request.get("/api/ledger");
  assert.equal((await ctx.request.put("/api/ledger", {
    headers: { "if-match": beforePick.headers()["x-ledger-revision"] || "" },
    data: { ...seed, year: 2026, payments: [hidden, ...pending] },
  })).status(), 200);
  await page.goto("/payments");
  await page.getByLabel("选择 合成测试乙 2026-11-01").check();
  const search = page.getByPlaceholder("搜索实际收款人 / 收款人");
  await search.fill("合成测试甲");
  assert.equal(await page.getByRole("button", { name: /删除所选/ }).count(), 0, "已隐藏的勾选项必须退出批量操作");
  await search.fill("");
  assert.equal(await page.getByLabel("选择 合成测试乙 2026-11-01").isChecked(), false, "恢复筛选不应重新选中乙");
  await page.getByRole("button", { name: /^待发放/ }).click();
  await page.getByLabel("每页条数").first().selectOption("10");
  const bar = page.getByRole("region", { name: "发放选择操作" });
  await page.getByLabel("全选本页发放记录").check();
  assert.match(await bar.innerText(), /已选 10 笔/);
  await page.getByRole("button", { name: "下一页" }).first().click();
  await page.getByLabel("全选本页发放记录").check();
  assert.match(await bar.innerText(), /已选 11 笔 · ¥66.00/);
  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    await bar.getByRole("button", { name: "清空选择" }).click({ trial: true });
  }
  await bar.getByRole("button", { name: "清空选择" }).click();
  assert.equal(await bar.count(), 0);
  await page.getByLabel("全选本页发放记录").check();
  await bar.getByRole("button", { name: /选中全部筛选结果/ }).click();
  await bar.getByLabel("批量发放日期").fill("2026-11-02");
  const batchWrite = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
  await bar.getByRole("button", { name: /给所选补日期/ }).click();
  assert.equal((await batchWrite).status(), 200);
  const completed = (await read()).payments;
  assert.deepEqual(completed.find((r) => r.id === hidden.id), hidden);
  assert.equal(completed.filter((r) => r.date === "2026-11-02").length, 11);
  report.push("发放筛选排除隐藏勾选，跨页勾选、清空、全选筛选结果及补日期实际保存；三种宽度无横向溢出");
  await page.setViewportSize({ width: 1440, height: 1000 });

  const formerSource = { ...originals[2], source: "合成旧项目", date: "2026-01-05" };
  await reset([originals[0], hidden, formerSource]);
  const printOwner = page.getByLabel("打印的实际收款人");
  await printOwner.selectOption({ label: originals[0].owner });
  await search.fill(hidden.owner);
  assert.equal(await printOwner.locator("option:checked").innerText(), "全部实际收款人");
  await page.evaluate(() => { window.print = () => {}; });
  for (const button of ["打印明细（1 笔）", "打印汇总"]) {
    await page.getByRole("button", { name: button, exact: true }).click();
    const pdf = await page.pdf({ path: `${shotDir}/${button.startsWith("打印明细") ? "detail" : "summary"}.pdf`, preferCSSPageSize: true });
    const printed = pdfPageTexts(pdf).flatMap((p) => p.lines.map((line) => line.text)).join("").normalize("NFKC").replace(/\s/g, "");
    assert.ok(printed.includes(hidden.owner) && printed.includes("300.00") && !printed.includes(originals[0].owner), "只打印筛选后的乙及 300 元");
  }
  await search.fill("");
  assert.equal(await printOwner.locator("option:checked").innerText(), "全部实际收款人");
  const source = page.getByLabel("发放方筛选");
  await source.selectOption({ label: formerSource.source });
  await page.getByLabel("从月", { exact: true }).selectOption("11");
  assert.equal(await source.locator("option:checked").innerText(), "全部发放方");
  await page.getByRole("button", { name: "打印明细（2 笔）", exact: true }).waitFor();
  report.push("收款人离开筛选后回到全部，明细和汇总真 PDF 只有乙的 300 元；切月份时失效发放方也恢复为全部");

  await reset();
  const currentRow = page.locator(".no-print tbody tr").filter({ hasText: "¥100.00" }).first();
  await currentRow.getByRole("button", { name: "编辑" }).click();
  const editor = page.locator("#payment-editor");
  const remark = editor.locator("input").last();
  const saveEditor = editor.getByRole("button", { name: "保存发放信息" });
  const deleteEditor = editor.getByRole("button", { name: "删除", exact: true });
  await remark.fill("只改备注");
  await writePayments([originals[0], { ...originals[1], amount: 201 }, originals[2]]);
  await pullWhileEditing();
  assert.equal(await remark.inputValue(), "只改备注");
  assert.equal(await saveEditor.isEnabled(), true, "无关记录变化不影响本行编辑");
  const corrected = { ...originals[0], amount: 900 };
  await writePayments([corrected, originals[1]]);
  await pullWhileEditing();
  await editor.getByRole("alert").filter({ hasText: "已有改动" }).waitFor();
  assert.equal(await remark.inputValue(), "只改备注");
  assert.ok(await saveEditor.isDisabled() && await deleteEditor.isDisabled());
  assert.deepEqual((await read()).payments[0], corrected);
  await editor.getByRole("button", { name: "载入最新记录" }).click();
  assert.equal(await editor.locator('input[type="number"]').inputValue(), "900");
  await remark.fill("核对后修改");
  const savedEditor = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
  await saveEditor.click();
  assert.equal((await savedEditor).status(), 200);
  assert.deepEqual((await read()).payments[0], { ...corrected, remark: "核对后修改" });
  await remark.fill("未保存草稿");
  await writePayments([originals[1]]);
  await pullWhileEditing();
  await editor.getByRole("alert").filter({ hasText: "已移除" }).waitFor();
  assert.equal(await remark.inputValue(), "未保存草稿");
  assert.ok(await saveEditor.isDisabled() && await deleteEditor.isDisabled());
  assert.deepEqual((await read()).payments, [originals[1]]);
  await editor.getByRole("button", { name: "关闭" }).click();
  report.push("同册刷新无关发放时保留草稿；目标金额变更或已删除时阻止旧窗保存与删除，载入最新记录后保存备注仍为 900 元");

  // 编号按整本核对：同编号的另一行即使被年份和搜索隐藏，也不能连带改删。
  await reset();
  await page.getByLabel("从月", { exact: true }).selectOption("10");
  await currentRow.getByRole("checkbox").check();
  await currentRow.getByRole("button", { name: "编辑" }).click();
  await remark.fill("重复编号前的草稿");
  const broken = [
    originals[0], originals[1], { ...hidden, id: originals[0].id, date: "2025-10-01" },
    p("", 41), p("", 42), p("  ", 43), p(undefined, 44),
  ];
  await writePayments(broken, 2027);
  await pullWhileEditing();
  await editor.getByRole("alert").filter({ hasText: "记录编号重复" }).waitFor();
  assert.equal(await remark.inputValue(), "重复编号前的草稿");
  assert.ok(await saveEditor.isDisabled() && await deleteEditor.isDisabled());
  assert.equal(await editor.getByRole("button", { name: "载入最新记录" }).count(), 0);
  await editor.getByRole("button", { name: "关闭" }).click();
  assert.equal(await page.getByLabel("从年", { exact: true }).inputValue(), "2026");
  assert.equal(await page.getByLabel("从月", { exact: true }).inputValue(), "10");
  assert.equal(await page.getByLabel("到年", { exact: true }).inputValue(), "2026");
  assert.equal(await bar.count(), 0);
  await search.fill(originals[0].owner);
  const warning = page.getByRole("alert").filter({ hasText: "记录编号为空或重复" });
  assert.match(await warning.innerText(), /5 笔.*导出全部发放.*全部替换/);
  assert.equal(await page.locator(".no-print tbody input[type=checkbox]:disabled").count(), 5);
  assert.equal(await currentRow.getByRole("button", { name: "编辑" }).count(), 0);
  await currentRow.getByText("¥100.00", { exact: true }).click();
  assert.equal(await bar.count(), 0, "点异常行不能把同编号记录加入批量操作");
  await page.getByLabel("全选本页发放记录").check();
  assert.match(await bar.innerText(), /已选 1 笔 · ¥200.00/);
  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    await warning.scrollIntoViewIfNeeded();
    await bar.getByRole("button", { name: "给所选补日期" }).click({ trial: true });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => { window.print = () => {}; });
  await page.getByRole("button", { name: "打印明细（6 笔）", exact: true }).click();
  const brokenPdf = await page.pdf({ path: `${shotDir}/legacy-ids.pdf`, preferCSSPageSize: true });
  const printedRows = pdfPageTexts(brokenPdf).flatMap((p) => p.lines.map((line) => line.text)).join("").replace(/\s/g, "");
  for (const amount of [100, 200, 41, 42, 43, 44, 470]) assert.ok(printedRows.includes(`${amount}.00`), "编号异常也应计入打印明细与合计");
  const originalBroken = (await read()).payments;
  assert.deepEqual(originalBroken, JSON.parse(JSON.stringify(broken)));
  await bar.getByLabel("批量发放日期").fill("2026-11-02");
  const safeWrite = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
  await bar.getByRole("button", { name: "给所选补日期" }).click();
  assert.equal((await safeWrite).status(), 200);
  const safeResult = originalBroken.map((p, i) => i === 1 ? { ...p, date: "2026-11-02" } : p);
  assert.deepEqual((await read()).payments, safeResult);
  const backup = await ctx.request.get("/api/file/payment-export");
  assert.equal(backup.status(), 200);
  const legacyBook = XLSX.read(await backup.body(), { type: "buffer" });
  const all = XLSX.utils.sheet_to_json(legacyBook.Sheets[legacyBook.SheetNames[0]], { header: 1 });
  assert.equal(all.length, safeResult.length + 2);
  for (const row of all.slice(2)) if (row[7] !== originals[1].id) row[7] = "";
  await upload(xlsx(all)); await mode("全部替换"); await preview().getByRole("checkbox").check(); await save("确认全部替换");
  const repaired = (await read()).payments;
  assert.equal(new Set(repaired.map((p) => p.id)).size, safeResult.length);
  assert.ok(repaired.every((p) => p.id.trim()));
  assert.deepEqual(repaired.find((p) => p.id === originals[1].id), safeResult[1]);
  const details = (rows) => rows.map(({ id, ...row }) => row).sort((a, b) => a.amount - b.amount);
  assert.deepEqual(details(repaired), details(safeResult), "全部明细保留，不能按同名或同编号合并");
  await warning.waitFor({ state: "detached" });
  report.push("跨年重号及缺编号仅限制异常行，旧草稿保留、全选补日期只改有效行，PDF 保留 6 笔 470 元，完整导出并替换后 7 笔各有独立编号");

  await reset();
  const changed = fileFor([p("synthetic-a", 120, "2026-11-02")]);
  await upload(changed);
  await preview().waitFor();
  assert.equal(await preview().getByRole("radio").count(), 2);
  assert.equal(await preview().getByRole("radio", { name: "新增导入", exact: true }).isChecked(), true);
  assert.equal(await preview().getByRole("combobox").count(), 0);
  assert.match(await preview().innerText(), /有 1 条同编号记录已被修改/);
  await save();
  assert.deepEqual((await read()).payments, originals);
  await upload(fileFor([p("synthetic-new", 80)])); await save();
  assert.deepEqual((await read()).payments, [...originals, p("synthetic-new", 80)]);
  report.push("仅有新增导入/全部替换，无逐人匹配；新增跳过同编号修正且可追加新记录");

  await reset();
  await upload(fileFor([p("legacy-a", 120), p("legacy-b", 240)], false));
  await mode("全部替换"); await preview().getByRole("checkbox").check(); await save("确认全部替换");
  const legacy = (await read()).payments;
  assert.deepEqual(legacy.map((r) => r.amount), [120, 240]);
  assert.ok(legacy.every((r) => r.id) && legacy[0].id !== legacy[1].id);
  report.push("旧文件无编号可直接全部替换，无需逐人选择");
  await reset();

  await upload(fileFor([p("synthetic-a", 222)])); await mode("全部替换");
  assert.equal(await preview().getByRole("button", { name: "确认全部替换" }).isDisabled(), true);
  await preview().getByRole("checkbox").check();
  rejectAll = true;
  await preview().getByRole("button", { name: "确认全部替换" }).click();
  assert.equal((await read()).payments.length, 3);
  rejectAll = false;
  await save("确认全部替换");
  assert.deepEqual((await read()).payments, [p("synthetic-a", 222)]);
  assert.deepEqual(unrelated(await read()), unrelated(seed));
  report.push("全部替换需勾选及最终确认；取消不变，确认仅替换发放，其他模块不变");

  await reset();
  const exported = await ctx.request.get("/api/file/payment-export");
  assert.equal(exported.status(), 200);
  const wb = XLSX.read(await exported.body(), { type: "buffer" });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
  assert.ok(rows[1].includes("记录编号（勿修改）"));
  rows[2][3] = 330;
  rows.push([4, "合成新增", "2026-11-03", 80, "合成工程", "合成新增", "追加", ""]);
  await upload(xlsx(rows)); await mode("全部替换"); await preview().getByRole("checkbox").check(); await save("确认全部替换");
  const appended = (await read()).payments;
  assert.equal(appended.length, 4);
  for (const original of originals) assert.deepEqual(appended.find((r) => r.id === original.id), original.id === "synthetic-last-year" ? { ...original, amount: 330 } : original);
  assert.equal(appended.reduce((n, r) => n + r.amount, 0), 710);
  report.push("真实接口导出全部→追加空编号新行→全部替换，改正金额并保留原3笔编号，总额710");

  await upload(fileFor([p("copied-id", 100), p("copied-id", 200)])); await mode("全部替换");
  assert.match(await preview().innerText(), /编号为空或重复/);
  assert.equal(await preview().getByRole("button", { name: "确认全部替换" }).isDisabled(), true);
  await preview().getByRole("button", { name: "取消", exact: true }).click();
  await upload(fileFor([p("bad-number", "错误金额")]));
  await page.getByText(/发放金额为空或不是有效数字/).waitFor();
  assert.equal(await preview().count(), 0);
  assert.equal((await read()).payments.length, 4);
  report.push("复制编号与错误金额均阻止写入");

  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    await reset();
    await upload(fileFor([{ ...p("synthetic-a", 125), remark: "合成超长备注".repeat(20), source: "合成长工程名".repeat(10) }]), "合成长文件名".repeat(30) + ".xlsx");
    await mode("全部替换");
    await preview().getByRole("checkbox").check();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    assert.equal(overflow, false, `${width}px 页面不能横向溢出`);
    await preview().scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${shotDir}/${width}.png`, fullPage: true });
    await save("确认全部替换");
    assert.equal((await read()).payments[0].amount, 125);
    report.push(`${width}px 长文件名布局无横向溢出，确认按钮可操作且实际保存`);
  }

  // 把 authStatus 的响应悬停，重现 cookie 已切换但 payments 仍是旧数组的窗口。
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("about:blank");
  const created = await ctx.request.post("/api/auth", { data: { op: "createBook", name: "隔离切册验证" } });
  assert.equal(created.status(), 200);
  const bookStatus = await (await ctx.request.get("/api/auth")).json();
  const bookB = bookStatus.bookId;
  assert.notEqual(bookB, "default");
  assert.equal((await ctx.request.post("/api/auth", { data: { op: "useBook", id: "default" } })).status(), 200);
  await reset(); await upload(changed); await mode("全部替换"); await preview().getByRole("checkbox").check();
  let releaseAuth;
  const gate = new Promise((resolve) => { releaseAuth = resolve; });
  let reachedAuth;
  const reached = new Promise((resolve) => { reachedAuth = resolve; });
  let puts = 0;
  page.on("request", (r) => { if (r.url().endsWith("/api/ledger") && r.method() === "PUT") puts++; });
  await page.route("**/api/auth", async (route) => {
    if (route.request().method() === "GET") { reachedAuth(); await gate; }
    await route.continue();
  });
  await page.getByRole("combobox", { name: "当前台账", exact: true }).first().selectOption(bookB);
  await reached;
  await preview().getByRole("alert").filter({ hasText: "已改变" }).waitFor();
  assert.equal(await preview().getByRole("button", { name: "确认全部替换", exact: true }).isDisabled(), true);
  assert.equal(puts, 0);
  releaseAuth();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("gongdi-ledger-v5") || "{}").state?.payments?.length === 0);
  assert.equal(puts, 0);
  await page.unroute("**/api/auth");
  assert.equal((await read()).empty, true);
  report.push("真实切册在途预览即时失效，禁止确认，全程0 PUT，目标空册保持空");

  // 两本账都有同一个记录编号，旧勾选也不能带进另一册。
  await page.goto("about:blank");
  const other = { ...originals[0], owner: "同编号乙册", date: "2027-11-01" };
  await writePayments([other], 2027);
  await page.goto("/payments");
  await page.getByRole("checkbox", { name: /选择 同编号乙册/ }).check();
  await bar.waitFor();
  await page.getByLabel("从月", { exact: true }).selectOption("10");
  await page.getByRole("combobox", { name: "当前台账", exact: true }).first().selectOption("default");
  await page.getByRole("checkbox", { name: /选择 合成测试甲/ }).first().waitFor();
  assert.equal(await bar.count(), 0, "另一册的同编号发放必须重新勾选");
  assert.equal((await read()).payments.find((r) => r.id === other.id).owner, originals[0].owner);
  assert.equal(await page.getByLabel("从月", { exact: true }).inputValue(), "1");
  await page.getByRole("combobox", { name: "当前台账", exact: true }).first().selectOption(bookB);
  await page.getByRole("checkbox", { name: /选择 同编号乙册/ }).waitFor();
  for (const label of ["从年", "到年"]) assert.equal(await page.getByLabel(label, { exact: true }).inputValue(), "2027");
  await page.getByRole("combobox", { name: "当前台账", exact: true }).first().selectOption("default");
  await page.getByRole("checkbox", { name: /选择 合成测试甲/ }).first().waitFor();
  report.push("同册刷新保留手动区间，切换有相同发放编号的台账，清空勾选及手动范围，按目标册 2027 年展示");

  const username = `pay-view-${Date.now()}`;
  assert.equal((await ctx.request.post("/api/auth", { data: { op: "createUser", username, password: "12345678", perms: "people.view payments.view" } })).status(), 200);
  const reader = await browser.newContext({ baseURL, viewport: { width: 375, height: 844 } });
  assert.equal((await reader.request.post("/api/auth", { data: { op: "login", username, password: "12345678" } })).status(), 200);
  const readerPage = await reader.newPage();
  await readerPage.goto("/payments");
  await readerPage.getByRole("checkbox", { name: /选择 合成测试甲/ }).first().check();
  const readerBar = readerPage.getByRole("region", { name: "发放选择操作" });
  await readerBar.waitFor();
  assert.equal(await readerBar.getByRole("button", { name: /给所选补日期|删除所选/ }).count(), 0);
  await reader.close();
  report.push("只读账号可核对已选金额，批量修改及删除入口隐藏");
  assert.deepEqual(errors, [], "浏览器不能有运行时错误");
  console.log(JSON.stringify({ passed: report.length, checks: report, screenshots: shotDir }, null, 2));
} finally { await browser.close(); }
