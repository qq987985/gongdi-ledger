import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

// 同一浏览器内的原册与目标册。真实 store、队列和草稿登记，网络及本地存储仅用合成数据。
const memory = new Map<string, string>();
const storage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => { memory.set(key, value); },
  removeItem: (key: string) => { memory.delete(key); },
};
Object.assign(globalThis, { localStorage: storage, window: { localStorage: storage, setTimeout, clearTimeout } });
const sync = await import("../src/lib/nas-sync");
const { useApp } = await import("../src/lib/store");
const { armUnsaved, clearUnsaved } = await import("../src/lib/unsaved");
const { setNasEnabled } = await import("../src/lib/nas-flag");
const { setLedgerGzip } = await import("../src/lib/ledger-gzip-flag");
const { setLivePerms } = await import("../src/lib/perms");

async function fixture(t: TestContext) {
  sync.pauseNasSync();
  sync.dropLocalLedger("重置合成台账");
  memory.clear();
  setLivePerms(["*"]);
  setNasEnabled(true);
  setLedgerGzip(false);
  sync.setCacheOwner("tester", "A");
  await sync.startNasSync();
  sync.resumeNasSync();
  t.after(() => { clearUnsaved(); sync.pauseNasSync(); });
  const requests: string[] = [];
  const server = { book: "A", year: 2027, empty: false, failStatus: false, failSave: false, failLogout: false, wrongBook: false };
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit = {}) => {
    const error = (message: string) => Response.json({ error: message }, { status: 503 });
    if (url === "/api/auth" && init.method === "POST") {
      const { op, id } = JSON.parse(String(init.body));
      requests.push(op);
      if (op === "useBook") server.book = server.wrongBook ? "C" : id;
      if (op === "logout" && server.failLogout) return error("模拟退出失败");
      return Response.json({ ok: true, bookId: server.book });
    }
    if (url === "/api/auth") return server.failStatus ? error("模拟读取身份失败")
      : Response.json({ persist: true, user: { id: "tester" }, bookId: server.book, perms: ["*"] });
    if (url === "/api/ledger" && init.method === "PUT") {
      requests.push("save");
      return server.failSave ? error("模拟保存失败") : Response.json({ ok: true });
    }
    if (url === "/api/ledger") return Response.json(server.empty ? { empty: true }
      : { year: server.year, years: [server.year], people: [{ id: server.book, name: "合成人员" }] });
    throw new Error("未预期的请求");
  });
  await sync.pullNasLedger();
  return { requests, server };
}

test("同册刷新和空册刷新保留正在编辑的年度，切换成功按目标册年度且不回写", async (t) => {
  const { server, requests } = await fixture(t);
  const draft = sync.ledgerDraftIdentitySnapshot();
  armUnsaved({}, "合成月表");
  server.year = 2028;
  await sync.pullNasLedger();
  assert.equal(useApp.getState().year, 2027);
  server.empty = true;
  await sync.pullNasLedger();
  assert.equal(useApp.getState().year, 2027);
  assert.equal(sync.ledgerDraftIdentitySnapshot(), draft);
  server.empty = false;
  assert.deepEqual(await sync.switchBook("B"), { status: "ok", bookId: "B" });
  assert.equal(useApp.getState().year, 2028);
  assert.notEqual(sync.ledgerDraftIdentitySnapshot(), draft);
  assert.deepEqual(requests, ["useBook"]);
});

test("退出前立即保存，拒绝并发切册，退出请求失败不作废草稿", async (t) => {
  const { requests, server } = await fixture(t);
  const draft = sync.ledgerDraftIdentitySnapshot();
  server.failLogout = true;
  useApp.setState({ years: [2027, 2028] });
  const logout = sync.logoutNasAccount();
  assert.equal((await sync.switchBook("B")).status, "failed");
  await assert.rejects(logout, /模拟退出失败/);
  assert.deepEqual(requests, ["save", "logout"]);
  assert.equal(sync.ledgerDraftIdentitySnapshot(), draft);
  assert.notEqual(sync.ledgerIdentitySnapshot(), null);
  server.failLogout = false;
  assert.equal(await sync.logoutNasAccount(), true);
  assert.equal(sync.ledgerIdentitySnapshot(), null);
});

test("删除前无法核对当前册时不发删除请求，未同步的改动放弃前必须确认", async (t) => {
  const { requests, server } = await fixture(t);
  server.failStatus = true;
  assert.equal((await sync.deleteBook("A")).status, "failed");
  assert.deepEqual(requests, []);
  server.failStatus = false;
  server.failSave = true;
  useApp.setState({ years: [2027, 2028] });
  assert.equal(sync.hasPendingLedgerSave(), true, "防抖等待期间也要拦截刷新");
  assert.equal((await sync.deleteBook("B", { ask: () => false })).status, "cancelled");
  assert.deepEqual(requests, ["save"]);
  assert.equal(sync.hasPendingLedgerSave(), true, "保存失败后继续提示");
  server.failSave = false;
  assert.deepEqual(await sync.deleteBook("B"), { status: "ok", bookId: "A" });
  assert.deepEqual(requests, ["save", "save", "deleteBook"]);
  assert.equal(sync.hasPendingLedgerSave(), false, "保存确认后恢复正常刷新");
  assert.deepEqual(useApp.getState().years, [2027, 2028]);
});

test("切册后返回的身份与目标不一致，不展示旧册，也不允许继续写入", async (t) => {
  const { requests, server } = await fixture(t);
  server.wrongBook = true;
  assert.equal((await sync.switchBook("B")).status, "failed");
  assert.equal(sync.currentPullApplied(), false);
  assert.equal(sync.ledgerIdentitySnapshot(), null);
  assert.deepEqual(useApp.getState().people, []);
  await sync.pushNasLedger();
  assert.deepEqual(requests, ["useBook"]);
});
