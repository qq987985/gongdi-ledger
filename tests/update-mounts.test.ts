import { strict as assert } from "node:assert";
import { test } from "node:test";
import { EventEmitter } from "node:events";
import http from "node:http";
import { posix } from "node:path";
import { runInNewContext } from "node:vm";
import { checkVolumeSubpathApi, planUpdateMounts } from "../src/lib/update/mounts";
import { UPDATER_SCRIPT } from "../src/lib/update/updater-script";
import { removePreviousHelper } from "../src/lib/update/docker";
import { HELPER_OWNER } from "../src/lib/update/consts";

const sock = "/var/run/docker.sock";
const socket = { Type: "bind", Source: "/run/docker.sock", Destination: sock, RW: true };
const socketBind = socket.Source + ":" + sock;
const data = { Type: "bind", Source: "/nas/ledger", Destination: "/data", RW: true };
const dataBind = data.Source + ":" + data.Destination;
const volume = { Type: "volume", Name: "existing-volume", Source: "/daemon/private/_data", Destination: "/data", RW: true };
const compose = { Mounts: [data, socket], HostConfig: { Binds: [dataBind, socketBind] } };

test("Compose 短挂载保留原配置；助手按确切来源只挂数据与套接字", () => {
  const p = planUpdateMounts(compose, "/data");
  assert.deepEqual(p.hostConfig.Binds, compose.HostConfig.Binds);
  assert.deepEqual(p.helperMounts, [
    { Type: "bind", Source: data.Source, Target: "/data", ReadOnly: false },
    { Type: "bind", Source: socket.Source, Target: sock, ReadOnly: false },
  ]);
  assert.deepEqual(planUpdateMounts(compose, "/data/book").helperMounts[0],
    { Type: "bind", Source: "/nas/ledger/book", Target: "/data/book", ReadOnly: false });
  assert.throws(() => planUpdateMounts(compose, "/database"), /持久化/);
});

test("长短格式可共存；父卷的子路径、非数据挂载选项和只读标记保留", () => {
  const secret = { Type: "bind", Target: "/config", Source: "/config-src", ReadOnly: true, BindOptions: { Propagation: "rslave" } };
  const parent = { Type: "volume", Source: volume.Name, Target: "/data", VolumeOptions: { NoCopy: true, Subpath: "projects" } };
  const inspect = { Mounts: [volume, socket, { Type: "bind", Destination: secret.Target, Source: secret.Source, RW: false }],
    HostConfig: { Binds: [socketBind], Mounts: [parent, secret] } };
  const before = structuredClone(inspect);
  const p = planUpdateMounts(inspect, "/data/book");
  assert.deepEqual(inspect, before);
  assert.deepEqual(p.hostConfig.Mounts, inspect.HostConfig.Mounts);
  assert.deepEqual(p.helperMounts[0], { Type: "volume", Source: volume.Name, Target: "/data/book", ReadOnly: false, VolumeOptions: { NoCopy: true, Subpath: "projects/book" } });
  assert.equal(p.helperMounts.length, 2);
  for (const api of ["1.42", "", undefined]) assert.throws(() => checkVolumeSubpathApi(p.helperMounts, api), /版本/);
  assert.doesNotThrow(() => checkVolumeSubpathApi(p.helperMounts, "1.45"));
  assert.doesNotThrow(() => checkVolumeSubpathApi(planUpdateMounts(compose, "/data").helperMounts));
});

test("显式及镜像隐式匿名卷按已存在的卷名重挂；只读资料仍只读", () => {
  const make = (host: Parameters<typeof planUpdateMounts>[0]["HostConfig"]) => planUpdateMounts({ Mounts: [volume, socket], HostConfig: host }, "/data");
  for (const host of [{ Binds: [socketBind] }, { Binds: [socketBind], Mounts: [{ Type: "volume", Target: "/data" }] }]) {
    const p = make(host);
    assert.equal(p.hostConfig.Mounts[0].Source, volume.Name);
    assert.equal(p.helperMounts[0].Source, volume.Name);
    assert.equal(p.helperMounts[0].Type, "volume");
  }
  assert.deepEqual(make({ Binds: ["/data", socketBind] }).hostConfig.Binds, [volume.Name + ":/data", socketBind]);
  const readonly = { ...volume, Destination: "/data/old", RW: false };
  const p = planUpdateMounts({ HostConfig: { Binds: [dataBind, "/data/old:ro", socketBind] }, Mounts: [readonly, data, socket] }, "/data");
  assert.ok(p.hostConfig.Binds.includes(volume.Name + ":/data/old:ro"));
  assert.throws(() => planUpdateMounts({ Mounts: [{ ...volume, Name: "" }, socket], HostConfig: { Binds: [socketBind] } }, "/data"), /卷名/);
});

