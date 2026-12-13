/**
 * 「考勤未保存」拦截的真实浏览器复核（F1 / A12，**开发用脚本，不参与构建、不引依赖**）。
 *
 * 为什么要有它：这条问题的现场就是「手指在手机上点了一下底部导航，输入的那一列数静默没了」。
 * 静态守卫只能证明「接线在」，证明不了「点了真的会弹、弹了选继续编辑真的留在原页」——
 * 那需要真浏览器 + 真路由 + 真 dialog。所以照 `ci/mobile-print-check.mjs` 的做法写一个脚本，
 * 用本机已有的 Chrome 与 playwright-core 跑，**不写进 `pnpm test`**（那边只跑零依赖静态守卫）。
 *
 * 用法（在仓库根目录）：
 *   # 1) 起一个跑**当前源码**的服务（dev 或新构建，别用仓库里过期的 app/）
 *   #    DATA_DIR=/tmp/gongdi-f1 PORT=4601 pnpm dev     # vite dev 会读 DATA_DIR
 *   #    或：DATA_DIR=/tmp/gongdi-f1 PORT=4601 node app/server/index.mjs   （刚 build 过才用）
 *   # 2) 跑检查（390×844 手机尺寸）
 *   DATA_DIR=/tmp/gongdi-f1 PORT=4601 node ci/unsaved-guard-check.mjs
 *
 * 检查内容（任一不通过 → 退出码 1）：
 *   ① 打开 2026 年 1 月月表、填一个出勤数 → 点底部导航「总览」：**必须弹确认**；
 *   ② 选「继续编辑」（取消）：留在原页，刚填的数字还在；
 *   ③ 选「丢弃并离开」（确定）：才真的跳到总览；
 *   ④ 附加：刷新页面（beforeunload）也要被拦。
 * 环境变量：`PORT`（默认 4601）、`BASE`、`DATA_DIR`（seed 要用）、
 *           `E2E_CHROME`、`PLAYWRIGHT_CORE`（默认找几个常见位置）。
 */
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir, realpath, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative } from "node:path";
import { tmpdir } from "node:os";

const PORT = Number(process.env.PORT || 4601);
const BASE = process.env.BASE || `http://127.0.0.1:${PORT}`;
const DATA_DIR = process.env.DATA_DIR;
const CHROME =
  process.env.E2E_CHROME ||
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => existsSync(p)) ||
  "google-chrome";
const PW =
  process.env.PLAYWRIGHT_CORE ||
  ["/Users/wsir/.dsh/profiles/web/node_modules/playwright-core/index.js", join(process.cwd(), "node_modules/playwright-core/index.js")].find((p) => existsSync(p)) ||
  "playwright-core";

const ADMIN = { username: "admin", password: "12345678" };
const YEAR = 2026;

function person(id, name, team, dailyWage) {
  return {
    id,
    name,
    team,
    personNo: id,
    idCard: "110101199001010011",
    gender: "男",
    age: 35,
    birthday: "1990-01-01",
    phone: "",
    dailyWage,
    monthWage: 0,
    payType: "day",
    otRule: "平时1.5倍/周末2倍",
    mealAllowance: 0,
    wageHistory: [],
    bank: "",
    cardNo: "",
    address: "",
    idIssuer: "",
    idValidFrom: "",
    idValidTo: "",
    remark: "",
  };
}

const ledger = {
  schemaVersion: 2,
  year: YEAR,
  years: [YEAR, YEAR + 1],
  people: [person(randomUUID(), "张三", "一班", 300), person("p2", "李四", "一班", 320)],
  attendance: [
    { id: "a1", year: YEAR, month: 1, name: "张三", team: "一班", days: 5, otHours: 0, allowance: 0, deduction: 0, remark: "" },
  ],
  attendanceDocs: [],
  payments: [],
  contracts: [],
  contractEntries: [],
  expenses: [],
  insurancePolicies: [],
  insuranceMembers: [],
  accessHash: "",
  uiStyle: "classic",
};

