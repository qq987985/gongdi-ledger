import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { applyUpdate, stageWindowsPackage } from "../src/lib/update/apply";
import { REPO } from "../src/lib/update/consts";
import { checkUpdate } from "../src/lib/update/version";

const assetName = "gongdi-windows.zip";
const releaseApi = `https://api.github.com/repos/${REPO}/releases?per_page=100`;
const download = (tag: string) => `https://github.com/${REPO}/releases/download/${tag}/${assetName}`;
const asset = (tag: string, size = 5000) => ({ name: assetName, state: "uploaded", size, browser_download_url: download(tag) });
const release = (tag: string, assets: unknown[] = [asset(tag)]) => ({ tag_name: tag, assets, body: `更新 ${tag}` });

function portable(t: TestContext, home?: string): void {
  for (const [key, value] of Object.entries({ GONGDI_PORTABLE: "1", GONGDI_HOME: home })) {
    const last = process.env[key];
    t.after(() => { if (last === undefined) delete process.env[key]; else process.env[key] = last; });
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

test("Windows 只查 Release，把版本和有效附件绑定在同一版本", async (t) => {
  portable(t);
  t.mock.method(globalThis, "fetch", async (url: string) => {
    assert.equal(url, releaseApi, "Windows 不读取 main 的 VERSION.txt");
    return Response.json([
      release("v90.0.5", []),
      release("v90.0.4", [asset("v90.0.4", 0)]),
      release("v90.0.3", [{ ...asset("v90.0.3"), browser_download_url: `https://github.com/${REPO}/releases/latest/download/${assetName}` }]),
      { ...release("v90.0.2"), prerelease: true },
      release("v90.0.0"),
      release("v90.0.1"),
    ]);
  });
  const update = await checkUpdate(true);
  assert.equal(update.mode, "windows");
  assert.equal(update.remote, "90.0.1");
  assert.equal(update.url, download("v90.0.1"));
  assert.equal(update.notes, "更新 v90.0.1");
  assert.equal(update.canApply, true);
});

test("Windows 接受既有数字标签，没发布附件时不提供更新地址", async (t) => {
  portable(t);
  let releases = [release("1.8.16")];
  t.mock.method(globalThis, "fetch", async () => Response.json(releases));
  const historical = await checkUpdate(true);
  assert.equal(historical.remote, "1.8.16");
  assert.equal(historical.url, download("1.8.16"));
  releases = [release("v90.0.1", [{ name: "源码.zip", size: 5000 }])];
  const unavailable = await checkUpdate(true);
  assert.equal(unavailable.canApply, false);
  assert.equal(unavailable.url, undefined);
  assert.match(unavailable.hint, /暂无已发布的 Windows 安装包/);
});

test("Windows 官方 API 连接失败时可查询公开镜像，镜像请求不带 GitHub 凭据", async (t) => {
  portable(t);
  const previous = process.env.UPDATE_TOKEN;
  process.env.UPDATE_TOKEN = "fixture-update-token";
  t.after(() => { if (previous === undefined) delete process.env.UPDATE_TOKEN; else process.env.UPDATE_TOKEN = previous; });
  const sources: { url: string; hasCredentials: boolean }[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init?: RequestInit) => {
    sources.push({ url, hasCredentials: new Headers(init?.headers).has("authorization") });
    return url === releaseApi ? new Response(null, { status: 503 }) : Response.json([release("win-v1.8.16")]);
  });
  assert.equal((await checkUpdate(true)).url, download("win-v1.8.16"));
  assert.deepEqual(sources, [
    { url: releaseApi, hasCredentials: true },
    { url: `https://gh-proxy.com/${releaseApi}`, hasCredentials: false },
  ]);
});

function canBuildAndReadZip(): boolean {
  try {
    // Windows tar 和 macOS tar 都基于 libarchive，Ubuntu 上的 GNU tar 不支持 ZIP。
    return /bsdtar|libarchive/i.test(execFileSync("tar", ["--version"], { encoding: "utf8" })) &&
      Boolean(execFileSync("zip", ["-v"], { encoding: "utf8" }));
  } catch { return false; }
}

async function makeZip(dir: string, wrapper = "", version = "1.8.16", appVersion = version): Promise<string> {
  const input = join(dir, "input");
  const root = join(input, wrapper);
  await mkdir(join(root, "app/server"), { recursive: true });
  await writeFile(join(root, "app/server/index.mjs"), "// 合成 Windows 安装包");
  await writeFile(join(root, "VERSION.txt"), `${version}\r\n合成发布`);
  await writeFile(join(root, "app/VERSION.txt"), `${appVersion}\n`);
  const zip = join(dir, `${appVersion}.zip`);
  execFileSync("zip", ["-qr", zip, "."], { cwd: input });
  return zip;
}

test("真实 ZIP：现行根目录、旧版外层目录可预检，app 版本不符拒绝", { skip: !canBuildAndReadZip() && "需要 ZIP 与支持 ZIP 的 bsdtar" }, async () => {
  const dir = await mkdtemp(join(tmpdir(), "gongdi-update-zip-"));
  try {
    for (const wrapper of ["", "Windows解压即用", "历史压缩包"]) {
      const base = await mkdtemp(join(dir, "package-"));
      const zip = await makeZip(base, wrapper);
      const unpack = join(base, "unpacked");
      assert.equal(await stageWindowsPackage(zip, unpack, "1.8.16"), join(unpack, wrapper));
    }
    const conflict = await mkdtemp(join(dir, "different-"));
    const zip = await makeZip(conflict, "", "1.8.16", "1.8.15");
    await assert.rejects(stageWindowsPackage(zip, join(conflict, "unpacked"), "1.8.16"), /包内版本与发布版本 1\.8\.16 不符/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("不匹配的 Windows 下载只重试同一标签，安装目录原样保留", { skip: !canBuildAndReadZip() && "需要 ZIP 与支持 ZIP 的 bsdtar" }, async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "gongdi-update-zip-"));
  portable(t, dir);
  try {
    const bytes = await readFile(await makeZip(dir));
    await writeFile(join(dir, "VERSION.txt"), "1.8.16\n现有安装");
    const tag = "v90.0.1";
    const url = download(tag);
    const downloads: string[] = [];
    t.mock.method(globalThis, "fetch", async (got: string) => {
      if (got === releaseApi) return Response.json([release(tag, [asset(tag, bytes.length)])]);
      downloads.push(got);
      return new Response(new Uint8Array(bytes));
    });
    await checkUpdate(true);
    const updated = await applyUpdate();
    assert.equal(updated.ok, false);
    assert.match(updated.error || "", /版本 90\.0\.1 不符/);
    assert.deepEqual(downloads, [url, `https://gh-proxy.com/${url}`, `https://ghfast.top/${url}`]);
    assert.equal(existsSync(join(dir, "正在更新.bat")), false);
    assert.equal(await readFile(join(dir, "VERSION.txt"), "utf8"), "1.8.16\n现有安装");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
