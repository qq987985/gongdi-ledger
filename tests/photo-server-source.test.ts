import { test } from "node:test";
import assert from "node:assert/strict";
import { bindBookRequest, bookResourceHref, setBookChanging } from "../src/lib/book-request";
import { setNasEnabled } from "../src/lib/nas-flag";
import { getPhoto, listPhotoFlags } from "../src/lib/photos";

// 仅执行服务器分支（fetch mock），不调用任何 DOM / IndexedDB API。
// Node 没有 IndexedDB；错误回落到浏览器缓存会直接令测试失败。
for (const status of [401, 403, 404, 500]) {
  test(`服务器照片返回 ${status} 时不读取本机旧缓存`, async (t) => {
    setNasEnabled(true);
    t.after(() => setNasEnabled(false));
    t.mock.method(globalThis, "fetch", async () => Response.json({ error: "test" }, { status }));
    assert.equal(await getPhoto("张三", "id"), null);
    assert.deepEqual(await listPhotoFlags(["张三"]), {});
  });
}

test("断网或响应损坏时不回落到本机旧照片；空姓名清单不请求服务器", async (t) => {
  setNasEnabled(true);
  t.after(() => setNasEnabled(false));
  const fetchMock = t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  assert.deepEqual(await listPhotoFlags([]), {});
  assert.equal(fetchMock.mock.callCount(), 0);
  assert.equal(await getPhoto("张三", "id"), null);
  assert.deepEqual(await listPhotoFlags(["张三"]), {});
  fetchMock.mock.mockImplementation(async () => new Response("not json"));
  assert.equal(await getPhoto("张三", "id"), null);
  assert.deepEqual(await listPhotoFlags(["张三"]), {});
});

test("服务器正常返回的照片地址和标记保持可用", async (t) => {
  setNasEnabled(true);
  t.after(() => setNasEnabled(false));
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ url: "/api/photo-file?test=1" }));
  assert.equal(await getPhoto("张三", "id"), "/api/photo-file?test=1");
  const flags = { 张三: { id: true, idBack: false, bank: false, ic: false } };
  fetchMock.mock.mockImplementation(async () => Response.json({ flags }));
  assert.deepEqual(await listPhotoFlags(["张三"]), flags);
});

test("照片来源台账切换后，复制和下载都停止，不把错误页当成图片", async (t) => {
  bindBookRequest("u", "a");
  t.after(() => bindBookRequest("", ""));
  const { downloadPhoto, copyPhoto } = await import("../src/lib/photos");
  t.mock.method(globalThis, "fetch", async () => Response.json({ contextChanged: true }, { status: 412 }));
  await assert.rejects(() => downloadPhoto("测试", "ic", "/api/photo-file?sample"), /台账已切换/);
  await assert.rejects(() => copyPhoto("/api/photo-file?sample"), /台账已切换/);
});

test("服务器身份未绑定或正在切换时没有下载链接，本地模式使用普通链接", (t) => {
  t.after(() => { setBookChanging(false); bindBookRequest("", ""); setNasEnabled(false); });
  setNasEnabled(true);
  bindBookRequest("", "");
  assert.equal(bookResourceHref("/api/file/export"), undefined);
  bindBookRequest("u1", "a");
  assert.equal(bookResourceHref("/api/file/export"), "/api/file/export?expectedBook=a&expectedUser=u1");
  setBookChanging(true);
  assert.equal(bookResourceHref("/api/file/export"), undefined);
  setBookChanging(false);
  bindBookRequest("", "");
  setNasEnabled(false);
  assert.equal(bookResourceHref("/api/file/export"), "/api/file/export");
});

test("等待照片响应期间切册，即使又切回原册，迟到的文件也不会开始下载", async (t) => {
  const { downloadPhoto } = await import("../src/lib/photos");
  setNasEnabled(true);
  bindBookRequest("u1", "a");
  t.after(() => { bindBookRequest("", ""); setNasEnabled(false); });
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((done) => { resolve = done; });
  t.mock.method(globalThis, "fetch", () => promise);
  const download = downloadPhoto("测试", "ic", bookResourceHref("/api/photo-file")!);
  setBookChanging(true);
  bindBookRequest("u1", "b");
  bindBookRequest("u1", "a");
  setBookChanging(false);
  resolve(new Response(new Blob(["synthetic"], { type: "image/png" })));
  await assert.rejects(download, /台账已切换/);
});