/** 建管理员（幂等）+ 写一份最小台账，避免跑到生产数据目录 */
async function seed() {
  if (!DATA_DIR) throw new Error("seed 需要 DATA_DIR（指向临时目录，别指 data/）");
  const dir = join(DATA_DIR, "books", "default");
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "ledger.json"), JSON.stringify(ledger, null, 2), "utf8");
  console.log(`已写入 ${join(dir, "ledger.json")}：${ledger.people.length} 人 / ${ledger.attendance.length} 条考勤`);
}

async function ensureAdmin() {
  for (const op of ["setup", "login"]) {
    const res = await fetch(`${BASE}/api/auth`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ op, ...ADMIN }),
    });
    const body = await res.json();
    if (body.token) return body;
  }
  throw new Error("建管理员 / 登录都失败了，请检查服务是否用了同一个 DATA_DIR");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function checkEditorDrafts(ctx) {
  const page = await ctx.newPage();
  const dialogs = [];
  let accept = false;
  page.on("dialog", async (dialog) => {
    await (accept ? dialog.accept() : dialog.dismiss());
    dialogs.push(dialog.type());
  });
  // 在浏览器自己的返回按钮和刷新流程中测试，取消后还应能继续在原字段输入。
  async function confirmAction(action, kind) {
    const start = dialogs.length;
    await action();
    for (let i = 0; dialogs.length === start && i < 50; i++) await sleep(50);
    assert.deepEqual(dialogs.slice(start), [kind], "每次离开只应有一个确认框");
  }
  const beforeUnload = () => page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true })));
  try {
    for (const [route, title, field, width] of [
      ["/people", "新增人员", 'input[placeholder="如 某某县公安局"]', 375],
      ["/payments", "新增发放", 'input[placeholder="工资记在谁头上"]', 390],
      ["/contracts", "新增合同", '#contract-editor input:not([type="number"])', 1440],
    ]) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(BASE);
      await page.locator(`aside a[href="${route}"]`).filter({ visible: true }).first().click();
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
      const open = page.getByRole("button", { name: title, exact: true });
      const input = page.locator(field).first();
      await open.click();
      assert.equal(await beforeUnload(), false, `${title}：只打开时刷新应放行`);
      const cleanCount = dialogs.length;
      await page.keyboard.press("Escape");
      await input.waitFor({ state: "detached" });
      assert.equal(dialogs.length, cleanCount);
      await open.click();
      await input.click(); // 浏览器原生刷新确认需要用户手势
      await input.fill("测试草稿");
      assert.equal(await beforeUnload(), true, `${title}：填写后必须拦刷新`);
      accept = false;
      await confirmAction(() => page.evaluate(() => { setTimeout(() => location.reload(), 0); }), "beforeunload");
      assert.equal(await input.inputValue(), "测试草稿");
      await confirmAction(() => page.evaluate(() => history.back()), "confirm");
      await page.waitForURL((url) => url.pathname === route);
      assert.equal(await input.inputValue(), "测试草稿");
      accept = true;
      await confirmAction(() => page.evaluate(() => history.back()), "confirm");
      await page.waitForURL((url) => url.pathname === "/");
      await open.waitFor({ state: "detached" });
      assert.equal(await beforeUnload(), false, `${title}：离开后须清理登记`);
      console.log(`  ✔ ${width}px ${title}：干净关闭、真实刷新取消、返回取消保留草稿、确认丢弃后离开`);
    }
  } finally {
    await page.close();
  }
}

