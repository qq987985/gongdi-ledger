/**
 * 在独立 DATA_DIR=/tmp/gongdi-people.XXXXXX 运行 mobile-print-check.mjs seed，
 * 用同一 DATA_DIR 和专用 PORT 启动 app，再设置 PLAYWRIGHT_CORE、E2E_CHROME 运行本脚本。
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const dir = resolve(process.env.DATA_DIR || ".");
assert.ok(dir.startsWith("/tmp/gongdi-people."), "请使用专用临时人员台账");
const fixture = JSON.parse(await readFile(join(dir, "books/default/ledger.json"), "utf8"));
assert.ok(fixture.people.length >= 12 && fixture.people[0].wageHistory.length, "请先生成合成数据");
const driver = await import(process.env.PLAYWRIGHT_CORE || "playwright-core");
const chromium = driver.chromium || driver.default.chromium;
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROME, headless: true });
const ctx = await browser.newContext({ baseURL: `http://127.0.0.1:${process.env.PORT || 4737}`, viewport: { width: 1440, height: 900 } });
async function auth(op, args = {}) {
  const response = await ctx.request.post("/api/auth", { data: { op, ...args } });
  assert.equal(response.status(), 200, await response.text());
}
async function ledger() {
  const response = await ctx.request.get("/api/ledger");
  assert.equal(response.status(), 200);
  return response.json();
}

try {
  const status = await (await ctx.request.get("/api/auth")).json();
  await auth(status.needSetup ? "setup" : "login", { username: "admin", password: "12345678", name: "合成人员核对" });
  await auth("useBook", { id: "default" });
  const base = await ledger();
  assert.deepEqual(base.people, fixture.people, "请核对服务的专用端口和临时台账");
  const [first, second] = base.people;
  await auth("createBook", { name: "人员选择隔离" });
  const otherBook = (await (await ctx.request.get("/api/auth")).json()).bookId;
  const otherPerson = { ...first, name: "另一本同编号人员" };
  const response = await ctx.request.put("/api/ledger", { headers: { "if-match": "" }, data: { ...base, people: [otherPerson] } });
  assert.equal(response.status(), 200, await response.text());
  await auth("useBook", { id: "default" });

  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let answer = false;
  const prompts = [];
  page.on("dialog", async (dialog) => {
    prompts.push(dialog.message());
    if (answer) await dialog.accept();
    else await dialog.dismiss();
  });
  await page.goto("/people", { waitUntil: "networkidle" });
  const row = (name) => page.locator(".wide-table tbody tr").filter({ hasText: name });
  const remove = page.getByRole("button", { name: /删除所选/ });
  const search = page.getByPlaceholder("搜索姓名 / 身份证 / 电话");
  const team = page.getByLabel("人员班组筛选");
  const pages = page.getByRole("group", { name: "表格上方分页" });
  const frame = page.locator("div.fixed").filter({ has: page.getByRole("button", { name: "取消", exact: true }) }).last();
  async function refreshPeople(people) {
    const current = await ctx.request.get("/api/ledger");
    assert.equal(current.status(), 200);
    const data = { ...(await current.json()), people };
    const result = await ctx.request.put("/api/ledger", { data, headers: { "if-match": current.headers()["x-ledger-revision"] || "" } });
    assert.equal(result.status(), 200, await result.text());
    await page.evaluate(async () => {
      const entry = performance.getEntriesByType("resource").find((r) => /\/assets\/nas-sync-[^/]+\.js$/.test(r.name));
      if (!entry) throw Error("找不到已加载的台账同步模块");
      const { pullNasLedger } = await import(entry.name);
      await pullNasLedger();
    });
  }

  for (const width of [1440, 375, 390]) {
    await page.setViewportSize({ width, height: width === 375 ? 667 : width === 390 ? 844 : 900 });
    await row(first.name).getByRole("checkbox").check();
    await search.fill(second.name);
    await remove.waitFor({ state: "hidden" });
    await search.fill("");
    assert.equal(await row(first.name).getByRole("checkbox").isChecked(), false, "恢复搜索不得复活旧选择");
    await pages.getByLabel("每页条数").selectOption("10");
    await page.getByLabel("全选本页人员").check();
    await pages.getByRole("button", { name: "下一页" }).click();
    await page.getByRole("button", { name: "删除所选（10）" }).waitFor();
    await row(base.people[10].name).getByRole("checkbox").check();
    await page.getByRole("button", { name: "删除所选（11）" }).waitFor();
    await team.selectOption(first.team);
    await page.getByRole("button", { name: "删除所选（2）" }).waitFor();
    await page.getByLabel("全选本页人员").uncheck();
    await remove.waitFor({ state: "hidden" });
    await team.selectOption({ label: "全部" });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width}px 页面横向溢出`);

    // 只靠按钮改动也要提示。拒绝关闭时草稿保留，确认丢弃后再打开读到原值。
    for (const action of ["添加工资记录", "删除工资记录", "长期"]) {
      await row(first.name).getByRole("button", { name: "编辑", exact: true }).click();
      const history = frame.getByPlaceholder("如：涨薪、调岗");
      const date = frame.getByPlaceholder("2007-04-29 或 长期");
      assert.equal(await history.count(), first.wageHistory.length);
      assert.equal(await date.inputValue(), first.idValidTo);
      if (action === "删除工资记录") await frame.getByRole("button", { name: "删除", exact: true }).last().click();
      else await frame.getByRole("button", { name: action, exact: true }).click();
      const before = prompts.length;
      answer = false;
      await frame.getByRole("button", { name: "取消", exact: true }).click();
      assert.equal(prompts.length, before + 1, `单独${action}后应提示丢弃`);
      assert.match(prompts.at(-1), /有未保存的更改/);
      if (action === "长期") assert.equal(await date.inputValue(), "长期");
      else assert.equal(await history.count(), first.wageHistory.length + (action === "添加工资记录" ? 1 : -1));
      answer = true;
      await page.keyboard.press("Escape");
      await frame.waitFor({ state: "detached" });
    }
    const unchanged = prompts.length;
    const opener = row(first.name).getByRole("button", { name: "编辑", exact: true });
    await opener.click();
    const dialog = page.getByRole("dialog", { name: first.name, exact: true });
    await dialog.waitFor();
    assert.ok(await dialog.evaluate((el) => el.contains(document.activeElement)), "打开编辑器时焦点应进入弹窗");
    for (const key of ["Shift+Tab", "Tab", "Shift+Tab"]) {
      await page.keyboard.press(key);
      assert.ok(await dialog.evaluate((el) => el.contains(document.activeElement)), `${width}px ${key} 不得跳到背景操作`);
    }
    await frame.getByRole("button", { name: "取消", exact: true }).click();
    await frame.waitFor({ state: "detached" });
    assert.ok(await opener.evaluate((el) => document.activeElement === el), "关闭后焦点应回到原行");
    assert.equal(prompts.length, unchanged, "仅打开编辑器无需确认");
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  const isBookSwitch = (req) => req.url().endsWith("/api/auth") && req.method() === "POST" && req.postDataJSON()?.op === "useBook";
  const switcher = page.getByLabel("当前台账", { exact: true }).filter({ visible: true });
  const openedWageNote = frame.getByPlaceholder("如：涨薪、调岗");
  await row(first.name).getByRole("button", { name: "编辑", exact: true }).click();
  await openedWageNote.fill("换册失败后保留的草稿");
  const failedSwitch = async (route) => {
    if (isBookSwitch(route.request())) return route.fulfill({ status: 400, json: { error: "本次合成换册被拒" } });
    await route.continue();
  };
  await page.route("**/api/auth", failedSwitch);
  answer = true;
  await switcher.selectOption(otherBook, { force: true });
  await page.getByText("本次合成换册被拒", { exact: true }).waitFor();
  await page.unroute("**/api/auth", failedSwitch);
  assert.equal(await openedWageNote.inputValue(), "换册失败后保留的草稿");
  const writeAfterFailure = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT" && r.status() === 200);
  await frame.getByRole("button", { name: "保存", exact: true }).click();
  await writeAfterFailure;
  assert.equal((await ledger()).people.find((p) => p.id === first.id).wageHistory[0].remark, "换册失败后保留的草稿");
  await refreshPeople(base.people);

  // 延迟切册响应，在当前仍显示旧名册时检查操作是否已收起，再验证同编号不会重新勾选。
  await row(first.name).getByRole("checkbox").check();
  await row(first.name).getByRole("button", { name: "编辑", exact: true }).click();
  await openedWageNote.fill("不跟随成功换册的草稿");
  const resume = Promise.withResolvers();
  await page.route("**/api/auth", async (route) => {
    if (isBookSwitch(route.request())) await resume.promise;
    await route.continue();
  });
  try {
    await Promise.all([page.waitForRequest(isBookSwitch), switcher.selectOption(otherBook, { force: true })]);
    await remove.waitFor({ state: "hidden", timeout: 3000 });
    assert.ok(await frame.getByRole("button", { name: "保存", exact: true }).isDisabled());
  } finally { resume.resolve(); }
  await row(otherPerson.name).waitFor();
  await frame.waitFor({ state: "detached" });
  assert.equal(await row(otherPerson.name).getByRole("checkbox").isChecked(), false);
  assert.deepEqual((await ledger()).people, [otherPerson]);
  await switcher.selectOption("default");
  await row(first.name).waitFor();
  assert.equal(await row(first.name).getByRole("checkbox").isChecked(), false);
  assert.equal(await frame.count(), 0, "切回原册不能复活上次的草稿");

  await row(first.name).getByRole("checkbox").check();
  await row(second.name).getByRole("checkbox").check();
  await search.fill(second.name);
  await page.getByRole("button", { name: "删除所选（1）" }).waitFor();
  answer = true;
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT" && r.status() === 200);
  await remove.click();
  await saved;
  assert.match(prompts.at(-1), /1 条人员/);
  const result = await ledger();
  assert.deepEqual(result.people, base.people.filter((p) => p.id !== second.id), "只有筛选内的所选人员被删除");
  assert.deepEqual(result.attendance, base.attendance);
  assert.deepEqual(result.payments, base.payments);

  // 此班组只剩第一人。删除最后一人后，筛选、表格和打印应同步回到全部。
  await search.fill("");
  await team.selectOption(first.team);
  await row(first.name).getByRole("checkbox").check();
  const savedLast = page.waitForResponse((r) => r.url().endsWith("/api/ledger") && r.request().method() === "PUT" && r.status() === 200);
  await remove.click();
  await savedLast;
  await row(base.people[2].name).waitFor();
  assert.equal(await team.locator("option:checked").innerText(), "全部");
  const remaining = result.people.filter((p) => p.id !== first.id);
  assert.deepEqual((await ledger()).people, remaining);
  const print = await page.locator(".print-only").textContent();
  assert.ok(print.includes("全部人员") && print.includes(`共 ${remaining.length} 人`), "打印范围和人数应跟随班组下拉");

  // 保留同册草稿。别人的变更及本行等值刷新可继续编辑，本行被改或被删后禁止旧稿覆盖。
  const [target, peer] = remaining;
  await row(target.name).getByRole("button", { name: "编辑", exact: true }).click();
  const wageNote = frame.getByPlaceholder("如：涨薪、调岗");
  await wageNote.fill("尚未保存的调薪依据");
  const sameTarget = { ...Object.fromEntries(Object.entries(target).reverse()), wageHistory: target.wageHistory };
  const peersChanged = remaining.map((p) => p.id === peer.id ? { ...p, remark: "另一成员已修改" } : p.id === target.id ? sameTarget : p);
  await refreshPeople(peersChanged);
  assert.equal(await wageNote.inputValue(), "尚未保存的调薪依据");
  const saveEditor = frame.getByRole("button", { name: "保存", exact: true });
  const deleteEditor = frame.getByRole("button", { name: "删除", exact: true }).first();
  assert.ok(await saveEditor.isEnabled(), "本行等值刷新可继续编辑");
  const changed = peersChanged.map((p) => p.id === target.id ? { ...p, dailyWage: p.dailyWage + 17 } : p);
  await refreshPeople(changed);
  assert.ok(await saveEditor.isDisabled() && await deleteEditor.isDisabled(), "原档案已修改后，旧稿不能保存或删除新版");
  assert.equal(await wageNote.inputValue(), "尚未保存的调薪依据");
  assert.match(await frame.innerText(), /档案已.*修改|档案已.*更新/);
  await frame.getByRole("button", { name: "取消", exact: true }).click();
  await frame.waitFor({ state: "detached" });
  assert.match(prompts.at(-1), /有未保存的更改/);
  assert.deepEqual((await ledger()).people, changed);
  await row(target.name).getByRole("button", { name: "编辑", exact: true }).click();
  await wageNote.fill("已删除人员的旧工资草稿");
  const afterDeletion = changed.filter((p) => p.id !== target.id);
  await refreshPeople(afterDeletion);
  assert.equal(await wageNote.inputValue(), "已删除人员的旧工资草稿");
  assert.ok(await saveEditor.isDisabled() && await deleteEditor.isDisabled(), "已删除的人员不能被旧编辑器重新新增");
  assert.match(await frame.innerText(), /档案已.*删除/);
  await frame.getByRole("button", { name: "取消", exact: true }).click();
  assert.deepEqual((await ledger()).people, afterDeletion);
  assert.deepEqual(errors, []);
  console.log("通过：1440/375/390px 筛选勾选和工资编辑取消、切册同编号隔离、仅删除筛选内所选人员、末人移除后列表与打印回到全部、同册编辑保留草稿并拦截过期保存或删除。");
} finally { await browser.close(); }
