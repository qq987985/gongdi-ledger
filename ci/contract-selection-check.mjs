// 先用 mobile-print-check.mjs seed 初始化专用临时 DATA_DIR 并启动构建产物。
// DATA_DIR=/tmp/gongdi-contracts.XXXX PORT=4862 PLAYWRIGHT_CORE=... E2E_CHROME=... node ci/contract-selection-check.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pdfPageTexts } from "./print-pdf.mjs";

assert.ok(process.env.DATA_DIR && resolve(process.env.DATA_DIR).startsWith("/tmp/gongdi-contracts."), "仅使用合同专用临时台账");
const driver = await import(process.env.PLAYWRIGHT_CORE || "playwright-core");
const chromium = driver.chromium ?? driver.default?.chromium;
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROME, headless: true });
const baseURL = `http://127.0.0.1:${process.env.PORT || 4862}`;
const ctx = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
async function auth(op, args, context = ctx) {
  const res = await context.request.post("/api/auth", { data: { op, ...args } });
  assert.equal(res.status(), 200, await res.text());
}
async function put(data) {
  const current = await ctx.request.get("/api/ledger");
  const res = await ctx.request.put("/api/ledger", { data, headers: { "if-match": current.headers()["x-ledger-revision"] || "" } });
  assert.equal(res.status(), 200, await res.text());
}
async function ledger() { return (await ctx.request.get("/api/ledger")).json(); }
async function account() { return (await ctx.request.get("/api/auth")).json(); }

