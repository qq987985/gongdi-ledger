/** 先用 mobile-print-check.mjs seed 初始化同一临时 DATA_DIR，在本机运行构建产物。
 * DATA_DIR=/tmp/gongdi-insurance.XXXX PORT=... PLAYWRIGHT_CORE=... E2E_CHROME=... node ci/insurance-context-check.mjs
 */
import assert from "node:assert/strict";
import { resolve } from "node:path";

assert.ok(process.env.DATA_DIR && resolve(process.env.DATA_DIR).startsWith("/tmp/gongdi-insurance."), "仅运行于专用临时台账");
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || "playwright-core");
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROME, headless: true });
const ctx = await browser.newContext({ baseURL: `http://127.0.0.1:${process.env.PORT || 4701}`, viewport: { width: 1440, height: 900 } });

async function auth(op, args) {
  const response = await ctx.request.post("/api/auth", { data: { op, ...args } });
  assert.equal(response.status(), 200, await response.text());
}
async function put(data) {
  const current = await ctx.request.get("/api/ledger");
  const response = await ctx.request.put("/api/ledger", { data, headers: { "if-match": current.headers()["x-ledger-revision"] || "" } });
  assert.equal(response.status(), 200, await response.text());
}
async function ledger() { return (await ctx.request.get("/api/ledger")).json(); }
async function account() { return (await ctx.request.get("/api/auth")).json(); }

try {
  await auth((await account()).needSetup ? "setup" : "login", { username: "admin", password: "12345678", name: "合成保险测试" });
  await auth("useBook", { id: "default" });
  const seed = await ledger();
  const policy = { ...seed.insurancePolicies[0], id: "same-policy", policyNo: "A-01", linkedPolicyId: "" };
  const member = { ...seed.insuranceMembers[0], id: "same-member", policyId: policy.id, name: "A册同编号" };
  await put({ ...seed, insurancePolicies: [policy], insuranceMembers: [member] });
  await auth("createBook", { name: "保险草稿隔离" });
  const bookB = (await account()).bookId;
  await put({ ...seed, insurancePolicies: [{ ...policy, policyNo: "B-01" }], insuranceMembers: [{ ...member, name: "B册同编号" }] });
  await auth("useBook", { id: "default" });

  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("/insurance");
  async function switchTo(book, name) {
    await page.getByLabel("当前台账", { exact: true }).filter({ visible: true }).selectOption(book, { force: true });
    await page.getByRole("cell", { name, exact: true }).first().waitFor();
  }
  for (const title of ["编辑保单", "编辑被保人", "替换「A册同编号」"]) {
    const personRow = page.getByRole("row").filter({ hasText: "A册同编号" }).first();
    const edit = title === "编辑保单" ? page.getByRole("button", { name: "编辑", exact: true }).first()
      : personRow.getByRole("button", { name: title === "编辑被保人" ? "编辑" : "替换", exact: true });
    await edit.click();
    const modal = page.locator("div.fixed").filter({ has: page.getByRole("heading", { name: title, exact: true }) }).last();
    await modal.locator("input").first().fill("未提交的 A 册草稿");
    await switchTo(bookB, "B册同编号");
    assert.equal(await modal.count(), 0, `换册后仍能操作旧${title}表单`);
    const saved = await ledger();
    assert.equal(saved.insuranceMembers[0].name, "B册同编号");
    assert.equal(saved.insurancePolicies[0].policyNo, "B-01");
    await switchTo("default", "A册同编号");
  }
  assert.deepEqual(errors, []);
  console.log("通过：编辑保单、编辑参保人、替换成员三个草稿在切册后关闭。同编号的目标册记录完整。");
} finally { await browser.close(); }