async function checkFailedBookChange(ctx) {
  const authUrl = `${BASE}/api/auth`;
  const account = async () => (await ctx.request.get(authUrl)).json();
  async function auth(op, data) {
    const result = await ctx.request.post(authUrl, { data: { op, ...data } });
    assert.equal(result.status(), 200, `准备切册测试失败：${op}`);
  }
  const originalBook = (await account()).bookId;
  let otherBook = (await account()).books.find((book) => book.id !== originalBook)?.id;
  if (!otherBook) {
    await auth("createBook", { name: "草稿保护测试册" });
    otherBook = (await account()).bookId;
    await auth("useBook", { id: originalBook });
  }
  assert.notEqual(otherBook, originalBook);
  const page = await ctx.newPage();
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE}/attendance`);
    await page.getByRole("button", { name: /1月/ }).first().click();
    const days = page.locator('input[type="number"]').first();
    await days.fill("17");
    await page.waitForFunction(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true })));
    const switcher = page.getByLabel("当前台账", { exact: true }).filter({ visible: true });
    const logout = page.getByRole("button", { name: "退出登录", exact: true }).filter({ visible: true });
    let accept = false;
    const prompts = [];
    page.on("dialog", (dialog) => {
      prompts.push(dialog.message());
      return accept ? dialog.accept() : dialog.dismiss();
    });
    await switcher.selectOption(otherBook);
    await logout.click();
    assert.equal(prompts.length, 2, "切册和退出各询问一次");
    assert.equal((await account()).bookId, originalBook);
    assert.equal(await days.inputValue(), "17", "取消离开应保持本月输入");
    let failures = 0;
    await page.route("**/api/auth", (route) => {
      const req = route.request();
      if (req.method() === "POST" && req.postDataJSON()?.op === "useBook") {
        failures++;
        return route.fulfill({ status: 503, json: { error: "合成测试：切册失败" } });
      }
      return route.continue();
    });
    accept = true;
    await switcher.selectOption(otherBook);
    await page.getByText("合成测试：切册失败", { exact: true }).waitFor();
    assert.equal(failures, 1);
    assert.equal((await account()).bookId, originalBook);
    assert.equal(await days.inputValue(), "17", "切册失败应保留原册草稿");
    accept = false;
    await logout.click();
    assert.equal(prompts.length, 4, "切册失败后退出须仍有确认");
    assert.equal(await days.inputValue(), "17");
    await page.unroute("**/api/auth");
    await page.route("**/api/auth", (route) => {
      const req = route.request();
      if (req.method() === "POST" && req.postDataJSON()?.op === "logout")
        return route.fulfill({ status: 503, json: { error: "合成测试：退出失败" } });
      return route.continue();
    });
    accept = true;
    await logout.click();
    await page.getByText("合成测试：退出失败", { exact: true }).waitFor();
    assert.equal(await days.inputValue(), "17", "退出失败后不能恢复成服务器旧值");
    assert.equal(await page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }))), true);
    await page.unroute("**/api/auth");
    const persisted = page.waitForResponse((res) => res.url() === `${BASE}/api/ledger` &&
      res.request().method() === "PUT" && res.status() === 200);
    await page.getByRole("button", { name: "保存本月", exact: true }).click();
    await persisted;
    const stored = await (await ctx.request.get(`${BASE}/api/ledger`)).json();
    const row = stored.attendance.find((item) => item.year === YEAR && item.month === 1 && item.name === "张三");
    assert.equal(row?.days, 17, "原册重新读取应含刚保存的草稿");
    assert.equal(await page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }))), false);
    console.log("  ✔ 取消切册与退出、切册与退出 503 后保留草稿并在原册保存、保存后刷新放行");

    // useBook 已生效，后续鉴权或读台账失败时，不能展示旧册，也不能放行空册编辑或回写。
    const reconnect = page.getByRole("button", { name: "重新连接", exact: true });
    const putRequests = [];
    page.on("request", (req) => {
      if (req.url() === `${BASE}/api/ledger` && req.method() === "PUT") putRequests.push(req);
    });
    for (const [endpoint, destination] of [["ledger", otherBook], ["auth", originalBook]]) {
      const url = `${BASE}/api/${endpoint}`;
      let rejecting = false;
      await page.route("**/api/auth", (route) => {
        const req = route.request();
        if (req.method() === "POST" && req.postDataJSON()?.op === "useBook") rejecting = true;
        if (rejecting && endpoint === "auth" && req.method() === "GET")
          return route.fulfill({ status: 503, json: { error: "合成测试：身份复核失败" } });
        return route.continue();
      });
      if (endpoint === "ledger") await page.route(url, (route) => route.request().method() === "GET"
        ? route.fulfill({ status: 503, json: { error: "合成测试：目标册读取失败" } }) : route.continue());
      await switcher.selectOption(destination);
      await reconnect.waitFor();
      assert.equal((await account()).bookId, destination, "服务器已切换，不能冒充原册");
      assert.equal(await page.getByRole("button", { name: "保存本月" }).count(), 0);
      assert.equal(await page.getByText(/^已切换到/).count(), 0);
      for (const width of [375, 390, 1440]) {
        await page.setViewportSize({ width, height: width === 375 ? 667 : width === 390 ? 844 : 900 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width}px 重连页面不能横向溢出`);
        assert.ok(await reconnect.isEnabled() && await logout.isEnabled(), `${width}px 重连和退出均需可用`);
      }
      const retryFailed = page.waitForResponse((res) => res.url() === url && res.status() === 503);
      await reconnect.click();
      await retryFailed;
      await reconnect.waitFor();
      await page.unroute("**/api/auth");
      if (endpoint === "ledger") await page.unroute(url);
      await reconnect.click();
      await switcher.waitFor();
      assert.equal(await switcher.inputValue(), destination, "重连须以服务器当前台账为准");
      assert.equal(putRequests.length, 0, "重连空册禁止 seed 或写入旧册数据");
    }
    console.log("  ✔ 切册已生效后鉴权或读取失败时暂停编辑，重连成功只读取目标册");

    await page.getByRole("button", { name: /1月/ }).first().click();
    assert.equal(await days.inputValue(), "17");
    const save = page.getByRole("button", { name: "保存本月", exact: true });
    await page.route("**/api/ledger", (route) => route.request().method() === "PUT"
      ? route.fulfill({ status: 503, json: { error: "合成测试：保存失败" } }) : route.continue());
    accept = false;
    await days.fill("18");
    await save.click();
    await logout.click();
    await page.waitForFunction(() => !document.querySelector(".app-bg[inert]"));
    assert.match(prompts.at(-1), /本机还有改动没能保存到服务器/, "保存失败后应先取得用户放弃改动的确认");
    assert.equal((await account()).bookId, originalBook);
    assert.equal(await days.inputValue(), "18", "取消退出须保留未同步的本机数据");
    await page.unroute("**/api/ledger");

    await days.fill("19");
    const loggedOut = page.waitForResponse((res) => res.url() === authUrl &&
      res.request().method() === "POST" && res.request().postDataJSON()?.op === "logout" && res.ok());
    await save.click();
    await logout.click();
    await loggedOut;
    assert.equal((await account()).user, null);
    await auth("login", ADMIN);
    await auth("useBook", { id: originalBook });
    const latest = await (await ctx.request.get(`${BASE}/api/ledger`)).json();
    assert.equal(latest.attendance.find((item) => item.id === row.id)?.days, 19, "保存后立即退出，重新登录应读到最后一次编辑");
    console.log("  ✔ 保存失败时取消退出可保留本机数据，保存后立即退出再登录能读到最新出勤");
  } finally {
    await page.close();
  }
}