try {
  await auth((await account()).needSetup ? "setup" : "login", { username: "admin", password: "12345678", name: "合同合成验证" });
  await auth("useBook", { id: "default" });
  const seed = await ledger();
  assert.ok(seed.contracts?.length && seed.contractEntries?.length, "先初始化合成合同与明细");
  const contracts = Array.from({ length: 12 }, (_, i) => ({
    ...seed.contracts[0], id: `ct-${i + 1}`, code: `CT-${String(i + 1).padStart(2, "0")}`, name: `合成工程${i + 1}号`, year: 2026,
  }));
  const entries = contracts.map((c, i) => ({ ...seed.contractEntries[0], id: `ce-${i + 1}`, contractId: c.id }));
  const [a, b] = contracts;
  const z = contracts.at(-1);
  await put({ ...seed, year: 2026, contracts, contractEntries: entries });
  await auth("createBook", { name: `合同同号验证${Date.now()}` });
  const second = (await account()).bookId;
  const other = { ...a, name: "另一册的同号合同" };
  await put({ ...seed, year: 2026, contracts: [other], contractEntries: [] });
  await auth("useBook", { id: "default" });

  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem("ledger-pagesize:contracts", "10");
    window.printCount = 0;
    window.print = () => { window.printCount++; };
  });
  const dialogs = [];
  let accept = false;
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message());
    return accept && !dialog.message().includes("服务器上的台账已被其他设备修改") ? dialog.accept() : dialog.dismiss();
  });
  const check = (row) => page.getByRole("checkbox", { name: `选择 ${row.name}`, exact: true });
  const bar = page.getByRole("region", { name: "合同选择操作" });
  const box = page.locator("#contract-editor");
  const search = page.getByPlaceholder("项目号 / 项目名称 / 总包 / 分包 / 经理");
  async function delayDocResponse(pattern, start, beforeReply) {
    const hold = Promise.withResolvers();
    const received = Promise.withResolvers();
    const timer = setTimeout(() => received.reject(new Error("没有收到预期的影像响应")), 10000);
    await page.route(pattern, async (route) => {
      try {
        const response = await route.fetch();
        assert.equal(response.status(), 200);
        received.resolve();
        await hold.promise;
        await route.fulfill({ response });
      } catch (error) { received.reject(error); }
    }, { times: 1 });
    try {
      await Promise.all([start(), received.promise]);
      await beforeReply();
    } finally {
      clearTimeout(timer);
      hold.resolve();
    }
  }
  async function verifyPrint(button, expected, excluded, file) {
    const count = await page.evaluate(() => window.printCount);
    await button.click();
    assert.equal(await page.evaluate(() => window.printCount), count + 1);
    const pdf = await page.pdf({ path: resolve(process.env.DATA_DIR, file), format: "A4", preferCSSPageSize: true });
    const pages = pdfPageTexts(pdf);
    assert.ok(pages.length && pages.every((p) => !p.blank));
    const content = pages.flatMap((p) => p.lines.map((line) => line.text)).join("").replace(/\s+/g, "");
    for (const c of expected) assert.ok(content.includes(c.code), `打印件缺 ${c.code}`);
    for (const c of excluded) assert.ok(!content.includes(c.code), `打印件夹带 ${c.code}`);
    return content;
  }
  // 另一个设备写入服务器后，本页新增一笔收款触发真实的 409，并在冲突框选择服务器版本。
  async function refreshAfterRemoteChange(next) {
    await put(next);
    await box.getByPlaceholder("金额", { exact: true }).fill("1");
    const conflict = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.status() === 409);
    await box.getByRole("button", { name: "记一笔收款" }).click();
    await conflict;
    await page.getByText("已加载服务器上的版本", { exact: true }).last().waitFor();
  }
  async function closeEditor() {
    await box.getByRole("button", { name: "关闭", exact: true }).click();
    await box.waitFor({ state: "detached" });
  }
  await page.goto("/contracts");
  await check(a).check();
  await page.getByRole("button", { name: b.name, exact: true }).click();
  await verifyPrint(box.getByRole("button", { name: "打印对账单" }), [b], [a], "editor.pdf");
  const nameField = box.locator("input").nth(2);
  await nameField.fill("编辑中的草稿乙");
  const editorDelete = box.getByRole("button", { name: "删除", exact: true }).first();
  await editorDelete.click();
  assert.equal(dialogs.length, 1);
  assert.ok(dialogs[0].includes(b.name) && dialogs[0].includes("报量"));
  assert.equal(await nameField.inputValue(), "编辑中的草稿乙", "取消删除保留当前草稿");
  accept = true;
  await box.getByRole("button", { name: "关闭", exact: true }).click();
  accept = false;
  assert.equal(await check(b).isChecked(), false, "点合同名称编辑不能连带勾选");
  assert.ok(await page.getByLabel("全选本页合同").evaluate((el) => el.indeterminate));
  await page.getByRole("button", { name: "下一页", exact: true }).first().click();
  await check(z).check();
  await search.fill(z.code);
  assert.match(await bar.innerText(), /已选 2 份，其中 1 份在当前筛选范围外/);
  await verifyPrint(page.getByRole("button", { name: "打印对账单（2）" }), [a, z], [b], "across-filters.pdf");
  await bar.getByRole("button", { name: "删除所选（2）" }).click();
  assert.match(dialogs.at(-1), /1 份在当前筛选范围外，也会删除/);
  assert.ok(dialogs.at(-1).includes(a.code) && dialogs.at(-1).includes(z.code));
  assert.equal((await ledger()).contracts.length, contracts.length);
  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: width === 375 ? 667 : 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width}px 合同页横向溢出`);
    for (const button of await bar.getByRole("button").all()) {
      await button.scrollIntoViewIfNeeded();
      const rect = await button.boundingBox();
      assert.ok(rect && rect.x >= -1 && rect.x + rect.width <= width + 1, `${width}px 选择栏按钮超出屏幕`);
      await button.click({ trial: true });
    }
  }
  await bar.getByRole("button", { name: "移除筛选外勾选" }).click();
  assert.match(await bar.innerText(), /已选 1 份/);
  await bar.getByRole("button", { name: "清空勾选" }).click();
  assert.equal(await bar.count(), 0);
  await search.fill("");
  await page.setViewportSize({ width: 1440, height: 900 });
  await check(a).check();
  await page.getByRole("button", { name: a.name, exact: true }).click();
  await nameField.fill("甲册草稿不能写到乙册");
  await page.getByLabel("当前台账", { exact: true }).filter({ visible: true }).selectOption(second, { force: true });
  assert.match(dialogs.at(-1), /切换台账/);
  assert.equal(await nameField.inputValue(), "甲册草稿不能写到乙册");
  accept = true;
  const rejectSwitch = async (route) => {
    const req = route.request();
    if (req.method() === "POST" && req.postDataJSON()?.op === "useBook") {
      return route.fulfill({ status: 503, json: { error: "合成测试：切册暂不可用" } });
    }
    return route.continue();
  };
  await page.route("**/api/auth", rejectSwitch);
  await page.getByLabel("当前台账", { exact: true }).filter({ visible: true }).selectOption(second, { force: true });
  await page.getByText("合成测试：切册暂不可用", { exact: true }).waitFor();
  await page.unroute("**/api/auth", rejectSwitch);
  assert.equal(await nameField.inputValue(), "甲册草稿不能写到乙册", "切册失败应保留原册未保存输入");
  assert.match(await bar.innerText(), /已选 1 份/);
  await page.getByLabel("当前台账", { exact: true }).filter({ visible: true }).selectOption(second, { force: true });
  await check(other).waitFor();
  assert.equal(await box.count(), 0);
  assert.equal(await bar.count(), 0);
  assert.equal(await check(other).isChecked(), false);
  assert.deepEqual((await ledger()).contracts, [other]);
  await page.getByLabel("当前台账", { exact: true }).filter({ visible: true }).selectOption("default");
  await page.getByRole("button", { name: b.name, exact: true }).click();
  await nameField.fill("尚未保存的本机草稿");
  let remote = await ledger();
  remote.contracts.find((c) => c.id === b.id).contractAmount = 987654.32;
  await refreshAfterRemoteChange(remote);
  assert.equal(await nameField.inputValue(), "尚未保存的本机草稿");
  await box.getByRole("button", { name: "保存合同信息" }).click();
  await page.getByText("合同已变化，请关闭并重新打开后核对。", { exact: true }).waitFor();
  assert.deepEqual((await ledger()).contracts, remote.contracts);
  const freshPrint = await verifyPrint(box.getByRole("button", { name: "打印对账单" }), [b], [a], "after-refresh.pdf");
  assert.ok(freshPrint.includes("987,654.32") || freshPrint.includes("987654.32"), "编辑器打印应使用最新已保存金额");
  assert.ok(!freshPrint.includes("尚未保存的本机草稿"));
  await closeEditor();
  await page.getByRole("button", { name: b.name, exact: true }).click();

  const entryRow = box.locator("li").filter({ has: page.getByRole("button", { name: "编辑", exact: true }) });
  await entryRow.getByRole("button", { name: "编辑", exact: true }).click();
  await box.getByPlaceholder("期次").fill("本机旧明细草稿");
  // 首个上传已经到达服务器，延后浏览器接收响应。再由另一设备替换相同明细的附件和金额。
  const report = remote.contractEntries.find((e) => e.contractId === b.id);
  const upload = (name) => ({ name, mimeType: "application/pdf", buffer: Buffer.from(`%PDF-1.4 synthetic ${name}`) });
  await delayDocResponse("**/api/doc", () => entryRow.locator('input[type="file"]').setInputFiles(upload("先上传.pdf")), async () => {
    assert.ok(await box.getByPlaceholder("期次").isDisabled(), "本栏附件上传时锁住该明细");
    const newFile = upload("另一设备更新.pdf");
    const replaced = await ctx.request.put("/api/doc", { multipart: { kind: report.kind, id: report.id, file: newFile } });
    assert.equal(replaced.status(), 200, await replaced.text());
    report.fileName = (await replaced.json()).fileName;
    report.amount = 54321.99;
    await refreshAfterRemoteChange(remote);
    await entryRow.getByText(report.fileName, { exact: true }).waitFor();
  });
  await page.getByText("合同明细已变化，请重新选择明细后核对。", { exact: true }).last().waitFor();
  await box.getByRole("button", { name: "保存这笔报量的修改" }).click();
  assert.equal(await box.getByPlaceholder("期次").inputValue(), "本机旧明细草稿");
  assert.deepEqual((await ledger()).contractEntries, remote.contractEntries);
  const downloaded = await ctx.request.get(`/api/doc?id=${report.id}&kind=${report.kind}`);
  assert.equal(downloaded.status(), 200);
  assert.deepEqual(await downloaded.body(), upload("另一设备更新.pdf").buffer);
  await closeEditor();
  await page.getByRole("button", { name: b.name, exact: true }).click();
  const oldCount = dialogs.length;
  accept = true;
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
  await editorDelete.click();
  assert.equal((await saved).status(), 200);
  assert.equal(dialogs.length, oldCount + 1, "编辑删除只确认一次");
  assert.equal(await box.count(), 0);
  const result = await ledger();
  assert.deepEqual(result.contracts, contracts.filter((c) => c.id !== b.id));
  assert.deepEqual(result.contractEntries, entries.filter((e) => e.contractId !== b.id));
  const firstDelete = contracts[2];
  await search.fill(firstDelete.code);
  await check(firstDelete).check();
  await search.fill(z.code);
  await check(z).check();
  const batchSaved = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
  await bar.getByRole("button", { name: "删除所选（2）" }).click();
  assert.equal((await batchSaved).status(), 200);
  const batchResult = await ledger();
  const deletedIds = [firstDelete.id, z.id];
  assert.deepEqual(batchResult.contracts, result.contracts.filter((c) => !deletedIds.includes(c.id)));
  assert.deepEqual(batchResult.contractEntries, result.contractEntries.filter((e) => !deletedIds.includes(e.contractId)));
  assert.equal(await bar.count(), 0);
  assert.equal(await page.locator(".print-only article").count(), 0);
  await search.fill("");
  const vanished = contracts[4];
  await page.getByRole("button", { name: vanished.name, exact: true }).click();
  // 主表保存和三类明细分别结清各自草稿。每保存一栏后，都实际尝试关闭窗口。
  const drafts = [
    { title: "月报量", amount: "不含税金额", submit: "记一笔报量" },
    { title: "开票", amount: "含税金额", submit: "记一张发票" },
    { title: "收款", amount: "金额", submit: "记一笔收款" },
  ].map((item) => ({ ...item, area: box.getByRole("heading", { name: item.title, exact: true }).locator("../..") }));
  for (const [index, item] of drafts.entries()) {
    await item.area.getByPlaceholder(item.amount, { exact: true }).fill(String(11 + index));
  }
  await box.getByLabel("项目部经营人员").fill("明细与主表分别保存");
  const mainSaved = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
  await box.getByRole("button", { name: "保存合同信息" }).click();
  assert.equal((await mainSaved).status(), 200);
  const beforeEntryCount = (await ledger()).contractEntries.length;
  for (const [index, item] of drafts.entries()) {
    accept = false;
    const beforeClose = dialogs.length;
    await box.getByRole("button", { name: "关闭", exact: true }).click();
    assert.equal(dialogs.length, beforeClose + 1);
    assert.match(dialogs.at(-1), /未保存/);
    assert.equal(await item.area.getByPlaceholder(item.amount, { exact: true }).inputValue(), String(11 + index));
    const entrySaved = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
    await item.area.getByRole("button", { name: item.submit, exact: true }).click();
    assert.equal((await entrySaved).status(), 200);
  }
  assert.equal((await ledger()).contractEntries.length, beforeEntryCount + 3);
  const cleanClose = dialogs.length;
  await closeEditor();
  assert.equal(dialogs.length, cleanClose, "三栏都已保存后可直接关闭");
  accept = true;
  await page.getByRole("button", { name: vanished.name, exact: true }).click();
  await nameField.fill("保留已删除合同的本机草稿");
  remote = await ledger();
  remote.contracts = remote.contracts.filter((c) => c.id !== vanished.id);
  remote.contractEntries = remote.contractEntries.filter((e) => e.contractId !== vanished.id);
  await refreshAfterRemoteChange(remote);
  await box.getByRole("alert").filter({ hasText: "这份合同已被删除" }).waitFor();
  assert.equal(await nameField.inputValue(), "保留已删除合同的本机草稿");
  assert.ok(!await nameField.isEditable());
  assert.ok(await box.getByRole("button", { name: "保存合同信息" }).isDisabled());
  assert.equal(await box.getByRole("button", { name: "打印对账单" }).count(), 0);
  assert.equal(await page.locator(".print-only article").count(), 0);
  await closeEditor();
  assert.deepEqual((await ledger()).contracts, remote.contracts);

  // 主表和两个扫描件入口共用必填、重名校验。错误须在改写任何文件之前拦住。
  let scanWrites = 0;
  page.on("request", (request) => {
    if (request.method() === "PUT" && request.url().endsWith("/api/doc")) scanWrites++;
  });
  const newContract = page.getByRole("button", { name: "新增合同" });
  const scan = box.locator("#contract-scan");
  const scanInputs = scan.locator('input[type="file"]');
  await newContract.click();
  assert.ok(await box.evaluate((el) => el.contains(document.activeElement)), "打开合同后键盘焦点进入编辑器");
  await page.keyboard.press("Shift+Tab");
  assert.ok(await box.evaluate((el) => el.contains(document.activeElement)), "反向 Tab 留在编辑器");
  await page.keyboard.press("Tab");
  assert.ok(await box.evaluate((el) => el.contains(document.activeElement)), "正向 Tab 留在编辑器");
  await scanInputs.last().setInputFiles(upload("空名称.pdf"));
  await page.getByText("项目名称必填", { exact: true }).last().waitFor({ timeout: 2500 });
  assert.equal(scanWrites, 0);
  assert.deepEqual((await ledger()).contracts, remote.contracts);
  await page.keyboard.press("Escape");
  assert.ok(await newContract.evaluate((el) => document.activeElement === el), "关闭后归还焦点");
  await page.getByRole("button", { name: a.name, exact: true }).click();
  const duplicate = remote.contracts.find((row) => row.id !== a.id);
  await box.getByLabel("项目号").fill(duplicate.code);
  await nameField.fill(duplicate.name);
  await scanInputs.first().setInputFiles(upload("重复项目.pdf"));
  await page.getByText("同一年已有相同编号和名称的合同，请核对。", { exact: true }).last().waitFor();
  assert.equal(scanWrites, 0, "重名后不能先覆盖原合同扫描件");
  assert.deepEqual((await ledger()).contracts, remote.contracts);
  await closeEditor();

  // 上传走真实服务，仅扣住响应；同一附件传输中不能重复提交、关闭或再改主表。
  await page.getByRole("button", { name: a.name, exact: true }).click();
  const scanFile = { ...upload("上传中.pdf"), buffer: await readFile(resolve(process.env.DATA_DIR, "editor.pdf")) };
  const scanSaved = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT");
  await delayDocResponse("**/api/doc", () => scanInputs.first().setInputFiles(scanFile), async () => {
    assert.ok(!await nameField.isEditable());
    assert.ok(await scanInputs.last().isDisabled());
    assert.ok(await box.getByRole("button", { name: "关闭", exact: true }).isDisabled());
    await page.keyboard.press("Escape");
    assert.ok(await box.isVisible());
  });
  await scan.getByRole("button", { name: "更换合同电子版" }).waitFor();
  assert.equal((await scanSaved).status(), 200, "首次上传扫描件后保存合同不得与自身冲突");
  assert.equal(scanWrites, 1);
  assert.equal((await ledger()).contracts.find((row) => row.id === a.id).scanFileName, `${a.name}-合同电子版.pdf`);
  const scanDownload = await ctx.request.get(`/api/doc?id=${a.id}&kind=contract`);
  assert.deepEqual(await scanDownload.body(), scanFile.buffer);
  await scan.getByRole("button", { name: "查看", exact: true }).click();
  const preview = page.locator('[data-modal="preview"]');
  await preview.locator("iframe").waitFor();
  assert.ok(await preview.evaluate((el) => el.contains(document.activeElement)), "预览获得键盘焦点");
  await page.keyboard.press("Escape");
  await preview.waitFor({ state: "detached" });
  assert.ok(await box.isVisible(), "关闭扫描件预览不得关闭合同编辑器");
  for (const [width, height] of [[1440, 900], [375, 667], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await box.getByRole("button", { name: "保存合同信息" }).click({ trial: true });
    await scan.getByRole("button", { name: "更换合同电子版" }).click({ trial: true });
    await box.getByRole("button", { name: "关闭", exact: true }).click({ trial: true });
    assert.ok(await box.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return rect.left >= -1 && rect.right <= innerWidth + 1 && rect.top >= -1 &&
        rect.bottom <= innerHeight + 1 && el.scrollWidth <= el.clientWidth + 1;
    }), `${width}px 合同弹窗越界`);
    await page.screenshot({ path: resolve(process.env.DATA_DIR, `editor-${width}.png`) });
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  // 合同编号相同的另一本台账已打开后，旧响应不能继续触发下载。
  let downloads = 0;
  page.on("download", () => { downloads++; });
  await delayDocResponse("**/api/doc?**", () => scan.getByRole("button", { name: "下载", exact: true }).click(), async () => {
    await page.getByLabel("当前台账", { exact: true }).filter({ visible: true }).selectOption(second, { force: true });
    await check(other).waitFor();
  });
  await page.getByText("下载失败", { exact: true }).last().waitFor();
  assert.equal(downloads, 0);
  assert.equal(await box.count(), 0);
  await page.getByLabel("当前台账", { exact: true }).filter({ visible: true }).selectOption("default");
  await check(a).waitFor();
  const username = `contract-view-${Date.now()}`;
  await auth("createUser", { username, password: "12345678", perms: "people.view contracts.view" });
  const viewer = await browser.newContext({ baseURL });
  await auth("login", { username, password: "12345678" }, viewer);
  const readonlyPage = await viewer.newPage();
  await readonlyPage.goto("/contracts");
  await readonlyPage.getByRole("checkbox", { name: `选择 ${a.name}`, exact: true }).check();
  assert.equal(await readonlyPage.getByRole("button", { name: /删除所选/ }).count(), 0);
  assert.ok(await readonlyPage.getByRole("button", { name: /打印对账单/ }).isDisabled());
  assert.equal(await readonlyPage.locator(".print-only article").count(), 0);
  await viewer.close();
  const printUser = `contract-printer-${Date.now()}`;
  await auth("createUser", { username: printUser, password: "12345678", perms: "people.view contracts.view contracts.print" });
  const printContext = await browser.newContext({ baseURL });
  await auth("login", { username: printUser, password: "12345678" }, printContext);
  const printPage = await printContext.newPage();
  await printPage.goto("/contracts");
  await printPage.getByRole("checkbox", { name: `选择 ${a.name}`, exact: true }).check();
  assert.ok(await printPage.getByRole("button", { name: "打印对账单（1）" }).isEnabled());
  assert.equal(await printPage.locator(".print-only article").count(), 1);
  assert.equal(await printPage.getByRole("button", { name: /删除所选/ }).count(), 0);
  await printContext.close();
  assert.deepEqual(errors, []);
  console.log("通过：跨页/筛选勾选与清除、编辑与批量打印的实际 PDF、取消与确认删除及关联流水、主表及三类待添加明细分别防误关、同册刷新后合同和明细草稿冲突、迟到附件回包、扫描件校验和首次上传保存、切册后取消旧下载、已删除合同草稿保留、切同号台账、查看权限边界、键盘焦点、1440/375/390 布局。");
} finally { await browser.close(); }
