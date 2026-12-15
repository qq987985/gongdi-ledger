import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = await mkdtemp(join(tmpdir(), "gongdi-self-service-"));
process.env.DATA_DIR = root;
process.env.PHOTO_DIR = join(root, "photos");
after(() => rm(root, { recursive: true, force: true }));
registerHooks({
  resolve(id, ctx, next) {
    if (id.startsWith("~/")) return next(new URL("../src/" + id.slice(2) + ".ts", import.meta.url).href, ctx);
    return next(id, ctx);
  },
});
const { handleAuthPost } = await import("../src/lib/accounts.server");
const { savePhoto, readBookCredentials } = await import("../src/lib/assets.server");
const { runWithBook } = await import("../src/lib/paths.server");
type Handler = (ctx: { request: Request }) => Promise<Response>;
const settings = (await import("../src/routes/api/self-service")).Route.options.server!.handlers as unknown as Record<string, Handler>;
const ic = (await import("../src/routes/ic")).Route.options.server!.handlers as unknown as { POST: Handler };
const kq = (await import("../src/routes/kq")).Route.options.server!.handlers as unknown as { POST: Handler };

const url = "https://example.test:8088";
const headers = { "content-type": "application/json", "x-self-service": "1", host: "local:8080", origin: url,
  "x-forwarded-host": "example.test:8088", "sec-fetch-site": "same-origin" };
const auth = (data: object, cookie = "") => handleAuthPost(new Request(url + "/api/auth", {
  method: "POST", headers: { cookie, "content-type": "application/json" }, body: JSON.stringify(data),
}));
const cookies = (response: Response) => response.headers.getSetCookie().map(s => s.split(";")[0]).join("; ");
const admin = cookies(await auth({ op: "setup", username: "admin", password: randomUUID() }));
const name = "测试甲";
const person = { name, id: "first", idCard: "00000020000101230x", dailyWage: 535 };
const ask = (kind: "ic" | "kq", data: object = { name, tail: "230X" }, extra: Record<string, string> = {}) =>
  (kind === "ic" ? ic : kq).POST({ request: new Request(url + "/" + kind, {
    method: "POST", headers: { ...headers, ...extra }, body: JSON.stringify(data),
  }) });
const access = { cookie: admin, "x-expected-user": "admin", "x-expected-book": "default" };
const manage = (input?: object, extra: Record<string, string> = {}) => {
  const request = new Request(url + "/api/self-service", { headers: { ...headers, ...access, ...extra },
    method: input ? "PUT" : "GET", body: JSON.stringify(input) });
  return settings[request.method]({ request });
};
const state = async () => {
  const result = await manage();
  assert.equal(result.status, 200);
  return await result.json();
};
const book = join(root, "books", "default");
const audit = join(book, "audit.json");
const config = join(root, "accounts", "self-service.json");
const ledger = join(book, "ledger.json");
const row = { name, year: 2026, month: 1, days: "0.1", otHours: "1.1", remark: "不可返回", allowance: 8888 };
const save = (people: object[]) => writeFile(ledger, JSON.stringify({
  people, attendance: [row, { ...row, days: 0.2, otHours: 0.2 }, { ...row, name: "其他人" },
    { ...row, year: 2025, month: 12, days: -1, otHours: 3 }, { ...row, month: 13 },
    { name, year: 2026, month: 3, days: 0, otHours: 0 }],
}));
const png = "data:image/png;base64,YWJj";

async function openBoth(extra: object[] = []) {
  await save([person, ...extra]);
  for (const kind of ["ic", "kq"]) {
    const { stamp, revision } = await state();
    assert.equal((await manage({ kind, stamp, revision, enabled: true })).status, 200);
  }
}

test("手机查询管理先验身份、台账、同源，拒绝普通成员和未登录请求", async () => {
  const user = { username: "member", password: randomUUID() };
  assert.equal((await auth({ ...user, op: "createUser", perms: "*" }, admin)).status, 200);
  const member = await auth({ ...user, op: "login" });
  const cookie = cookies(member);
  const userId = (await member.json()).user.id;
  for (const [code, extra] of [
    [401, { cookie: "" }], [403, { cookie, "x-expected-user": userId }], [412, { "x-expected-book": "wrong" }],
    [403, { origin: "https://outside.test" }], [403, { "x-self-service": "" }],
  ] as const) {
    const request = new Request(url + "/api/self-service", { method: "PUT", headers: { ...headers, ...access, ...extra }, body: "x".repeat(4096) });
    assert.equal((await settings.PUT({ request })).status, code);
    assert.equal(request.bodyUsed, false);
  }
  assert.equal((await manage(undefined, { cookie, "x-expected-user": userId })).status, 403);
});

