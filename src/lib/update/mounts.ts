// Docker 的 HostConfig 是创建配置；顶层 Mounts 才能确认宿主绑定或匿名卷实际接到了哪里。
import { posix } from "node:path";
import { SOCK } from "./consts";

type MountSpec = {
  Type: string; Source?: string; Target: string; ReadOnly?: boolean;
  VolumeOptions?: { Subpath?: string; NoCopy?: boolean; [key: string]: unknown };
  [key: string]: unknown;
};
type Point = { Type: string; Source?: string; Name?: string; Destination: string; RW: boolean };
interface InspectMounts {
  Mounts?: Point[];
  HostConfig?: { Binds?: string[] | null; Mounts?: MountSpec[] | null; VolumesFrom?: string[] | null; Tmpfs?: Record<string, string> | null; AutoRemove?: boolean; [key: string]: unknown };
  Config?: { Env?: string[] };
}

function contains(root: string, path: string) {
  return root === path || path.startsWith(root.endsWith("/") ? root : root + "/");
}

function absolute(path: string) {
  if (!posix.isAbsolute(path) || path.split("/").includes("..")) throw new Error("更新需要可核对的容器绝对挂载路径");
  return posix.resolve(path);
}

function bindParts(bind: string) {
  const fields = bind.split(":");
  if (fields.length === 1 || (fields.length === 2 && !fields[1].startsWith("/")))
    return { source: "", target: absolute(fields[0]), mode: fields[1] || "" };
  if (fields.length > 3 || !fields[0]) throw new Error("无法核对现有 Docker 短格式挂载，请检查容器配置");
  return { source: fields[0], target: absolute(fields[1]), mode: fields[2] || "" };
}