async function checkPendingSaveRefresh(ctx) {
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const url = `${BASE}/api/ledger`;
  const resume = Promise.withResolvers();
  const days = page.locator('input[type="number"]').first();
  async function cancelRefresh() {
    const prompt = page.waitForEvent("dialog");
    await page.evaluate(() => { setTimeout(() => location.reload(), 0); });
    const dialog = await prompt;
    assert.equal(dialog.type(), "beforeunload");
    await dialog.dismiss();
    assert.equal(await days.inputValue(), "11");
  }
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE}/attendance`);
    await page.getByRole("button", { name: /^1月/ }).first().click();
    await page.route(url, async (route) => {
      if (route.request().method() !== "PUT") return route.continue();
      await resume.promise;
      return route.fulfill({ status: 503, json: { error: "模拟台账未能保存" } });
    });
    const saving = page.waitForRequest((req) => req.url() === url && req.method() === "PUT");
    await days.fill("11");
    await page.getByRole("button", { name: "保存本月", exact: true }).click();
    await page.getByText("有未保存的修改", { exact: true }).waitFor({ state: "detached" });
    await saving;
    await cancelRefresh();
    resume.resolve();
    const retry = page.getByRole("button", { name: "立即重试", exact: true });
    await retry.waitFor();
    await cancelRefresh();
    await page.unroute(url);
    await page.locator('aside a[href="/"]').filter({ visible: true }).first().click();
    await page.waitForURL((target) => target.pathname === "/");
    assert.equal(await page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }))), true);
    const persisted = page.waitForResponse((res) => res.url() === url && res.request().method() === "PUT" && res.ok());
    await retry.click();
    await persisted;
    await retry.waitFor({ state: "detached" });
    assert.equal(await page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }))), false);
    assert.equal((await (await ctx.request.get(url)).json()).attendance.find((row) => row.name === "张三")?.days, 11);
    console.log("  ✔ 保存途中及保存失败后均拦截真实刷新，页面内导航不拦，重试落盘后放行");
  } finally {
    resume.resolve();
    await page.close();
  }
}

async function checkConflictYearDraft(ctx) {
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const ledgerUrl = `${BASE}/api/ledger`;
  const prompts = [];
  page.on("dialog", async (dialog) => {
    prompts.push(dialog.message());
    await dialog.dismiss(); // 409 时放弃刚提交的快照，改用服务器版本。
  });
  const started = Promise.withResolvers();
  const resume = Promise.withResolvers();
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE}/attendance`);
    await page.getByRole("button", { name: /^1月/ }).first().click();
    const days = page.locator('input[type="number"]').first();
    const save = page.getByRole("button", { name: "保存本月", exact: true });
    await page.route(ledgerUrl, async (route) => {
      if (route.request().method() === "PUT") { started.resolve(); await resume.promise; }
      return route.continue();
    });
    await days.fill("6");
    await save.click();
    await Promise.race([started.promise, sleep(4000).then(() => { throw Error("未收到待测考勤保存请求"); })]);
    const current = await ctx.request.get(ledgerUrl);
    assert.ok(current.ok());
    const snapshot = await current.json();
    assert.equal(snapshot.year, YEAR);
    const other = await ctx.request.put(ledgerUrl, {
      headers: { "if-match": current.headers()["x-ledger-revision"] },
      data: { ...snapshot, year: YEAR + 1 },
    });
    assert.ok(other.ok(), "另一端仅换年度即可触发真实修订冲突");
    await days.fill("13.5");
    await page.getByText("有未保存的修改", { exact: true }).waitFor();
    const conflict = page.waitForResponse((res) => res.url() === ledgerUrl &&
      res.request().method() === "PUT" && res.status() === 409);
    resume.resolve();
    await conflict;
    await page.getByText("已加载服务器上的版本", { exact: true }).waitFor();
    assert.equal(prompts.length, 1);
    assert.match(prompts[0], /放弃本机/);
    assert.equal(await page.getByLabel("选择年度", { exact: true }).filter({ visible: true }).inputValue(), String(YEAR));
    assert.equal(await days.inputValue(), "13.5", "丢弃旧请求不能清掉等待期间新填的月表草稿");
    assert.equal(await page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }))), true);
    assert.ok(await save.isDisabled(), "服务器已还原到不同的出勤值，旧稿需先核对");
    const server = await (await ctx.request.get(ledgerUrl)).json();
    assert.equal(server.year, YEAR + 1);
    assert.deepEqual(server.attendance, snapshot.attendance, "服务器版本不得被草稿回写");
    console.log("  ✔ 实际 409 后采用服务器版本，原年度的 13.5 天新草稿仍可核对，未回写服务器");
  } finally {
    resume.resolve();
    await page.close();
  }
}