test("独立日志挂载只给助手对应目录，无法持久化或核实的挂载在生成新容器配置前中止", () => {
  const logs = { ...data, Destination: "/data/logs", Source: "/nas/logs" };
  const config = { Binds: [dataBind, socketBind, "/nas/logs:/data/logs"] };
  const inspect = { HostConfig: config, Mounts: [data, socket, logs] };
  assert.deepEqual(planUpdateMounts(inspect, "/data").helperMounts.map((m) => m.Target), ["/data", "/data/logs", sock]);
  assert.throws(() => planUpdateMounts({ ...inspect, Mounts: [data, socket, { ...logs, RW: false }] }, "/data"), /只读/);
  assert.throws(() => planUpdateMounts({ HostConfig: { Binds: [socketBind] }, Mounts: [socket] }, "/data"), /持久化/);
  assert.throws(() => planUpdateMounts({ HostConfig: { Binds: [dataBind] }, Mounts: [data] }, "/data"), /持久化/);
  assert.throws(() => planUpdateMounts({ ...compose, Config: { Env: ["PHOTO_DIR=/separate"] } }, "/data"), /持久化/);
  assert.throws(() => planUpdateMounts({ ...compose, HostConfig: { ...compose.HostConfig, Tmpfs: { "/data/books": "rw" } } }, "/data"), /持久化/);
  assert.throws(() => planUpdateMounts({ ...compose, HostConfig: { ...compose.HostConfig, VolumesFrom: ["elsewhere"] } }, "/data"), /继承/);
  assert.throws(() => planUpdateMounts({ ...compose, HostConfig: { ...compose.HostConfig, AutoRemove: true } }, "/data"), /回滚/);
});

// 在内存中执行实际随镜像启动的 Node 脚本，Docker 请求仅写入本测试的调用清单。
async function simulate(mode: "ok" | "different" | "nested" | "stale" | "helper" | "logs" |
  "stillRunning" | "stopReplyLost" | "renameFailed" | "cannotRemove" | "nameBusy") {
  const calls: string[] = [];
  const messages: string[] = [];
  const proof = JSON.stringify({ proof: "current-job-only" });
  const makeResponse = (route: string) => {
    if (route.includes("create?")) return { Id: "new" };
    if (route.endsWith("/old/json")) return { ...compose, Name: "/ledger",
      State: { Running: mode !== "stopReplyLost", Status: mode === "stopReplyLost" ? "exited" : "running" } };
    if (route.endsWith("/new/json")) {
      const points = mode === "nested" ? [...compose.Mounts, { ...data, Destination: "/data/books" }] : [...compose.Mounts];
      if (mode === "different") points[0] = { ...data, Source: "/another/location" };
      return { ...compose, Mounts: points, State: { Running: true, Health: { Status: "healthy" } } };
    }
    if (route.includes("/archive?")) return Buffer.concat([Buffer.alloc(512), Buffer.from(mode === "stale" ? "previous" : proof), Buffer.alloc(1024)]);
    return {};
  };
  const http = { request(options: { path: string; method: string }, send: (res: EventEmitter & { statusCode?: number }) => void) {
    const req = Object.assign(new EventEmitter(), { write() {}, end() {
      calls.push(options.method + " " + options.path);
      const failed = (["stillRunning", "stopReplyLost"].includes(mode) && options.path.includes("/old/stop")) ||
        (["renameFailed", "cannotRemove"].includes(mode) && options.path.includes("/new/rename")) ||
        (mode === "cannotRemove" && options.method === "DELETE" && options.path.includes("/new?")) ||
        (mode === "nameBusy" && options.path.includes("/create?"));
      const res = Object.assign(new EventEmitter(), { statusCode: failed ? 409 : 200 });
      send(res);
      const raw = makeResponse(options.path);
      res.emit("data", Buffer.isBuffer(raw) ? raw : Buffer.from(JSON.stringify(raw)));
      res.emit("end");
    } });
    return req;
  } };
  const fs = { readFileSync: () => mode === "helper" ? "wrong" : proof, mkdirSync() {}, unlinkSync() {}, writeFileSync() {},
    appendFileSync() { if (mode === "logs") throw new Error("日志不可写"); } };
  let exit = 0;
  await runInNewContext(UPDATER_SCRIPT, {
    Buffer, require: (id: string) => ({ "node:fs": fs, "node:http": http, "node:path": posix })[id],
    console: { log: (line: string) => messages.push(line) }, setTimeout: (cb: () => void) => cb(),
    process: { env: { DATA_DIR: "/data", GONGDI_JOB: JSON.stringify({ oldId: "old", name: "ledger", roots: ["/data"], create: { Image: "candidate" }, proof: "current-job-only" }) }, exit: (code: number) => { exit = code; } },
  });
  return { calls, messages, exit };
}

