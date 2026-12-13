import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { r as copyText } from "./utils-ByBPGW40.js";
import { s as round2 } from "./wage-Bs1wF8aN.js";
import { E as captureResourceRead, S as bookFetch, T as captureBookRequest, g as logOp, j as nasEnabled, v as toast, y as BOOK_CHANGED_MSG } from "./audit-diff-Be8toFei.js";
import { f as ledgerIdentitySnapshot, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
import { t as createLucideIcon } from "./createLucideIcon-BKHD-DYP.js";
import { t as Copy } from "./copy-CqeeOggW.js";
import { n as Download, t as X } from "./x-BGQnMzb4.js";
import { t as Trash } from "./trash-BFn0RupE.js";
import { t as Button } from "./button-CLvf1Swa.js";
import { t as downloadBlob } from "./download-CLyw1Mxn.js";
var Eye = createLucideIcon("eye", [["path", {
	d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
	key: "1nclc0"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]);
var Pencil = createLucideIcon("pencil", [["path", {
	d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
	key: "1a8usu"
}], ["path", {
	d: "m15 5 4 4",
	key: "1mk7zo"
}]]);
function previewKindOf(name, mime = "") {
	const type = mime.split(";")[0].trim().toLowerCase();
	if (type) {
		if ([
			"image/jpeg",
			"image/png",
			"image/webp",
			"image/bmp",
			"image/gif"
		].includes(type)) return "image";
		return type === "application/pdf" ? "pdf" : "other";
	}
	const ext = (name.split(".").pop() || "").toLowerCase();
	if ([
		"jpg",
		"jpeg",
		"png",
		"webp",
		"bmp",
		"gif"
	].includes(ext)) return "image";
	return "other";
}
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function PreviewModal({ target, onClose }) {
	const dialogRef = import_react.useRef(null);
	import_react.useEffect(() => {
		if (!target) return;
		const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		dialogRef.current?.querySelector("[data-preview-close]")?.focus();
		return () => {
			if (previous?.isConnected) previous.focus();
		};
	}, [target]);
	import_react.useEffect(() => {
		if (!target) return;
		const onKey = (e) => {
			if (e.key === "Escape") onClose();
			if (e.key !== "Tab") return;
			const controls = dialogRef.current?.querySelectorAll("button, iframe, [tabindex='0']");
			if (!controls?.length) return;
			const first = controls[0];
			const last = controls[controls.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [target, onClose]);
	if (!target) return null;
	const stop = (e) => e.stopPropagation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: dialogRef,
		"data-modal": "preview",
		className: "fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/70 p-3",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `预览：${target.name}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-2 flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 text-white",
				onClick: stop,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "min-w-0 flex-1 truncate text-sm",
					title: target.name,
					children: target.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex shrink-0 gap-2",
					children: [target.download ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						type: "button",
						onClick: target.download,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 size-3" }), " 下载"]
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						"data-preview-close": true,
						size: "sm",
						variant: "outline",
						type: "button",
						onClick: onClose,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "mr-1 size-3" }), " 关闭（Esc）"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-h-[85vh] w-full max-w-5xl overflow-auto rounded-lg border border-line bg-surface",
				onClick: stop,
				children: target.kind === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: target.url,
					alt: target.name,
					className: "mx-auto max-h-[82vh] object-contain"
				}) : target.kind === "pdf" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
					src: target.url,
					title: target.name,
					className: "h-[82vh] w-full border-0"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-sm text-muted",
					children: "这类文件不能在页面里直接预览（Excel、Word 等），请点上面的「下载」用本机软件打开。"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-white/70",
				children: "点空白处或按 Esc 关闭"
			})
		]
	});
}
var DB_NAME = "gongdi-docs";
var STORE = "docs";
const DOC_KIND_LABEL = {
	report: "报量单",
	invoice: "电子发票",
	receipt: "收款回单",
	attendance: "考勤影像",
	contract: "合同扫描件",
	expense: "报销凭证",
	payout: "报销打款",
	insurance: "保险合同"
};
function openDb() {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, 1);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}
function key(id, kind) {
	return `${kind}::${id}`;
}
async function idbGet(id, kind) {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key(id, kind));
		req.onsuccess = () => resolve(req.result || null);
		req.onerror = () => reject(req.error);
	});
}
async function idbSet(id, kind, blob, fileName) {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE, "readwrite");
		tx.objectStore(STORE).put({
			blob,
			fileName
		}, key(id, kind));
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
}
async function idbDel(id, kind) {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE, "readwrite");
		tx.objectStore(STORE).delete(key(id, kind));
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
}
async function setDoc(id, kind, file, opts) {
	if (file.size === 0) throw new Error("文件为空，请选择有内容的文件");
	if (!nasEnabled()) {
		await idbSet(id, kind, file, file.name);
		return file.name;
	}
	const scope = ledgerIdentitySnapshot();
	if (scope === null) throw new Error("台账正在切换或读取，请稍后上传。");
	const body = new FormData();
	body.set("id", id);
	body.set("kind", kind);
	body.set("file", file, file.name);
	if (opts && opts.replace) body.set("replace", "1");
	const request = opts?.request ?? captureBookRequest();
	const res = await request("/api/doc", {
		method: "PUT",
		credentials: "include",
		body
	});
	if (res.status === 412) throw new Error(BOOK_CHANGED_MSG);
	if (!res.ok) throw new Error(`文件上传失败（${res.status}）`);
	let name = file.name;
	try {
		const j = await res.json();
		if (j?.fileName) name = j.fileName;
	} catch {}
	logOp(opts?.replace ? "更换影像" : "上传影像", `${DOC_KIND_LABEL[kind] || kind} ${name}`, "影像资料", request);
	if (scope !== ledgerIdentitySnapshot()) throw new Error("台账已变化，上传结果没有关联到当前台账。");
	return name;
}
async function removeDoc(id, kind) {
	if (!nasEnabled()) {
		await idbDel(id, kind);
		return;
	}
	const scope = ledgerIdentitySnapshot();
	if (scope === null) throw new Error("台账正在切换或读取，请稍后删除。");
	const request = captureBookRequest();
	const res = await request(`/api/doc?id=${encodeURIComponent(id)}&kind=${kind}`, {
		method: "DELETE",
		credentials: "include"
	});
	if (res.status === 412) throw new Error(BOOK_CHANGED_MSG);
	if (!res.ok) throw new Error(`文件删除失败（${res.status}）`);
	logOp("删除影像", `${DOC_KIND_LABEL[kind] || kind} ${id}`, "影像资料", request);
	if (scope !== ledgerIdentitySnapshot()) throw new Error("台账已变化，删除结果没有应用到当前台账。");
}
async function getDocBlob(id, kind, fileName) {
	try {
		const check = captureResourceRead();
		if (!nasEnabled()) {
			const item = await idbGet(id, kind);
			check();
			return item;
		}
		const r = await bookFetch(`/api/doc?id=${encodeURIComponent(id)}&kind=${kind}`, { credentials: "include" });
		if (!r.ok) return null;
		const blob = await r.blob();
		check();
		return {
			blob,
			fileName: fileName || decodeURIComponent(/filename="?([^";]+)"?/.exec(r.headers.get("content-disposition") || "")?.[1] || "") || "file"
		};
	} catch {
		return null;
	}
}
async function downloadDoc(id, kind, fileName) {
	const hit = await getDocBlob(id, kind, fileName);
	if (!hit) return false;
	downloadBlob(hit.blob, hit.fileName || fileName || "file");
	return true;
}
async function copyDoc(id, kind, fileName) {
	const identity = ledgerIdentitySnapshot();
	const hit = await getDocBlob(id, kind, fileName);
	if (!hit || identity === null || identity !== ledgerIdentitySnapshot()) return false;
	const name = hit.fileName || fileName || "file";
	const type = hit.blob.type || "";
	if (type.startsWith("image/") && navigator.clipboard && "ClipboardItem" in window) try {
		await navigator.clipboard.write([new ClipboardItem({ [type]: hit.blob })]);
		return "image";
	} catch {}
	if (identity !== ledgerIdentitySnapshot()) return false;
	copyText(name);
	downloadBlob(hit.blob, name);
	return "name";
}
function fileExt(name) {
	const n = name || "";
	const i = n.lastIndexOf(".");
	return i >= 0 ? n.slice(i) : "";
}
function monthLabel(dateOrYear, month) {
	if (typeof dateOrYear === "number") return `${dateOrYear}年${month || 1}月`;
	const d = String(dateOrYear || "");
	const y = d.slice(0, 4);
	const m = Number(d.slice(5, 7));
	if (/^\d{4}$/.test(y) && m >= 1 && m <= 12) return `${y}年${m}月`;
	return "未填月份";
}
function amountTag(n) {
	const x = Number(n) || 0;
	if (Number.isInteger(x)) return String(x);
	return String(round2(x));
}
function safeBase(s) {
	return (s || "未命名").replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "").trim() || "未命名";
}
function uniqueBase(base, taken) {
	const stems = taken.map((t) => t.replace(/\.[^.]+$/, ""));
	if (!stems.includes(base)) return base;
	let i = 2;
	while (stems.includes(`${base}-${i}`)) i += 1;
	return `${base}-${i}`;
}
function renameFile(file, base) {
	const name = `${base}${fileExt(file.name) || ""}`;
	return new File([file], name, {
		type: file.type,
		lastModified: file.lastModified
	});
}
function escapeHtml(s) {
	const map = {
		"&": "38",
		"<": "60",
		">": "62",
		"\"": "34",
		"'": "39"
	};
	return String(s || "").replace(/[&<>"']/g, (c) => "&#" + map[c] + ";");
}
function stemOf(name) {
	return String(name || "").replace(/\.[^.]+$/, "");
}
function askDupAction(fileName) {
	return new Promise((resolve) => {
		if (typeof document === "undefined") {
			resolve("add");
			return;
		}
		const wrap = document.createElement("div");
		wrap.dataset.modal = "duplicate-file";
		wrap.style.cssText = "position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(28,25,21,.4);padding:16px";
		wrap.innerHTML = `<div role="dialog" aria-modal="true" style="width:100%;max-width:26rem;border-radius:14px;background:var(--color-surface);padding:1.25rem 1.25rem 1rem;border:1px solid var(--color-line);box-shadow:0 18px 50px rgba(27,36,48,.28)"><div style="font-size:15px;font-weight:600;color:var(--color-ink)">已有同名文件</div><p style="margin:8px 0 16px;font-size:13px;line-height:1.55;color:var(--color-muted)">重命名后的「${escapeHtml(fileName)}」已经存在。替换会盖掉现有文件；增加会另存为同名后加 -2、-3。</p><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end"><button type="button" data-act="cancel" style="border:1px solid var(--color-line-strong);background:var(--color-surface);color:var(--color-ink);padding:6px 12px;border-radius:8px;font-size:13px;cursor:pointer">取消</button><button type="button" data-act="add" style="border:1px solid var(--color-line-strong);background:var(--color-surface);color:var(--color-ink);padding:6px 12px;border-radius:8px;font-size:13px;cursor:pointer">增加</button><button type="button" data-act="replace" style="background:var(--color-accent);color:var(--color-accent-fg);padding:6px 12px;border-radius:8px;font-size:13px;cursor:pointer;border:0">替换</button></div></div>`;
		const finish = (act) => {
			wrap.remove();
			resolve(act);
		};
		wrap.addEventListener("keydown", (event) => {
			if (event.key === "Escape") {
				event.stopPropagation();
				finish("cancel");
			}
		});
		wrap.addEventListener("click", (e) => {
			const btn = e.target.closest("[data-act]");
			if (btn) finish(btn.getAttribute("data-act"));
			else if (e.target === wrap) finish("cancel");
		});
		document.body.appendChild(wrap);
		wrap.querySelector("[data-act='replace']")?.focus();
	});
}
async function prepareNamedFile(file, base, taken, currentName) {
	if (!file) return null;
	const cur = currentName ? stemOf(currentName) : "";
	const conflict = (taken || []).map(stemOf).includes(base) && base !== cur;
	let useBase = base;
	let replace = false;
	if (conflict) {
		const act = await askDupAction(`${base}${fileExt(file.name) || ""}`);
		if (act === "cancel") return null;
		if (act === "replace") replace = true;
		else useBase = uniqueBase(base, taken);
	}
	return {
		file: renameFile(file, useBase),
		replace
	};
}
function invoiceBase(contractName, date, amount) {
	return `${safeBase(contractName)}-${monthLabel(date)}-${amountTag(amount)}`;
}
function reportBase(projectName, date, amount) {
	return `${safeBase(projectName)}报量-${monthLabel(date)}-${amountTag(amount)}`;
}
function attendanceBase(year, month) {
	return `考勤-${monthLabel(year, month)}`;
}
function receiptSubBase(projectName, date) {
	return `${safeBase(projectName)}-${monthLabel(date)}`;
}
function receiptWorkerBase(projectName, date) {
	return `${safeBase(projectName)}-${monthLabel(date)}-代付农民工`;
}
function DocActions({ id, kind, fileName, suggest, taken = [], onDeleted, onReplaced, canMutate, runMutation = (action) => action(), readOnly = false, allowCopy = true }) {
	const ref = import_react.useRef(null);
	const writing = import_react.useRef(false);
	const [busy, setBusy] = import_react.useState(false);
	async function writeFile(action) {
		if (writing.current || canMutate && !canMutate("start")) return;
		writing.current = true;
		setBusy(true);
		try {
			await runMutation(action);
		} finally {
			writing.current = false;
			setBusy(false);
		}
	}
	const identity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
	const [preview, setPreview] = import_react.useState(null);
	const readVersion = import_react.useRef(0);
	const closePreview = import_react.useCallback(() => setPreview(null), []);
	import_react.useEffect(() => () => {
		if (preview) URL.revokeObjectURL(preview.url);
	}, [preview]);
	import_react.useEffect(() => {
		closePreview();
		return () => {
			readVersion.current++;
		};
	}, [
		closePreview,
		id,
		kind,
		fileName,
		identity
	]);
	async function view() {
		const version = ++readVersion.current;
		const hit = await getDocBlob(id, kind, fileName);
		if (version !== readVersion.current || identity === null || identity !== ledgerIdentitySnapshot()) return;
		if (!hit) {
			toast.error("文件不在，可能还没上传成功");
			return;
		}
		const url = URL.createObjectURL(hit.blob);
		const name = hit.fileName || fileName || "文件";
		setPreview({
			url,
			name,
			kind: previewKindOf(name, hit.blob.type),
			download: () => downloadBlob(hit.blob, name)
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewModal, {
		target: preview,
		onClose: closePreview
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap gap-1",
		onClick: (e) => e.stopPropagation(),
		children: [
			fileName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rounded-sm border border-line px-1.5 py-0.5 text-[11px] hover:border-accent",
					onClick: () => void view(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "mr-1 inline size-3" }), "查看"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rounded-sm border border-line px-1.5 py-0.5 text-[11px] hover:border-accent",
					onClick: async () => {
						if (await downloadDoc(id, kind, fileName)) toast.success(`已下载 ${fileName}`);
						else toast.error("下载失败");
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 inline size-3" }), "下载"]
				}),
				allowCopy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rounded-sm border border-line px-1.5 py-0.5 text-[11px] hover:border-accent",
					onClick: async () => {
						const r = await copyDoc(id, kind, fileName);
						if (r === "image") toast.success("图片已复制，可粘贴到微信/QQ");
						else if (r === "name") toast.success(`文件名已复制，并开始下载：${fileName}`);
						else toast.error("复制失败");
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "mr-1 inline size-3" }), "复制"]
				}) : null
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "self-center text-[11px] text-subtle",
				children: "未上传"
			}),
			onReplaced && !readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref,
				type: "file",
				disabled: busy,
				accept: ".pdf,.ofd,.xml,.jpg,.jpeg,.png,.webp,.xlsx,.xls",
				className: "sr-only",
				onChange: async (e) => {
					const request = captureBookRequest();
					const f = e.target.files?.[0];
					e.target.value = "";
					if (!f) return;
					const tip = fileName ? `用「${f.name}」替换影像资料「${fileName}」？` : `上传影像资料「${f.name}」？`;
					if (!confirm(tip)) return;
					let named = f;
					let replace = false;
					if (suggest) {
						const pack = await prepareNamedFile(f, suggest, taken.filter((n) => n !== fileName), fileName);
						if (!pack) return;
						named = pack.file;
						replace = pack.replace;
					}
					try {
						await writeFile(async () => {
							const saved = await setDoc(id, kind, named, {
								replace,
								request
							}) || named.name;
							if (canMutate && !canMutate("commit")) return;
							if (onReplaced(saved) === false) return;
							toast.success(fileName ? `已替换为 ${saved}` : `已上传 ${saved}`);
						});
					} catch (err) {
						toast.error(err instanceof Error ? err.message : "上传失败，请检查网络后重试");
					}
				}
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled: busy,
				className: "rounded-sm border border-line px-1.5 py-0.5 text-[11px] hover:border-accent",
				onClick: () => ref.current?.click(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "mr-1 inline size-3" }), fileName ? "替换" : "上传"]
			})] }) : null,
			onDeleted && fileName && !readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled: busy,
				className: "rounded-sm border border-line px-1.5 py-0.5 text-[11px] text-muted hover:text-danger",
				onClick: async () => {
					if (!confirm(`确认删除影像资料「${fileName}」？删除后无法从这里找回。`)) return;
					try {
						await writeFile(async () => {
							await removeDoc(id, kind);
							if (canMutate && !canMutate("commit")) return;
							if (onDeleted() === false) return;
							toast.success("已删除影像资料");
						});
					} catch (err) {
						toast.error(err instanceof Error ? err.message : "删除失败，请检查网络后重试");
					}
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash, { className: "mr-1 inline size-3" }), "删除"]
			}) : null
		]
	})] });
}
export { prepareNamedFile as a, removeDoc as c, setDoc as d, uniqueBase as f, invoiceBase as i, renameFile as l, DocActions as n, receiptSubBase as o, Pencil as p, attendanceBase as r, receiptWorkerBase as s, DOC_KIND_LABEL as t, reportBase as u };