test("独立开关、授权名单、跨年汇总及拒绝同名和同名换人", async () => {
  await save([person, { id: "short", name: "缺证", idCard: "230X" }]);
  const initial = await state();
  assert.equal(initial.eligible, 1);
  for (const kind of ["ic", "kq"] as const) assert.equal((await ask(kind)).status, 403);
  const input = { ...initial, kind: "kq", enabled: true };
  assert.equal((await manage({ ...input, stamp: "旧名单" })).status, 409);
  const pair = await Promise.all([manage(input), manage(input)]);
  assert.deepEqual(pair.map(r => r.status).sort(), [200, 409]);
  assert.equal((await ask("ic")).status, 403);
  assert.equal((await ask("kq", { name, tail: "230x" }, { origin: "https://outside.test" })).status, 403);
  assert.equal((await ask("kq", { name, tail: "230x" }, { "content-length": "2048" })).status, 413);
  assert.equal((await ask("kq", { name, filler: "字".repeat(600) }, { "content-length": "1" })).status, 413);
  assert.equal((await ask("kq", { name, tail: "23" })).status, 400);
  const wrong = await ask("kq", { name, tail: "0000" });
  assert.equal(wrong.status, 403);
  assert.deepEqual(await wrong.json(), await (await ask("kq", { name: "缺证", tail: "230X" })).json());
  const ok = await ask("kq", { name: " 测试甲 ", tail: "230x" });
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get("cache-control")!, /no-store/);
  assert.deepEqual(await ok.json(), { name, days: -0.7, otHours: 4.3, months: [
    { year: 2026, month: 1, days: 0.3, otHours: 1.3 },
    { year: 2025, month: 12, days: -1, otHours: 3 },
  ] });
  await save([person, { ...person, id: "other", name: " 测试甲", idCard: "000000200001010001" }]);
  assert.equal((await ask("kq")).status, 403);
  await save([{ ...person, id: "new" }]);
  assert.equal((await ask("kq")).status, 403);
  assert.equal((await state()).kq.changed, true);
  await save([person]);
  assert.equal((await manage({ ...await state(), kind: "ic", enabled: true })).status, 200);
  await savePhoto(name, "id", png);
  await savePhoto(name, "bank", png);
  assert.deepEqual(await (await ask("ic")).json(), { name, ic: null, id: png, idBack: null });
  for (const path of [config, audit]) assert.doesNotMatch(await readFile(path, "utf8"), /测试甲|00000020000101230|不可返回|base64/);
});

test("证件只读本册，排除旧共享目录、近似姓名、多份候选和跨册切换", async () => {
  await openBoth();
  const shared = join(root, "photos", "ic");
  await mkdir(shared, { recursive: true });
  await writeFile(join(shared, name + ".png"), "old");
  const created = await auth({ op: "createBook", name: "独立册" }, admin);
  const other = (await created.json()).bookId;
  await runWithBook(other, () => savePhoto(name, "ic", png));
  assert.equal((await manage({ ...await state(), kind: "ic", enabled: false },
    { cookie: cookies(created), "x-expected-book": other })).status, 409);
  await savePhoto(name + "乙", "ic", png);
  assert.equal((await (await ask("ic", { name, tail: "230X", book: other }, { cookie: cookies(created), "x-book": other })).json()).ic, null);
  await savePhoto(name, "ic", png);
  assert.equal((await readBookCredentials(name, [name]))?.ic, png);
  assert.equal(await readBookCredentials(name, [name, "测试·甲"]), null);
  await writeFile(join(root, "photos", "default", "ic", name + ".jpg"), "duplicate");
  assert.equal((await readBookCredentials(name, [name]))?.ic, null);
});

test("两个入口共用同一姓名的失败次数", async () => {
  await openBoth([{ id: "second", name: "测试乙", idCard: "000000200001010023" }]);
  assert.deepEqual(await (await ask("kq", { name: "测试乙", tail: "0023" })).json(),
    { name: "测试乙", months: [], days: 0, otHours: 0 });
  for (let i = 0; i < 5; i++) {
    assert.equal((await ask(i % 2 ? "ic" : "kq", { name: " 测试乙", tail: "9999" })).status, 403);
  }
  for (const kind of ["ic", "kq"] as const) assert.equal((await ask(kind, { name: "测试乙", tail: "0023" })).status, 429);
  assert.equal((await ask("kq")).status, 200);
});

test("授权与关闭遇到审计异常时的处理，损坏配置不覆盖", async () => {
  await openBoth();
  await writeFile(audit, "{");
  assert.equal((await ask("kq")).status, 503);
  assert.equal((await manage({ ...await state(), kind: "ic", enabled: false })).status, 503);
  assert.equal((await state()).ic, null);
  assert.equal((await manage({ ...await state(), kind: "ic", enabled: true })).status, 503);
  assert.equal((await state()).ic, null);
  assert.equal(await readFile(audit, "utf8"), "{");
  await writeFile(config, "{");
  assert.equal((await manage({ kind: "ic", enabled: true })).status, 503);
  assert.equal((await ask("ic")).status, 503);
  assert.equal(await readFile(config, "utf8"), "{");
});
