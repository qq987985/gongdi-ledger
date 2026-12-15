// pnpm run build 后，设置 PLAYWRIGHT_CORE、E2E_CHROME，运行 node ci/self-service-check.mjs。
// 自行启动隔离服务，不连接已有台账。可用 E2E_OUTPUT_DIR 指定截图目录。
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const { chromium } = await import(process.env.PLAYWRIGHT_CORE || "playwright-core");
const out = process.env.E2E_OUTPUT_DIR || "browser-screenshots/self-service";
const data = await mkdtemp(join(tmpdir(), "gongdi-phone-"));
const book = join(data, "books", "default");
const name = "示例甲";
const person = { id: "p1", name, idCard: "00000020000101002X", dailyWage: 9821, team: "示例班" };
const rows = [[2026, 10, 20, 12], [2026, 10, 2.5, 3], [2026, 9, 0, 0], [2026, 8, 24, 16.5], [2025, 12, 19, 8]];
const ledger = {
  schemaVersion: 2, year: 2026, years: [2025, 2026], people: [person],
  attendance: rows.map(([year, month, days, otHours], i) => ({
    id: "r" + i, name, year, month, days, otHours, allowance: days ? 9876 : 0, deduction: 0, remark: "",
  })), payments: [], expenses: [], contracts: [], contractEntries: [], insurancePolicies: [], insuranceMembers: [],
};
const save = () => writeFile(join(book, "ledger.json"), JSON.stringify(ledger));
const probe = createServer();
probe.listen(0, "127.0.0.1");
await once(probe, "listening");
const port = probe.address().port;
const baseURL = "http://127.0.0.1:" + port;
await new Promise(resolve => probe.close(resolve));
let server, browser;
try {
  await mkdir(out, { recursive: true });
  await mkdir(book, { recursive: true });
  await save();
  server = spawn(process.execPath, ["app/server/index.mjs"], { env: {
    ...process.env, HOST: "127.0.0.1", PORT: String(port), DATA_DIR: data, PHOTO_DIR: join(data, "photos"),
  }, stdio: ["ignore", "ignore", "inherit"] });
  for (let i = 0; i < 60; i++) {
    if ((await fetch(baseURL + "/api/auth").catch(() => null))?.ok) break;
    await wait(150);
  }
  assert.equal(server.exitCode, null);
  browser = await chromium.launch({ executablePath: process.env.E2E_CHROME });
  const admin = await browser.newContext({ baseURL, viewport: { width: 1440, height: 960 } });
  const setup = await admin.request.post("/api/auth", { data: { op: "setup", username: "admin", password: randomUUID() } });
  assert.equal(setup.status(), 200);
  const settings = await admin.newPage();
  const errors = [];
  settings.on("pageerror", e => errors.push(e.message));
  settings.on("dialog", d => d.accept());
  settings.setDefaultTimeout(7000);
  const pics = {};
  for (const [kind, label] of Object.entries({ ic: "示例工卡", id: "示例正面", idBack: "示例反面", bank: "排除银行卡" })) {
    const dataUrl = pics[kind] = await settings.evaluate(label => {
      const c = document.createElement("canvas");
      c.width = 660; c.height = 376;
      const g = c.getContext("2d");
      g.fillStyle = "#deecff"; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#205fc4"; g.font = "36px sans-serif"; g.textAlign = "center";
      g.fillText(label, 330, 196);
      return c.toDataURL();
    }, label);
    assert.equal((await admin.request.put("/api/photo", { data: { name, kind, dataUrl } })).status(), 200);
  }
  const anon = await browser.newContext({ baseURL });
  const ask = kind => anon.request.post("/" + kind, { headers: { "x-self-service": "1" }, data: { name, tail: "002x" } });
  for (const kind of ["kq", "ic"]) assert.equal((await ask(kind)).status(), 403);
  assert.equal((await anon.request.get("/api/self-service")).status(), 401);
  assert.equal((await anon.request.post("/ic", { data: { filler: "x".repeat(1025) } })).status(), 413);
  await settings.goto("/settings");
  const panel = settings.getByRole("region", { name: "手机自助查询" });
  const btn = text => panel.getByRole("button", { name: text, exact: true });
  for (const title of ["考勤查询", "证件查询"]) {
    await btn("开启" + title).click();
    await btn("关闭" + title).waitFor();
  }
  for (const [width, height] of [[1440, 960], [375, 667], [390, 844]]) {
    const viewport = { width, height };
    await settings.setViewportSize(viewport);
    assert(await panel.evaluate(x => x.scrollWidth <= x.clientWidth && x.getBoundingClientRect().right <= innerWidth));
    await panel.screenshot({ path: join(out, "settings-" + width + ".png") });
    const ctx = await browser.newContext({ baseURL, viewport, isMobile: width < 500, hasTouch: width < 500 });
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    await page.clock.install();
    page.on("pageerror", e => errors.push(e.message));
    page.on("request", req => {
      if (req.url().startsWith("data:")) return;
      const url = new URL(req.url());
      if (url.origin !== baseURL || url.search || !["/ic", "/kq", "/self-service.css", "/self-service.js"].includes(url.pathname))
        errors.push("额外请求 " + url.pathname);
    });
    const fit = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    for (const kind of ["kq", "ic"]) {
      const path = "/" + kind;
      const response = await page.goto(path);
      assert.match(response.headers()["cache-control"], /no-store/);
      await fit();
      await page.screenshot({ path: join(out, kind + "-form-" + width + ".png") });
      await page.fill("#name", name);
      if (width === 375) {
        await page.fill("#tail", "0000");
        await page.click("#submit");
        await page.locator("#message").waitFor();
        assert.equal(await page.locator("#tail").inputValue(), "");
        assert(await page.locator("#result").isHidden());
      }
      await page.fill("#tail", "002");
      await page.click("#letter");
      const pending = page.waitForResponse(r => r.url() === baseURL + path && r.request().method() === "POST");
      await page.click("#submit");
      const res = await pending;
      assert.equal(res.status(), 200, await page.locator("#message").textContent());
      assert.match(res.headers()["cache-control"], /no-store/);
      const body = await res.json();
      await page.locator("#result").waitFor();
      assert.equal(await page.textContent("#person"), name);
      await fit();
      await page.screenshot({ path: join(out, kind + "-" + width + ".png"), fullPage: true });
      if (kind === "ic") {
        assert.deepEqual(body, { name, ic: pics.ic, id: pics.id, idBack: pics.idBack });
        await page.click("#content img");
        await page.click("#zoom");
        assert(await page.locator("dialog img.large").isVisible());
        await page.click("#close");
      } else {
        assert.deepEqual(body, { name, days: 65.5, otHours: 39.5, months: [
          { year: 2026, month: 10, days: 22.5, otHours: 15 },
          { year: 2026, month: 8, days: 24, otHours: 16.5 },
          { year: 2025, month: 12, days: 19, otHours: 8 },
        ] });
        assert.equal(await page.locator("tbody tr").count(), 3);
        assert.doesNotMatch(await page.innerText("body"), /工资|金额|元|9876|9821/);
      }
      if (width === 390) {
        await page.clock.fastForward(181000);
      } else if (width === 1440) {
        await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
      } else {
        await page.click("#clear");
      }
      assert(await page.locator("form").isVisible());
      assert.equal(await page.inputValue("#name"), "");
      assert.equal(await page.locator("#content").textContent(), "");
      assert(await page.evaluate(() => !localStorage.length && !sessionStorage.length && !document.querySelector("img[src]")));
    }
    await ctx.close();
    console.log(width, "双入口和设置通过");
  }
  person.id = "replacement";
  await save();
  for (const kind of ["kq", "ic"]) assert.equal((await ask(kind)).status(), 403);
  await btn("刷新名单").click();
  await btn("更新授权").first().click();
  await settings.waitForFunction(() => Array.from(document.querySelectorAll("button")).filter(b => b.innerText === "更新授权").length === 1);
  assert.equal((await ask("kq")).status(), 200);
  assert.equal((await ask("ic")).status(), 403);
  for (const title of ["考勤查询", "证件查询"]) {
    await btn("关闭" + title).click();
    await btn("开启" + title).waitFor();
  }
  for (const kind of ["kq", "ic"]) assert.equal((await ask(kind)).status(), 403);
  assert.deepEqual(errors, []);
  console.log("独立授权、同名换人、关闭和字段核对通过");
} finally {
  await browser?.close();
  if (server && server.exitCode === null && server.kill()) await once(server, "exit");
  await rm(data, { recursive: true, force: true });
}