test("真实内联脚本先核对候选挂载和标记，再停旧容器；错误仅清理候选且保留数据卷", async () => {
  const pass = await simulate("ok");
  assert.equal(pass.exit, 0);
  const check = pass.calls.findIndex((c) => c.includes("/archive?"));
  const stop = pass.calls.indexOf("POST /containers/old/stop?t=12");
  assert.ok(check > 0 && stop > check);
  assert.ok(pass.messages.some((m) => m.includes("更新成功")));
  for (const mode of ["different", "nested", "stale", "helper", "logs"] as const) {
    const failed = await simulate(mode);
    assert.equal(failed.exit, 1, mode);
    assert.ok(!failed.calls.some((c) => c.includes("/old/stop") || c.startsWith("DELETE /containers/old") || c.includes("/new/start")), mode);
    if (mode === "helper" || mode === "logs") assert.equal(failed.calls.length, 0);
    else assert.ok(failed.calls.includes("DELETE /containers/new?force=true"));
    assert.ok(failed.messages.some((m) => m.includes("更新失败")));
  }
});

test("候选名冲突保留原容器；停旧失败仅在确认旧进程退出后继续", async () => {
  const nameConflict = await simulate("nameBusy");
  assert.equal(nameConflict.exit, 1);
  assert.deepEqual(nameConflict.calls, ["POST /containers/create?name=ledger-next-current-job-only"]);
  const stillRunning = await simulate("stillRunning");
  assert.equal(stillRunning.exit, 1);
  assert.deepEqual(stillRunning.calls.slice(-3), [
    "POST /containers/old/stop?t=12", "GET /containers/old/json", "DELETE /containers/new",
  ]);
  const replyLost = await simulate("stopReplyLost");
  assert.equal(replyLost.exit, 0);
  assert.ok(replyLost.calls.includes("POST /containers/new/start"));
});

test("正式名接管失败时先移除候选、再恢复原名和旧进程；无法确认候选移除时阻止双写", async () => {
  const failed = await simulate("renameFailed");
  assert.equal(failed.exit, 1);
  assert.ok(!failed.calls.includes("DELETE /containers/old"));
  assert.deepEqual(failed.calls.slice(-3), ["DELETE /containers/new?force=true", "POST /containers/old/rename?name=ledger", "POST /containers/old/start"]);
  assert.ok(failed.messages.some((m) => m.includes("已回滚到原容器")));
  const unresolved = await simulate("cannotRemove");
  assert.equal(unresolved.exit, 1);
  assert.ok(!unresolved.calls.includes("POST /containers/old/start"));
  assert.ok(unresolved.messages.some((m) => m.includes("无法确认候选容器已移除")));
});

test("固定名助手仅清理本部署已退出实例，识别上版任务，重名或活动时阻止替换", async (t) => {
  const owner = "attendance";
  const oldJob = JSON.stringify({ name: owner, oldId: "c".repeat(64), create: { Image: "candidate" } });
  const legacy = { Image: "candidate", Cmd: ["node", "-e", "process.env.GONGDI_JOB; '.gondi-next.json';"], Env: ["GONGDI_JOB=" + oldJob] };
  const labeled = { ...legacy, Labels: { [HELPER_OWNER]: owner } };
  const exited = { Status: "exited", Running: false };
  const fixture = { Name: "/gongdi-updater", Id: "d".repeat(64), State: exited, Config: legacy };
  let inspect: unknown = fixture;
  const calls: string[] = [];
  t.mock.method(http, "request", (options: { method: string; path: string }, send: (res: EventEmitter) => void) => {
    calls.push(options.method + " " + options.path);
    return Object.assign(new EventEmitter(), { end() {
      const res = Object.assign(new EventEmitter(), { statusCode: inspect ? 200 : 404 });
      send(res);
      res.emit("data", Buffer.from(JSON.stringify(inspect)));
      res.emit("end");
    } });
  });
  for (const config of [legacy, labeled]) {
    inspect = { ...fixture, Config: config };
    await removePreviousHelper(owner);
    assert.equal(calls.at(-1), "DELETE /containers/" + fixture.Id);
  }
  for (const config of [{}, { ...labeled, Labels: { [HELPER_OWNER]: "other" } }, { ...legacy, Image: "foreign" }]) {
    inspect = { ...fixture, Config: config };
    await assert.rejects(removePreviousHelper(owner), /其他容器/);
    assert.equal(calls.at(-1), "GET /containers/gongdi-updater/json");
  }
  for (const state of [{ Status: "created", Running: false }, { Status: "running", Running: true }]) {
    inspect = { ...fixture, State: state };
    await assert.rejects(removePreviousHelper(owner), /已有更新助手/);
    assert.equal(calls.at(-1), "GET /containers/gongdi-updater/json");
  }
  inspect = null;
  await removePreviousHelper(owner);
  assert.equal(calls.at(-1), "GET /containers/gongdi-updater/json");
});