async function main() {
  // 本脚本会建测试册、写考勤，只在本机专用临时目录中使用。
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(new URL(BASE).hostname), "测试服务须运行在本机");
  assert.ok(DATA_DIR && isAbsolute(DATA_DIR) && existsSync(DATA_DIR), "DATA_DIR 须指向已创建的临时测试目录");
  const dir = await realpath(DATA_DIR);
  const roots = await Promise.all([tmpdir(), "/tmp"].filter(existsSync).map((root) => realpath(root)));
  assert.ok(roots.some((root) => {
    const path = relative(root, dir);
    return path && !path.startsWith("..") && !isAbsolute(path);
  }), "仅允许系统临时目录下的独立 DATA_DIR");
  await ensureAdmin().catch(() => null);
  await seed();

  const mod = await import(PW);
  const chromium = mod.chromium || mod.default?.chromium;
  const auth = await ensureAdmin();
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addCookies([
    { name: "gongdi_u", value: ADMIN.username, domain: "127.0.0.1", path: "/" },
    { name: "gongdi_t", value: auth.token, domain: "127.0.0.1", path: "/" },
    { name: "gongdi_b", value: auth.bookId || "default", domain: "127.0.0.1", path: "/" },
  ]);
  const target = await ctx.request.get(`${BASE}/api/ledger`);
  assert.equal(target.status(), 200, "目标服务须能读取测试台账");
  assert.equal((await target.json()).people?.[0]?.id, ledger.people[0].id, "目标服务与临时 DATA_DIR 不一致");
  const page = await ctx.newPage();
  const failed = [];
  const ok = (m) => console.log(`  ✔ ${m}`);
  const bad = (m) => {
    console.log(`  ✖ ${m}`);
    failed.push(m);
  };

  async function openDirtyMonth() {
    await page.goto(`${BASE}/attendance`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /1月/ }).first().click();
    const days = page.locator('input[type="number"]').first();
    await days.waitFor({ state: "visible", timeout: 8000 });
    await days.fill("15");
    return days;
  }

  /**
   * 点一下会弹 window.confirm 的东西：**必须先挂 dialog 处理**再点，
   * 否则浏览器在确认框上阻塞渲染，click 永远不返回（超时误报成「没弹」）。
   */
  async function clickWithDialog(locator, decision) {
    let seen = null;
    const onDialog = async (d) => {
      seen = d;
      try {
        await (decision === "accept" ? d.accept() : d.dismiss());
      } catch {}
    };
    page.once("dialog", onDialog);
    await locator.click({ timeout: 8000 }).catch(() => null);
    await sleep(500);
    return seen;
  }

  console.log("F1 手机端未保存拦截：底部导航（390×844）");
  const days = await openDirtyMonth();
  const navHome = page.locator('nav.fixed a[href="/"]').last();
  {
    const dialog = await clickWithDialog(navHome, "dismiss"); // 继续编辑
    if (!dialog) bad("点底部导航「总览」没有弹确认（未保存的改动会被静默丢掉）");
    else {
      ok(`点底部导航弹出了 ${dialog.type()} 确认：${dialog.message().split("\n")[0]}`);
      if (/\/attendance/.test(page.url())) ok("选「继续编辑」留在考勤页");
      else bad(`选「继续编辑」却离开了（现在在 ${page.url()}）`);
      if ((await days.inputValue()) === "15") ok("刚填的出勤天数还在（没被静默丢掉）");
      else bad("离开后填的数字丢了");
    }
  }

  console.log("F1 手机端未保存拦截：选「丢弃并离开」才跳走");
  {
    const dialog = await clickWithDialog(navHome, "accept"); // 丢弃并离开
    if (!dialog) bad("第二次点「总览」没有弹确认");
    else {
      await page.waitForURL((u) => !/\/attendance/.test(u.pathname), { timeout: 8000 }).catch(() => null);
      if (!/\/attendance/.test(page.url())) ok(`选「丢弃并离开」后跳走了（${new URL(page.url()).pathname}）`);
      else bad("选「丢弃并离开」之后还被留在考勤页");
    }
  }

  console.log("F1 附加：浏览器返回");
  {
    // 先经**页内导航**（底部导航）进考勤，才有一段 SPA 历史可回退 ——
    // 直接用 page.goto 打开时，返回是「换文档」，那是 beforeunload 的活（headless 下浏览器自己放行）。
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.locator('nav.fixed a[href="/attendance"]').last().click();
    await page.waitForURL(/attendance/, { timeout: 8000 }).catch(() => null);
    await page.getByRole("button", { name: /1月/ }).first().click();
    const dirtyDays = page.locator('input[type="number"]').first();
    await dirtyDays.waitFor({ state: "visible", timeout: 8000 });
    await dirtyDays.click();
    await dirtyDays.fill("15");
    await sleep(500);
    const d = await (async () => {
      let seen = null;
      page.once("dialog", async (x) => {
        seen = x;
        try {
          await x.dismiss(); // 继续编辑
        } catch {}
      });
      await page.goBack({ timeout: 8000 }).catch(() => null);
      await sleep(700);
      return seen;
    })();
    if (!d) bad("按浏览器返回没有弹确认（整月输入会被静默丢掉）");
    else {
      ok(`浏览器返回弹出了 ${d.type()} 确认`);
      if (/\/attendance/.test(page.url())) ok("选「继续编辑」后仍在考勤页");
      else bad(`选「继续编辑」却离开了（${page.url()}）`);
      if ((await dirtyDays.inputValue()) === "15") ok("返回被拦后填的数字还在");
    }
  }

  console.log("F1 附加：刷新 / 关标签（beforeunload）");
  {
    // 真实 reload 时 Chrome 对 beforeunload 弹窗有「必须先有用户手势」的策略，
    // headless 下常常直接放行（看不到对话框不代表没接线）。所以这里换一种**确定性的查法**：
    // 派发一个可取消的 beforeunload 事件，看有没有人 preventDefault（= 注册了拦截）。
    const probeBeforeUnload = () =>
      page.evaluate(() => {
        const e = new Event("beforeunload", { cancelable: true });
        window.dispatchEvent(e);
        return e.defaultPrevented;
      });
    await page.goto(`${BASE}/attendance`, { waitUntil: "networkidle" });
    const clean = await probeBeforeUnload();
    if (clean) bad("没有未保存改动时也拦刷新（不该拦）");
    else ok("没有未保存改动时不拦刷新");
    await openDirtyMonth();
    await sleep(600); // 等 React 把 dirty 冒上来并登记（fill → onChange → effect → armUnsaved）
    const dirtyBlocked = await probeBeforeUnload();
    if (dirtyBlocked) ok("有未保存改动时 beforeunload 被拦（刷新 / 关标签会问一句）");
    else bad("有未保存改动时刷新不被拦（F5 会静默丢掉整月输入）");
  }

  await checkEditorDrafts(ctx);
  await checkFailedBookChange(ctx);
  await checkPendingSaveRefresh(ctx);
  await checkConflictYearDraft(ctx);
  await browser.close();
  console.log(failed.length ? `\n=== 未通过 ${failed.length} 项 ===` : "\n=== 全部通过 ===");
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error("脚本出错：", e.message);
  process.exit(1);
});