export function planUpdateMounts(inspect: InspectMounts, dataPath: string) {
  const host = inspect.HostConfig || {};
  if (host.AutoRemove || host.VolumesFrom?.length)
    throw new Error("当前容器设置了自动删除或继承其他容器的挂载，一键更新无法保证回滚，请使用原部署配置更新");
  const points = new Map<string, Point>();
  for (const p of inspect.Mounts || []) {
    const target = absolute(p.Destination);
    if (points.has(target)) throw new Error("同一目录存在多个挂载，无法核对数据来源");
    points.set(target, p);
  }
  for (const path of Object.keys(host.Tmpfs || {})) {
    const target = absolute(path);
    if (points.has(target) && points.get(target)?.Type !== "tmpfs") throw new Error("临时挂载遮挡了原容器目录");
    points.set(target, { Type: "tmpfs", Destination: target, RW: true });
  }
  const mounts: MountSpec[] = [];
  const configured = new Set<string>();
  function configuredPoint(target: string) {
    if (configured.has(target)) throw new Error("容器挂载配置重复，已暂停更新");
    configured.add(target);
    const point = points.get(target);
    if (!point) throw new Error("挂载配置与 Docker 实际挂载不一致，已暂停更新");
    return point;
  }
  function volumeName(point: Point) {
    if (!point.Name) throw new Error("Docker 未返回原数据卷名称，已暂停更新以免接入空卷");
    return point.Name;
  }
  const binds = (host.Binds || []).map((entry) => {
    const { source, target, mode } = bindParts(entry);
    const p = configuredPoint(target);
    if (p.Type === "volume") {
      const name = volumeName(p);
      if (!source) return [name, target, ...(mode ? [mode] : [])].join(":");
      if (source !== name) throw new Error("配置的卷名与原数据卷不一致");
    } else if (p.Type !== "bind" || source !== p.Source) throw new Error("无法核对现有绑定挂载的实际来源");
    return entry;
  });
  for (const original of host.Mounts || []) {
    const target = absolute(original.Target);
    if (original.Type === "tmpfs" && !points.has(target)) points.set(target, { Type: "tmpfs", Destination: target, RW: true });
    const p = configuredPoint(target);
    if (original.Type !== p.Type) throw new Error("Docker 挂载类型与配置不一致");
    if (p.Type === "volume") {
      const name = volumeName(p);
      if (original.Source && original.Source !== name) throw new Error("长格式挂载与实际卷名不一致");
      mounts.push({ ...original, Source: name });
    } else {
      if (p.Type === "bind" && original.Source !== p.Source) throw new Error("长格式绑定挂载与实际来源不一致");
      mounts.push({ ...original });
    }
  }
  for (const [target, p] of points) {
    if (configured.has(target)) continue;
    // 镜像 VOLUME 的匿名卷可能只存在于运行时 Mounts，必须按实际卷名重挂。
    if (p.Type === "volume") mounts.push({ Type: "volume", Source: volumeName(p), Target: target, ReadOnly: !p.RW, VolumeOptions: { NoCopy: true } });
    else if (p.Type !== "tmpfs") throw new Error("存在无法从原容器配置还原的挂载，已暂停更新");
  }
  const root = absolute(dataPath);
  if (root === "/") throw new Error("DATA_DIR 不能是容器根目录");
  const roots = [root];
  for (const item of inspect.Config?.Env || []) {
    const m = /^(PHOTO_DIR|PHOTO_ID_DIR|PHOTO_BANK_DIR|PHOTO_IC_DIR)=(.+)$/.exec(item);
    if (m && m[2].trim()) roots.push(absolute(m[2].trim()));
  }
  function backing(path: string, writable: boolean) {
    const match = [...points.entries()].filter(([target]) => contains(target, path)).sort(([a], [b]) => b.length - a.length)[0];
    if (!match || !["bind", "volume"].includes(match[1].Type))
      throw new Error(path + " 没有可核对的持久化挂载。请先备份资料并将此目录迁入持久化卷，再更新");
    if (typeof match[1].RW !== "boolean") throw new Error("Docker 未返回挂载的读写状态");
    if (writable && !match[1].RW) throw new Error(path + " 是只读挂载，无法写入更新记录");
    return match;
  }
  for (const path of roots) backing(path, path === root);
  for (const [target] of points) if (roots.some((path) => contains(path, target))) backing(target, false);
  for (const name of [".gondi-next.json", ".gondi-update-error.txt", ".gondi-updater.cjs"]) {
    if (points.has(posix.join(root, name))) throw new Error("更新标记有独立文件挂载，无法核实原数据目录");
  }
  const helperMounts: MountSpec[] = [];
  function helperMount(path: string, writable: boolean) {
    const [target, p] = backing(path, writable);
    const suffix = posix.relative(target, path);
    const m: MountSpec = { Type: p.Type, Target: path, ReadOnly: !p.RW };
    if (p.Type === "bind") {
      if (!p.Source) throw new Error("Docker 未返回绑定挂载的来源");
      m.Source = posix.join(absolute(p.Source), suffix);
    } else {
      m.Source = volumeName(p);
      const original = mounts.find((mount) => absolute(mount.Target) === target);
      const subpath = original?.VolumeOptions?.Subpath || "";
      if (posix.isAbsolute(subpath) || subpath.split("/").includes("..")) throw new Error("无法核对数据卷子目录");
      const subdir = posix.join(subpath, suffix);
      m.VolumeOptions = { NoCopy: true, ...(subdir !== "." ? { Subpath: subdir } : {}) };
    }
    helperMounts.push(m);
  }
  helperMount(root, true);
  const logs = posix.join(root, "logs");
  if (backing(logs, true)[0] !== backing(root, true)[0]) helperMount(logs, true);
  for (const [target] of points) {
    if (contains(logs, target) && target !== logs) throw new Error("更新日志有独立文件挂载，无法核实助手写入位置");
  }
  const [, socket] = backing(SOCK, false);
  if (socket.Type !== "bind") throw new Error("Docker 套接字必须来自可核对的绑定挂载");
  helperMount(SOCK, false);
  if (new Set(helperMounts.map((m) => m.Target)).size !== helperMounts.length) throw new Error("更新数据与套接字路径重复");
  return { hostConfig: { ...host, Binds: binds, Mounts: mounts }, helperMounts, roots };
}


// Docker Engine API 1.45 起才会执行 VolumeOptions.Subpath，老版本可能忽略未知字段。
export function checkVolumeSubpathApi(mounts: MountSpec[], apiVersion?: string) {
  if (!mounts.some((mount) => mount.VolumeOptions?.Subpath)) return;
  const version = /^(\d+)\.(\d+)$/.exec(apiVersion || "");
  if (!version || (+version[1] === 1 ? +version[2] < 45 : +version[1] < 2))
    throw new Error("当前 Docker 版本无法核实卷的子目录挂载，请升级 Docker 或按原部署配置更新");
}
