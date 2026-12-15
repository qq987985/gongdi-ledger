import { t as Link } from "./link-C8A9580o.js";
import { n as createFileRoute, r as createRootRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Bho9H7R5.js";
import { n as useUnsavedNavigation } from "./unsaved-guard-Ds_PQ_t2.js";
import { D as deepEqual, F as require_react, O as escapeHtml, V as __toESM, _ as _getAssetMatches, a as useStore, b as createNonReactiveReadonlyStore, c as require_jsx_runtime, d as getScriptPreloadAttrs, f as resolveManifestCssLink, g as isServer, i as useStructuralSharing, l as appendUniqueUserTags, n as Outlet, o as useRouter, s as useHydrated, u as getAssetCrossOrigin, v as RouterCore, y as createNonReactiveMutableStore } from "../server.js";
import { t as bookResourceUrl } from "./book-resource-DvACokru.js";
import { A as readBookCredentials, B as runWithBook, C as adoptLegacyAssets, D as isWritablePhotoDataUrl, E as findPhotoPath, F as scanPhotoFolder, H as logServer, I as DOC_CN, L as atomicWriteFile, M as removePhoto, N as saveDoc, O as photoFlags, P as savePhoto, R as dataDir, S as writeLedgerEx, T as findDoc, V as safeBookId, a as ledgerRevision, c as ledgerUnreadable, d as readAudit, g as readVersionText, h as readStoredLedger, j as removeDocFile, k as photoNameWritable, m as readLedgerWithRevision, n as appendAudit, p as readLedger, r as backupKeepCount, s as ledgerRevisionValue, v as saveBackup, w as docIdWritable, x as writeLedger, y as withAuditTransaction, z as persistOn } from "./nas-fs.server-D5AksOOf.js";
import { n as parseLedgerNumber } from "./ledger-numbers-BYrmK-jR.js";
import { a as can, d as setLivePerms, f as subscribePerms, n as NAV_PERM, u as permLabel } from "./perms-W-YPSXy6.js";
import { a as gateTenant, c as needDenied, d as runInTenant, f as withTenant, i as ensureAccounts, o as handleAuthPost, r as auditTenantDelete, u as resolveTenant } from "./accounts.server-ByIujaMX.js";
import { t as cn } from "./utils-ByBPGW40.js";
import { S as hasContent, _ as nextYear, m as isValidYear, u as dateYear, v as parseDateYmd } from "./wage-Bs1wF8aN.js";
import { P as nameKey, t as TEAM_NAME_LIMIT } from "./teams-BN6TcUbE.js";
import { B as peopleTemplateWb, L as buildPeopleWorkbook, N as attendanceTemplateWb, O as paymentTemplateWb, T as buildPaymentWorkbook, b as expenseTemplateWb, i as contractTemplateWb, r as buildContractWorkbook, s as insuranceMemberTemplateWb, t as buildFullWorkbook, v as buildExpenseWorkbook } from "./excel-1w7KPAH0.js";
import { r as indexPeopleByName } from "./attendance-summary-CaIYbkaL.js";
import { M as setNasEnabled, _ as Toaster, b as bindBookRequest, v as toast } from "./audit-diff-Be8toFei.js";
import { a as lockGate, i as hashPassword, n as authStatus, o as unlockGate, r as gateUnlocked, t as authOp } from "./auth-BCwuUm33.js";
import { n as useApp } from "./store-ChHHNVSJ.js";
import { C as setSyncIdle, E as syncStateSnapshot, S as switchBook, T as syncMessageSnapshot, k as confirmLeaveUnsaved, n as createBookAndEnter, w as subscribeSyncStatus } from "./nas-sync-CSfE_9EP.js";
import { t as writeCenteredXlsx } from "./xlsx-center-DW6IDZ2y.js";
import { n as createLucideIcon, t as Button } from "./button-7B3wu_xv.js";
import { n as CalendarDays, t as RotateCcwClock } from "./rotate-ccw-clock-MwXBfJh7.js";
import { t as Camera } from "./camera-CByCHK-G.js";
import { n as ChevronLeft, t as ChevronRight } from "./chevron-right-Cc_qUjlo.js";
import { n as Download, t as X } from "./x-Do4msIR6.js";
import { t as Plus } from "./plus-Cr1dDwZs.js";
import { t as Trash } from "./trash-BAgiejuc.js";
import { n as Label, t as Input } from "./input-DszvlyM8.js";
import { s as blockedWrite, t as Can } from "./can-yO0vqn52.js";
import { n as subscribeLedgerUndo, r as undoLastLedgerOperation, t as ledgerUndoLabel } from "./ledger-undo-6sI8cuPL.js";
import { i as removeAttendanceYear, r as parseChangelog, t as VersionLog } from "./version-log-HzJ8yX5V.js";
import { t as Route$5 } from "./expenses-Bm9ShqVf.js";
import { s as workerAttendance } from "./query-data-DJGvDntK.js";
import { t as Route$10 } from "./insurance-DSyFzS6E.js";
import { t as filePermissions } from "./export-permissions-B1WiCJE1.js";
import nodeHTTP from "node:http";
import { constants } from "node:fs";
import { join, posix, resolve } from "node:path";
import { access, appendFile, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rm, stat, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import { tmpdir } from "node:os";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
var ReactiveFlags = /* @__PURE__ */ ((ReactiveFlags2) => {
	ReactiveFlags2[ReactiveFlags2["None"] = 0] = "None";
	ReactiveFlags2[ReactiveFlags2["Mutable"] = 1] = "Mutable";
	ReactiveFlags2[ReactiveFlags2["Watching"] = 2] = "Watching";
	ReactiveFlags2[ReactiveFlags2["RecursedCheck"] = 4] = "RecursedCheck";
	ReactiveFlags2[ReactiveFlags2["Recursed"] = 8] = "Recursed";
	ReactiveFlags2[ReactiveFlags2["Dirty"] = 16] = "Dirty";
	ReactiveFlags2[ReactiveFlags2["Pending"] = 32] = "Pending";
	return ReactiveFlags2;
})(ReactiveFlags || {});
/* @__NO_SIDE_EFFECTS__ */
function createReactiveSystem({ update, notify, unwatched }) {
	return {
		link: link$1,
		unlink: unlink$2,
		propagate: propagate$1,
		checkDirty: checkDirty$1,
		shallowPropagate: shallowPropagate$1
	};
	function link$1(dep, sub, version$1) {
		const prevDep = sub.depsTail;
		if (prevDep !== void 0 && prevDep.dep === dep) return;
		const nextDep = prevDep !== void 0 ? prevDep.nextDep : sub.deps;
		if (nextDep !== void 0 && nextDep.dep === dep) {
			nextDep.version = version$1;
			sub.depsTail = nextDep;
			return;
		}
		const prevSub = dep.subsTail;
		if (prevSub !== void 0 && prevSub.version === version$1 && prevSub.sub === sub) return;
		const newLink = sub.depsTail = dep.subsTail = {
			version: version$1,
			dep,
			sub,
			prevDep,
			nextDep,
			prevSub,
			nextSub: void 0
		};
		if (nextDep !== void 0) nextDep.prevDep = newLink;
		if (prevDep !== void 0) prevDep.nextDep = newLink;
		else sub.deps = newLink;
		if (prevSub !== void 0) prevSub.nextSub = newLink;
		else dep.subs = newLink;
	}
	function unlink$2(link2, sub = link2.sub) {
		const dep = link2.dep;
		const prevDep = link2.prevDep;
		const nextDep = link2.nextDep;
		const nextSub = link2.nextSub;
		const prevSub = link2.prevSub;
		if (nextDep !== void 0) nextDep.prevDep = prevDep;
		else sub.depsTail = prevDep;
		if (prevDep !== void 0) prevDep.nextDep = nextDep;
		else sub.deps = nextDep;
		if (nextSub !== void 0) nextSub.prevSub = prevSub;
		else dep.subsTail = prevSub;
		if (prevSub !== void 0) prevSub.nextSub = nextSub;
		else if ((dep.subs = nextSub) === void 0) unwatched(dep);
		return nextDep;
	}
	function propagate$1(link2) {
		let next = link2.nextSub;
		let stack;
		top: do {
			const sub = link2.sub;
			let flags = sub.flags;
			if (!(flags & 60)) sub.flags = flags | 32;
			else if (!(flags & 12)) flags = 0;
			else if (!(flags & 4)) sub.flags = flags & -9 | 32;
			else if (!(flags & 48) && isValidLink(link2, sub)) {
				sub.flags = flags | 40;
				flags &= 1;
			} else flags = 0;
			if (flags & 2) notify(sub);
			if (flags & 1) {
				const subSubs = sub.subs;
				if (subSubs !== void 0) {
					const nextSub = (link2 = subSubs).nextSub;
					if (nextSub !== void 0) {
						stack = {
							value: next,
							prev: stack
						};
						next = nextSub;
					}
					continue;
				}
			}
			if ((link2 = next) !== void 0) {
				next = link2.nextSub;
				continue;
			}
			while (stack !== void 0) {
				link2 = stack.value;
				stack = stack.prev;
				if (link2 !== void 0) {
					next = link2.nextSub;
					continue top;
				}
			}
			break;
		} while (true);
	}
	function checkDirty$1(link2, sub) {
		let stack;
		let checkDepth = 0;
		let dirty = false;
		top: do {
			const dep = link2.dep;
			const flags = dep.flags;
			if (sub.flags & 16) dirty = true;
			else if ((flags & 17) === 17) {
				if (update(dep)) {
					const subs = dep.subs;
					if (subs.nextSub !== void 0) shallowPropagate$1(subs);
					dirty = true;
				}
			} else if ((flags & 33) === 33) {
				if (link2.nextSub !== void 0 || link2.prevSub !== void 0) stack = {
					value: link2,
					prev: stack
				};
				link2 = dep.deps;
				sub = dep;
				++checkDepth;
				continue;
			}
			if (!dirty) {
				const nextDep = link2.nextDep;
				if (nextDep !== void 0) {
					link2 = nextDep;
					continue;
				}
			}
			while (checkDepth--) {
				const firstSub = sub.subs;
				const hasMultipleSubs = firstSub.nextSub !== void 0;
				if (hasMultipleSubs) {
					link2 = stack.value;
					stack = stack.prev;
				} else link2 = firstSub;
				if (dirty) {
					if (update(sub)) {
						if (hasMultipleSubs) shallowPropagate$1(firstSub);
						sub = link2.sub;
						continue;
					}
					dirty = false;
				} else sub.flags &= -33;
				sub = link2.sub;
				const nextDep = link2.nextDep;
				if (nextDep !== void 0) {
					link2 = nextDep;
					continue top;
				}
			}
			return dirty;
		} while (true);
	}
	function shallowPropagate$1(link2) {
		do {
			const sub = link2.sub;
			const flags = sub.flags;
			if ((flags & 48) === 32) {
				sub.flags = flags | 16;
				if ((flags & 6) === 2) notify(sub);
			}
		} while ((link2 = link2.nextSub) !== void 0);
	}
	function isValidLink(checkLink, sub) {
		let link2 = sub.depsTail;
		while (link2 !== void 0) {
			if (link2 === checkLink) return true;
			link2 = link2.prevDep;
		}
		return false;
	}
}
var queuedEffects = [];
var { link, unlink: unlink$1, propagate, checkDirty, shallowPropagate } = /* @__PURE__ */ createReactiveSystem({
	update(atom) {
		return atom._update();
	},
	notify(effect2) {
		queuedEffects[queuedEffectsLength++] = effect2;
		effect2.flags &= ~ReactiveFlags.Watching;
	},
	unwatched(atom) {
		if (atom.depsTail !== void 0) {
			atom.depsTail = void 0;
			atom.flags = ReactiveFlags.Mutable | ReactiveFlags.Dirty;
			purgeDeps(atom);
		}
	}
});
var queuedEffectsLength = 0;
function purgeDeps(sub) {
	const depsTail = sub.depsTail;
	let dep = depsTail !== void 0 ? depsTail.nextDep : sub.deps;
	while (dep !== void 0) dep = unlink$1(dep, sub);
}
var getStoreFactory = (opts) => {
	return {
		createMutableStore: createNonReactiveMutableStore,
		createReadonlyStore: createNonReactiveReadonlyStore,
		batch: (fn) => fn()
	};
};
var createRouter = (options) => {
	return new Router(options);
};
var Router = class extends RouterCore {
	constructor(options) {
		super(options, getStoreFactory);
	}
};
function useRouterState(opts) {
	const contextRouter = useRouter({ warn: opts?.router === void 0 });
	const router = opts?.router || contextRouter;
	{
		const state = router.stores.__store.get();
		return opts?.select ? opts.select(state) : state;
	}
	return useStore(router.stores.__store, useStructuralSharing(opts, router));
}
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime(), 1);
var noopScriptHandler = () => {};
function setScriptAttrs(script, attrs) {
	if (!attrs) return;
	for (const [key, value] of Object.entries(attrs)) if (key !== "suppressHydrationWarning" && value !== void 0 && value !== false) script.setAttribute(key, typeof value === "boolean" ? "" : String(value));
}
function Asset(asset) {
	const { attrs, children, nonce, preventScriptHoist } = asset;
	switch (asset.tag) {
		case "title": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", {
			...attrs,
			suppressHydrationWarning: true,
			children
		});
		case "meta": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			...attrs,
			suppressHydrationWarning: true
		});
		case "link": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("link", {
			...attrs,
			precedence: attrs?.precedence ?? (attrs?.rel === "stylesheet" ? "default" : void 0),
			nonce,
			suppressHydrationWarning: true
		});
		case "style":
			if (asset.inlineCss && false);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", {
				...attrs,
				dangerouslySetInnerHTML: { __html: children },
				nonce
			});
		case "script": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Script, {
			attrs,
			preventScriptHoist,
			children
		});
		default: return null;
	}
}
function Script({ attrs, children, preventScriptHoist }) {
	useRouter();
	useHydrated();
	const dataScript = typeof attrs?.type === "string" && attrs.type !== "" && attrs.type !== "text/javascript" && attrs.type !== "module";
	import_react.useEffect(() => {
		if (dataScript) return;
		if (attrs?.src) {
			const normSrc = (() => {
				try {
					const base = document.baseURI || window.location.href;
					return new URL(attrs.src, base).href;
				} catch {
					return attrs.src;
				}
			})();
			for (const el of document.querySelectorAll("script[src]")) if (el.src === normSrc) return;
			const script = document.createElement("script");
			setScriptAttrs(script, attrs);
			document.head.appendChild(script);
			return () => script.remove();
		}
		if (typeof children === "string") {
			const typeAttr = typeof attrs?.type === "string" ? attrs.type : "text/javascript";
			const nonceAttr = typeof attrs?.nonce === "string" ? attrs.nonce : void 0;
			for (const el of document.querySelectorAll("script:not([src])")) {
				if (!(el instanceof HTMLScriptElement)) continue;
				const sType = el.getAttribute("type") ?? "text/javascript";
				const sNonce = el.getAttribute("nonce") ?? void 0;
				if (el.textContent === children && sType === typeAttr && sNonce === nonceAttr) return;
			}
			const script = document.createElement("script");
			script.textContent = children;
			setScriptAttrs(script, attrs);
			document.head.appendChild(script);
			return () => script.remove();
		}
	}, [
		attrs,
		children,
		dataScript
	]);
	if (attrs?.src) {
		if (!preventScriptHoist) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			...attrs,
			suppressHydrationWarning: true
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			...attrs,
			onLoad: noopScriptHandler,
			suppressHydrationWarning: true
		});
	}
	if (typeof children === "string") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
		...attrs,
		dangerouslySetInnerHTML: { __html: children },
		suppressHydrationWarning: true
	});
	return null;
}
function buildTagsFromMatches(router, nonce, matches, assetCrossOrigin) {
	matches = _getAssetMatches(matches);
	const routeMeta = matches.map((match) => match.meta).filter((meta$2) => meta$2 !== void 0);
	const resultMeta = [];
	const metaByAttribute = {};
	let title;
	for (let i = routeMeta.length - 1; i >= 0; i--) {
		const metas = routeMeta[i];
		for (let j = metas.length - 1; j >= 0; j--) {
			const m = metas[j];
			if (!m) continue;
			if (m.title) {
				if (!title) title = {
					tag: "title",
					children: m.title
				};
			} else if ("script:ld+json" in m) try {
				const json = JSON.stringify(m["script:ld+json"]);
				resultMeta.push({
					tag: "script",
					attrs: { type: "application/ld+json" },
					children: escapeHtml(json)
				});
			} catch {}
			else {
				const attribute = m.name ?? m.property;
				if (attribute) if (metaByAttribute[attribute]) continue;
				else metaByAttribute[attribute] = true;
				resultMeta.push({
					tag: "meta",
					attrs: {
						...m,
						nonce
					}
				});
			}
		}
	}
	if (title) resultMeta.push(title);
	if (nonce) resultMeta.push({
		tag: "meta",
		attrs: {
			property: "csp-nonce",
			content: nonce
		}
	});
	resultMeta.reverse();
	const constructedLinks = matches.flatMap((match) => match.links ?? []).filter((link$1) => link$1 !== void 0).map((link$1) => ({
		tag: "link",
		attrs: {
			...link$1,
			nonce
		}
	}));
	const manifest = router.ssr?.manifest;
	const manifestCssTags = [];
	if (manifest) {
		matches.forEach((match) => {
			(manifest.routes[match.routeId]?.css)?.forEach((link$1) => {
				const resolvedLink = resolveManifestCssLink(link$1);
				manifestCssTags.push({
					tag: "link",
					attrs: {
						rel: "stylesheet",
						...resolvedLink,
						crossOrigin: getAssetCrossOrigin(assetCrossOrigin, "stylesheet") ?? resolvedLink.crossOrigin,
						suppressHydrationWarning: true,
						nonce
					}
				});
			});
		});
		if (manifest.inlineStyle) manifestCssTags.push({
			tag: "style",
			attrs: {
				...manifest.inlineStyle.attrs,
				nonce
			},
			children: manifest.inlineStyle.children,
			inlineCss: true
		});
	}
	const preloadLinks = [];
	if (manifest) matches.forEach((match) => {
		manifest.routes[match.routeId]?.preloads?.forEach((preload) => {
			preloadLinks.push({
				tag: "link",
				attrs: {
					...getScriptPreloadAttrs(manifest, preload, assetCrossOrigin),
					nonce
				}
			});
		});
	});
	const styles = matches.flatMap((match) => match.styles ?? []).filter((style) => style !== void 0).map(({ children, ...attrs }) => ({
		tag: "style",
		attrs: {
			...attrs,
			nonce
		},
		children
	}));
	const headScripts = matches.flatMap((match) => match.headScripts ?? []).filter((script) => script !== void 0).map(({ children, ...script }) => ({
		tag: "script",
		attrs: {
			...script,
			nonce
		},
		children
	}));
	const tags = [];
	appendUniqueUserTags(tags, resultMeta);
	tags.push(...preloadLinks);
	appendUniqueUserTags(tags, constructedLinks);
	tags.push(...manifestCssTags);
	appendUniqueUserTags(tags, styles);
	appendUniqueUserTags(tags, headScripts);
	return tags;
}
var useTags = (assetCrossOrigin) => {
	const router = useRouter();
	const nonce = router.options.ssr?.nonce;
	return buildTagsFromMatches(router, nonce, router.stores.matches.get(), assetCrossOrigin);
};
function HeadContent(props) {
	const tags = useTags(props.assetCrossOrigin);
	const nonce = useRouter().options.ssr?.nonce;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: tags.map((tag) => /* @__PURE__ */ (0, import_react.createElement)(Asset, {
		...tag,
		key: `tsr-meta-${JSON.stringify(tag)}`,
		nonce
	})) });
}
var Scripts = () => {
	const router = useRouter();
	const nonce = router.options.ssr?.nonce;
	const getScripts = (matches) => {
		matches = _getAssetMatches(matches);
		const scripts = matches.flatMap((match) => match.scripts ?? []).filter(Boolean).map(({ children, ...script }) => ({
			tag: "script",
			attrs: {
				...script,
				suppressHydrationWarning: true,
				nonce
			},
			children
		}));
		const manifest = router.ssr?.manifest;
		if (!manifest) return scripts;
		for (const match of matches) {
			const manifestScripts = manifest.routes[match.routeId]?.scripts;
			if (!manifestScripts) continue;
			for (const asset of manifestScripts) scripts.push({
				tag: "script",
				attrs: {
					...asset.attrs,
					nonce
				},
				children: asset.children,
				...typeof asset.attrs?.src === "string" ? { preventScriptHoist: true } : {}
			});
		}
		return scripts;
	};
	return renderScripts(router, getScripts(router.stores.matches.get()));
};
function renderScripts(router, scripts) {
	if (router.serverSsr) {
		const serverBufferedScript = router.serverSsr.takeBufferedScripts();
		if (serverBufferedScript) scripts.unshift(serverBufferedScript);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: scripts.map((asset, i) => /* @__PURE__ */ (0, import_react.createElement)(Asset, {
		...asset,
		key: `tsr-scripts-${asset.tag}-${i}`
	})) });
}
var Banknote = createLucideIcon("banknote", [
	["rect", {
		width: "20",
		height: "12",
		x: "2",
		y: "6",
		rx: "2",
		key: "9lu3g6"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2",
		key: "1c9p78"
	}],
	["path", {
		d: "M6 12h.01M18 12h.01",
		key: "113zkx"
	}]
]);
var ClipboardList = createLucideIcon("clipboard-list", [
	["rect", {
		width: "8",
		height: "4",
		x: "8",
		y: "2",
		rx: "1",
		ry: "1",
		key: "tgr4d6"
	}],
	["path", {
		d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
		key: "116196"
	}],
	["path", {
		d: "M12 11h4",
		key: "1jrz19"
	}],
	["path", {
		d: "M12 16h4",
		key: "n85exb"
	}],
	["path", {
		d: "M8 11h.01",
		key: "1dfujw"
	}],
	["path", {
		d: "M8 16h.01",
		key: "18s6g9"
	}]
]);
var FileText = createLucideIcon("file-text", [
	["path", {
		d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
		key: "1oefj6"
	}],
	["path", {
		d: "M14 2v5a1 1 0 0 0 1 1h5",
		key: "wfsgrz"
	}],
	["path", {
		d: "M10 9H8",
		key: "b1mrlr"
	}],
	["path", {
		d: "M16 13H8",
		key: "t4e002"
	}],
	["path", {
		d: "M16 17H8",
		key: "z1uh3a"
	}]
]);
var FolderOpen = createLucideIcon("folder-open", [["path", {
	d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
	key: "usdka0"
}]]);
var LayoutDashboard = createLucideIcon("layout-dashboard", [
	["rect", {
		width: "7",
		height: "9",
		x: "3",
		y: "3",
		rx: "1",
		key: "10lvy0"
	}],
	["rect", {
		width: "7",
		height: "5",
		x: "14",
		y: "3",
		rx: "1",
		key: "16une8"
	}],
	["rect", {
		width: "7",
		height: "9",
		x: "14",
		y: "12",
		rx: "1",
		key: "1hutg5"
	}],
	["rect", {
		width: "7",
		height: "5",
		x: "3",
		y: "16",
		rx: "1",
		key: "ldoo1y"
	}]
]);
var LogOut = createLucideIcon("log-out", [
	["path", {
		d: "m16 17 5-5-5-5",
		key: "1bji2h"
	}],
	["path", {
		d: "M21 12H9",
		key: "dn1m92"
	}],
	["path", {
		d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
		key: "1uf3rs"
	}]
]);
var Menu = createLucideIcon("menu", [
	["path", {
		d: "M4 5h16",
		key: "1tepv9"
	}],
	["path", {
		d: "M4 12h16",
		key: "1lakjw"
	}],
	["path", {
		d: "M4 19h16",
		key: "1djgab"
	}]
]);
var RefreshCw = createLucideIcon("refresh-cw", [
	["path", {
		d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
		key: "v9h5vc"
	}],
	["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}],
	["path", {
		d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
		key: "3uifl3"
	}],
	["path", {
		d: "M8 16H3v5",
		key: "1cv678"
	}]
]);
var Settings = createLucideIcon("settings", [["path", {
	d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
	key: "1i5ecw"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]);
var ShieldCheck = createLucideIcon("shield-check", [["path", {
	d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
	key: "oel41y"
}], ["path", {
	d: "m9 12 2 2 4-4",
	key: "dzmm74"
}]]);
var TriangleAlert = createLucideIcon("triangle-alert", [
	["path", {
		d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
		key: "wmoenq"
	}],
	["path", {
		d: "M12 9v4",
		key: "juzpu7"
	}],
	["path", {
		d: "M12 17h.01",
		key: "p32p05"
	}]
]);
var Upload = createLucideIcon("upload", [
	["path", {
		d: "M12 3v12",
		key: "1x0j5s"
	}],
	["path", {
		d: "m17 8-5-5-5 5",
		key: "7q97r8"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}]
]);
var Users = createLucideIcon("users", [
	["path", {
		d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
		key: "1yyitq"
	}],
	["path", {
		d: "M16 3.128a4 4 0 0 1 0 7.744",
		key: "16gr8j"
	}],
	["path", {
		d: "M22 21v-2a4 4 0 0 0-3-3.87",
		key: "kshegd"
	}],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4",
		key: "nufk8"
	}]
]);
const APP_NAME$1 = "台账";
const NAV = [
	{
		to: "/",
		label: "总览",
		icon: LayoutDashboard
	},
	{
		to: "/people",
		label: "人员",
		icon: Users
	},
	{
		to: "/attendance",
		label: "月度考勤",
		icon: CalendarDays
	},
	{
		to: "/payments",
		label: "发放记录",
		icon: Banknote
	},
	{
		to: "/contracts",
		label: "合同管理",
		icon: FileText
	},
	{
		to: "/expenses",
		label: "报销单",
		icon: FileText
	},
	{
		to: "/insurance",
		label: "团体保险",
		icon: ShieldCheck
	},
	{
		to: "/photos",
		label: "照片",
		icon: Camera
	},
	{
		to: "/files",
		label: "影像资料",
		icon: FolderOpen
	},
	{
		to: "/query",
		label: "查询",
		icon: ClipboardList
	},
	{
		to: "/audit",
		label: "操作记录",
		icon: RotateCcwClock
	},
	{
		to: "/import",
		label: "导入",
		icon: Upload
	},
	{
		to: "/export",
		label: "导出",
		icon: Download
	},
	{
		to: "/settings",
		label: "设置",
		icon: Settings
	}
];
const TABS = [
	{
		to: "/",
		label: "总览",
		icon: LayoutDashboard
	},
	{
		to: "/attendance",
		label: "考勤",
		icon: CalendarDays
	},
	{
		to: "/contracts",
		label: "合同",
		icon: FileText
	},
	{
		to: "/expenses",
		label: "报销",
		icon: FileText
	},
	{
		to: "/query",
		label: "查询",
		icon: ClipboardList
	}
];
function Brand({ year, compact, pathname }) {
	const section = (NAV.find((n) => n.to === pathname) || NAV.find((n) => n.to !== "/" && pathname.startsWith(n.to)))?.label || "总览";
	const [book, setBook] = import_react.useState("");
	import_react.useEffect(() => {
		function apply(name) {
			setBook(name);
		}
		authStatus().then((s) => {
			apply(s.books.find((b) => b.id === s.bookId)?.name || "");
		});
		const on = (e) => apply(e.detail || "");
		window.addEventListener("gongdi-book", on);
		return () => window.removeEventListener("gongdi-book", on);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("font-display truncate font-semibold tracking-tight", compact ? "text-base" : "text-lg"),
			children: book || "台账"
		}), !compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-0.5 truncate text-xs text-muted",
			children: [
				year,
				" · ",
				section
			]
		}) : null]
	});
}
function NavLink({ to, label, icon: Icon, active: active$1, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		onClick,
		preload: false,
		className: cn("flex h-9 items-center gap-1 rounded-sm px-2.5 text-xs transition-colors duration-150 md:h-8", active$1 ? "bg-accent text-accent-fg" : "text-muted hover:bg-accent-soft hover:text-ink"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), label]
	});
}
function BookSwitcher({ compact }) {
	const [books, setBooks] = import_react.useState([]);
	const [bookId, setBookId] = import_react.useState("");
	const [user, setUser] = import_react.useState(null);
	const [name, setName] = import_react.useState("");
	const [adding, setAdding] = import_react.useState(false);
	const [renaming, setRenaming] = import_react.useState(false);
	const [renameTo, setRenameTo] = import_react.useState("");
	async function load() {
		const s = await authStatus();
		if (!s.persist || !s.user) {
			setBooks([]);
			setUser(null);
			return;
		}
		setBooks(s.books);
		setBookId(s.bookId);
		setUser(s.user);
		const n = s.books.find((b) => b.id === s.bookId)?.name || "";
		window.dispatchEvent(new CustomEvent("gongdi-book", { detail: n }));
		setLivePerms(s.persist ? s.perms || [] : ["*"]);
	}
	import_react.useEffect(() => {
		load();
		const on = () => void load();
		window.addEventListener("gongdi-books", on);
		return () => window.removeEventListener("gongdi-books", on);
	}, []);
	if (!user || !books.length) return null;
	async function switchTo(id) {
		if (id === bookId) return;
		if (!confirmLeaveUnsaved("切换台账将关闭当前编辑页面")) return;
		const n = books.find((b) => b.id === id)?.name || id;
		const r = await switchBook(id, { action: `切换到「${n}」` });
		if (r.status === "cancelled") return;
		if (r.status === "failed") {
			toast.error(r.reason);
			return;
		}
		setBookId(id);
		window.dispatchEvent(new CustomEvent("gongdi-book", { detail: n }));
		await load();
		toast.success(`已切换到「${n}」`);
	}
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		className: "field-select h-9 max-w-[9rem] text-sm",
		value: bookId,
		onChange: (e) => void switchTo(e.target.value),
		"aria-label": "当前台账",
		children: books.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: b.id,
			children: b.name
		}, b.id))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				className: "field-select h-9 w-full text-sm",
				value: bookId,
				onChange: (e) => void switchTo(e.target.value),
				"aria-label": "当前台账",
				children: books.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: b.id,
					children: b.name
				}, b.id))
			}),
			user.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[11px] text-muted",
				children: "管理员可进入全部台账"
			}) : null,
			renaming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "h-9",
					value: renameTo,
					onChange: (e) => setRenameTo(e.target.value),
					placeholder: "台账名称"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					type: "button",
					onClick: async () => {
						const n = renameTo.trim();
						if (!n) return;
						try {
							await authOp("renameBook", {
								id: bookId,
								name: n
							});
							setRenaming(false);
							await load();
							window.dispatchEvent(new CustomEvent("gongdi-book", { detail: n }));
							window.dispatchEvent(new Event("gongdi-books"));
							toast.success(`已改成「${n}」`);
						} catch (err) {
							toast.error(err instanceof Error ? err.message : "改名失败");
						}
					},
					children: "保存"
				})]
			}) : adding ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "h-9",
					value: name,
					onChange: (e) => setName(e.target.value),
					placeholder: "新台账名称"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					type: "button",
					onClick: async () => {
						if (!name.trim()) return;
						if (!confirmLeaveUnsaved("进入新台账将关闭当前编辑页面")) return;
						const r = await createBookAndEnter(name.trim(), { action: "新建台账" });
						if (r.status === "cancelled") return;
						if (r.status === "failed") {
							toast.error(r.reason);
							return;
						}
						setName("");
						setAdding(false);
						await load();
						window.dispatchEvent(new Event("gongdi-books"));
						toast.success("已新建空台账");
					},
					children: "建"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-xs text-muted hover:text-ink",
					onClick: () => setAdding(true),
					children: "＋ 新建一套台账"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-xs text-muted hover:text-ink",
					onClick: () => {
						setRenameTo(books.find((b) => b.id === bookId)?.name || "");
						setRenaming(true);
					},
					children: "改名"
				})]
			})
		]
	});
}
function YearSwitcher({ compact }) {
	const year = useApp((s) => s.year);
	const years = useApp((s) => s.years);
	const setYear = useApp((s) => s.setYear);
	const addYear = useApp((s) => s.addYear);
	const list = years?.length ? years : [year || 2026];
	const idx = Math.max(0, list.indexOf(year));
	const prev = list[idx - 1];
	const nxt = list[idx + 1];
	const upcoming = nextYear(list);
	function goYear(y) {
		if (y === year) return;
		if (!confirmLeaveUnsaved("即将切换年度")) return;
		setYear(y);
	}
	function addNext() {
		if (blockedWrite("settings.year", permLabel("settings.year"))) return;
		if (!confirmLeaveUnsaved("即将进入新增年度")) return;
		const created = addYear(upcoming);
		toast.success(`${created} 年已展开`);
	}
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		className: "field-select h-9 max-w-[8.5rem] shrink-0 text-sm",
		value: year,
		onChange: (e) => goYear(Number(e.target.value)),
		"aria-label": "选择年度",
		children: list.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
			value: y,
			children: [y, "年"]
		}, y))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "icon",
					className: "size-8",
					disabled: !prev,
					type: "button",
					onClick: () => prev && goYear(prev),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field-select h-9 min-w-0 flex-1",
					value: year,
					onChange: (e) => goYear(Number(e.target.value)),
					"aria-label": "选择年度",
					children: list.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: y,
						children: [y, " 年"]
					}, y))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "icon",
					className: "size-8",
					disabled: !nxt,
					type: "button",
					onClick: () => nxt && goYear(nxt),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4" })
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Can, {
			perm: "settings.year",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex h-9 w-full items-center justify-center gap-1 rounded-sm border border-dashed border-line px-2 text-xs text-muted hover:border-accent hover:text-ink",
				onClick: addNext,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }),
					" 新增 ",
					upcoming,
					" 年"
				]
			}), list.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex h-9 w-full items-center justify-center gap-1 rounded-sm border border-dashed border-line px-2 text-xs text-muted hover:border-danger hover:text-danger",
				onClick: () => void removeAttendanceYear(year),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash, { className: "size-3.5" }),
					" 删除 ",
					year,
					" 年"
				]
			}) : null]
		})]
	});
}
function SyncUnsyncedBanner() {
	const state = import_react.useSyncExternalStore(subscribeSyncStatus, syncStateSnapshot, syncStateSnapshot);
	const message = import_react.useSyncExternalStore(subscribeSyncStatus, syncMessageSnapshot, syncMessageSnapshot);
	const [busy, setBusy] = import_react.useState(false);
	if (state !== "failed") return null;
	async function retry() {
		setBusy(true);
		try {
			await (await import("./nas-sync-C31pX2mG.js")).pushNasLedger();
		} catch {} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-unsynced-banner": true,
		role: "status",
		"aria-live": "polite",
		className: "no-print flex flex-wrap items-center gap-2 border-b border-warn bg-warn-bg px-3 py-2 text-xs text-warn md:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-3.5 shrink-0" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: "改动还没存到服务器："
				}), message || "保存失败，请检查网络"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled: busy,
				className: "inline-flex items-center gap-1 rounded-sm border border-warn px-2 py-0.5 disabled:opacity-60",
				onClick: () => void retry(),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-3" }),
					" ",
					busy ? "重试中…" : "立即重试"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "inline-flex items-center gap-1 px-1 py-0.5",
				onClick: () => setSyncIdle(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" }), " 知道了"]
			})
		]
	});
}
function LedgerUndoBar() {
	const label = (0, import_react.useSyncExternalStore)(subscribeLedgerUndo, ledgerUndoLabel, () => "");
	if (!label) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "no-print flex flex-wrap items-center justify-end gap-2 border-b border-line px-3 py-2 md:px-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "button",
			variant: "outline",
			size: "sm",
			onClick: () => void undoLastLedgerOperation(),
			children: ["撤销", label]
		})
	});
}
function themeClass(uiStyle) {
	return cn(uiStyle === "classic" && "theme-classic", uiStyle === "apple" && "theme-apple", uiStyle === "movie" && "theme-movie");
}
function LoginScreen({ accessHash, onOk }) {
	const uiStyle = useApp((s) => s.uiStyle);
	const [pwd, setPwd] = import_react.useState("");
	const [remember, setRemember] = import_react.useState(true);
	const [busy, setBusy] = import_react.useState(false);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		try {
			if (await hashPassword(pwd) !== accessHash) {
				toast.error("密码不对");
				return;
			}
			unlockGate(accessHash, remember);
			onOk();
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("app-bg flex min-h-screen min-h-dvh items-center justify-center px-4", themeClass(uiStyle)),
		style: { paddingTop: "env(safe-area-inset-top)" },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "w-full max-w-md rounded-3xl border border-line bg-surface p-8 shadow-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-strong to-violet-500 text-xl text-white shadow-lg",
						children: "🏗️"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-xl font-semibold",
						children: APP_NAME$1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "工地账目 · 一本台账说得清"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-sm text-muted",
					children: "手机、电脑浏览器都可打开。已开密码时先登录。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "gate-login",
						children: "访问密码"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "gate-login",
						className: "mt-1",
						type: "password",
						autoFocus: true,
						value: pwd,
						onChange: (e) => setPwd(e.target.value),
						autoComplete: "current-password",
						enterKeyHint: "done"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 flex items-center gap-2 text-sm text-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: "size-4",
						checked: remember,
						onChange: (e) => setRemember(e.target.checked)
					}), " 本机记住，下次不用再输"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "btn-lg mt-6 w-full",
					type: "submit",
					disabled: busy || !pwd,
					children: "进入台账"
				})
			]
		})
	});
}
function SetupScreen({ onOk }) {
	const uiStyle = useApp((s) => s.uiStyle);
	const [username, setUsername] = import_react.useState("");
	const [name, setName] = import_react.useState("");
	const [pwd, setPwd] = import_react.useState("");
	const [again, setAgain] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	async function submit(e) {
		e.preventDefault();
		if (pwd.length < 8) {
			toast.error("密码至少 8 位");
			return;
		}
		if (pwd !== again) {
			toast.error("两次密码不一致");
			return;
		}
		setBusy(true);
		try {
			await authOp("setup", {
				username,
				password: pwd,
				name
			});
			toast.success("管理员已创建");
			onOk();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "创建失败");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("app-bg flex min-h-screen min-h-dvh items-center justify-center px-4", themeClass(uiStyle)),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "w-full max-w-md rounded-3xl border border-line bg-surface p-8 shadow-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-strong to-violet-500 text-xl text-white shadow-lg",
						children: "🏗️"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-xl font-semibold",
						children: "创建管理员"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "第一次使用"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-muted",
					children: "原来的数据会放进「默认台账」，不会丢。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "显示名" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1",
							value: name,
							onChange: (e) => setName(e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "登录名" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1",
							value: username,
							onChange: (e) => setUsername(e.target.value),
							autoComplete: "username"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "密码" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1",
							type: "password",
							value: pwd,
							onChange: (e) => setPwd(e.target.value),
							autoComplete: "new-password"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "再输一次" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1",
							type: "password",
							value: again,
							onChange: (e) => setAgain(e.target.value),
							autoComplete: "new-password"
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "btn-lg mt-6 w-full",
					type: "submit",
					disabled: busy,
					children: "创建并进入"
				})
			]
		})
	});
}
function BrokenAccountsScreen() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("app-bg flex min-h-screen min-h-dvh items-center justify-center px-4", themeClass(useApp((s) => s.uiStyle))),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-lg rounded-3xl border border-line bg-surface p-8 shadow-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-amber-500 text-xl text-white shadow-lg",
						children: "⚠️"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-xl font-semibold",
						children: "账户数据读取失败"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [APP_NAME$1, " · 已停止自动修复"]
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm text-muted",
					children: [
						"服务器上的 ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "rounded bg-accent-soft px-1",
							children: "data/accounts/accounts.json"
						}),
						" 读不出来（文件损坏或权限问题）。 为避免覆盖现有账号，系统已停止初始化与写入。"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm text-muted",
					children: [
						"请用 ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "data/backups" }),
						" 或备份的 accounts 目录恢复该文件后刷新；",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "不要" }),
						"重新初始化管理员，也不要删除 data。"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "btn-lg mt-6 w-full",
					type: "button",
					variant: "outline",
					onClick: () => window.location.reload(),
					children: "刷新重试"
				})
			]
		})
	});
}
function NoBookScreen({ onOut }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("app-bg flex min-h-screen min-h-dvh items-center justify-center px-4", themeClass(useApp((s) => s.uiStyle))),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-3xl border border-line bg-surface p-8 shadow-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-strong to-violet-500 text-xl text-white shadow-lg",
						children: "🏗️"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-xl font-semibold",
						children: "还没有台账"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [APP_NAME$1, " · 工地账目"]
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-muted",
					children: "这个账户没有自己的台账。请让管理员在「设置 → 这套台账的成员」里把你加进去。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "btn-lg mt-6 w-full",
					type: "button",
					variant: "outline",
					onClick: () => {
						authOp("logout").finally(() => {
							import("./nas-sync-C31pX2mG.js").then((m) => m.dropLocalLedger("退出登录"));
							onOut();
						});
					},
					children: "退出登录"
				})
			]
		})
	});
}
function AcctLogin({ onOk }) {
	const uiStyle = useApp((s) => s.uiStyle);
	const [username, setUsername] = import_react.useState("");
	const [pwd, setPwd] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		try {
			await authOp("login", {
				username,
				password: pwd
			});
			onOk();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "登录失败");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("app-bg flex min-h-screen min-h-dvh items-center justify-center px-4", themeClass(uiStyle)),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "w-full max-w-md rounded-3xl border border-line bg-surface p-8 shadow-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-strong to-violet-500 text-xl text-white shadow-lg",
						children: "🏗️"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-xl font-semibold",
						children: APP_NAME$1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "工地账目 · 一本台账说得清"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-muted",
					children: "每个账户各自的数据。以前设过总密码的，用户名填 admin，密码还是原来的。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "用户名" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "mt-1",
						value: username,
						onChange: (e) => setUsername(e.target.value),
						autoComplete: "username",
						autoFocus: true
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "密码" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "mt-1",
						type: "password",
						value: pwd,
						onChange: (e) => setPwd(e.target.value),
						autoComplete: "current-password"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "btn-lg mt-6 w-full",
					type: "submit",
					disabled: busy || !username || !pwd,
					children: "登录"
				})
			]
		})
	});
}
function WhoCard({ who }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 rounded-lg border border-line bg-surface px-3 py-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[10px] tracking-wide text-muted",
				children: "当前账户"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "truncate font-medium",
				children: who.name || who.username
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "truncate text-[11px] text-muted",
				children: [
					who.username,
					" ",
					who.role === "admin" ? "· 管理员" : "· 用户"
				]
			})
		]
	});
}
function AppShell() {
	useUnsavedNavigation();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const year = useApp((s) => s.year);
	const uiStyle = useApp((s) => s.uiStyle);
	const accessHash = useApp((s) => s.accessHash);
	import_react.useEffect(() => {
		const el = document.documentElement;
		el.classList.remove("theme-classic", "theme-apple", "theme-movie");
		if (uiStyle !== "v2") el.classList.add(uiStyle === "classic" ? "theme-classic" : uiStyle === "apple" ? "theme-apple" : "theme-movie");
		return () => el.classList.remove("theme-classic", "theme-apple", "theme-movie");
	}, [uiStyle]);
	const [open$2, setOpen] = import_react.useState(false);
	const [unlocked, setUnlocked] = import_react.useState(() => !accessHash);
	const [gate, setGate] = import_react.useState("boot");
	const [loggingOut, setLoggingOut] = import_react.useState(false);
	const [acct, setAcct] = import_react.useState("");
	const [who, setWho] = import_react.useState(null);
	const [, setPermTick] = import_react.useState(0);
	const refreshAttempt = import_react.useRef(0);
	import_react.useEffect(() => subscribePerms(() => setPermTick((n) => n + 1)), []);
	async function refreshGate(retryBook = false) {
		const attempt = ++refreshAttempt.current;
		const stale = () => attempt !== refreshAttempt.current;
		setGate("boot");
		try {
			const sync = await import("./nas-sync-C31pX2mG.js");
			if (stale()) return;
			sync.pauseNasSync();
			await sync.startNasSync();
			await useApp.persist.rehydrate();
			const s = await authStatus();
			if (stale()) return;
			setNasEnabled(s.persist);
			if (!s.persist || !s.user || !s.bookId) bindBookRequest("", "");
			setAcct(String(s.user?.name || s.user?.username || ""));
			setWho(s.user ? {
				name: String(s.user.name),
				username: String(s.user.username),
				role: String(s.user.role)
			} : null);
			setLivePerms(s.persist ? s.perms || [] : ["*"]);
			if (!s.persist) setGate("app");
			else if (s.broken) setGate("broken");
			else if (s.needSetup) setGate("setup");
			else if (!s.user) setGate("login");
			else if (!s.books.length) setGate("nobook");
			else {
				const owner = String(s.user.id || s.user.username || "");
				const bookId = String(s.bookId || "");
				if (!owner || !bookId) throw new Error("未确认当前账号或台账");
				const cacheOwner = sync.checkCacheOwner(owner, bookId);
				if (cacheOwner === "changed") sync.dropLocalLedger(`账号或台账变了（${owner}::${bookId}）`);
				sync.setCacheOwner(owner, bookId);
				await sync.detectNas();
				if (stale()) return;
				sync.resumeNasSync();
				await sync.pullNasLedger({ seed: !retryBook && cacheOwner !== "changed" });
				if (stale()) return;
				if (retryBook && !sync.currentPullApplied()) {
					setLivePerms([]);
					setGate("bookUnavailable");
					return;
				}
				setGate("app");
			}
			if (!s.persist || s.user && s.bookId && !s.broken && !s.needSetup) {
				const add = Number(new URLSearchParams(window.location.search).get("addYear") || 0);
				if (add >= 2e3 && add <= 2100) {
					useApp.getState().addYear(add);
					window.history.replaceState(null, "", window.location.pathname);
				}
			}
		} catch {
			if (stale()) return;
			setLivePerms([]);
			setGate(retryBook ? "bookUnavailable" : "unavailable");
		}
	}
	import_react.useEffect(() => {
		const onBookUnavailable = () => setGate("bookUnavailable");
		window.addEventListener("gongdi-book-unavailable", onBookUnavailable);
		refreshGate();
		return () => window.removeEventListener("gongdi-book-unavailable", onBookUnavailable);
	}, []);
	import_react.useEffect(() => {
		setUnlocked(!accessHash || gateUnlocked(accessHash));
	}, [accessHash]);
	import_react.useEffect(() => {
		setOpen(false);
	}, [pathname]);
	const logout = async () => {
		if (loggingOut || !confirmLeaveUnsaved("退出登录将关闭当前编辑页面")) return;
		if (acct) {
			setLoggingOut(true);
			try {
				const m = await import("./nas-sync-C31pX2mG.js");
				if (!await m.logoutNasAccount()) return;
				refreshAttempt.current += 1;
				m.dropLocalLedger("退出登录");
				bindBookRequest("", "");
				setGate("login");
				lockGate();
				toast.success("已退出登录");
			} catch (error$1) {
				toast.error(error$1 instanceof Error ? error$1.message : "退出登录失败，请重试。");
			} finally {
				setLoggingOut(false);
			}
			return;
		}
		lockGate();
		setUnlocked(false);
		toast.success("已退出登录");
	};
	if (gate === "boot") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-bg text-sm text-muted",
		children: "加载中…"
	});
	if (gate === "unavailable" || gate === "bookUnavailable") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-4 text-center text-sm text-muted",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: gate === "bookUnavailable" ? "台账操作已提交，当前台账尚未加载。请重新连接后再编辑。" : "暂时无法确认登录状态，请检查网络后重试。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: loggingOut,
				className: "rounded-lg border border-line-strong bg-surface px-4 py-2 text-ink",
				onClick: () => void refreshGate(gate === "bookUnavailable"),
				children: "重新连接"
			}),
			gate === "bookUnavailable" && acct && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: loggingOut,
				onClick: logout,
				children: "退出登录"
			})
		]
	});
	if (gate === "broken") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrokenAccountsScreen, {});
	if (gate === "setup") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SetupScreen, { onOk: () => void refreshGate() });
	if (gate === "login") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AcctLogin, { onOk: () => void refreshGate() });
	if (gate === "nobook") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoBookScreen, { onOut: () => void refreshGate() });
	if (accessHash && !unlocked && gate === "app" && !acct) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoginScreen, {
		accessHash,
		onOk: () => setUnlocked(true)
	});
	const visNav = NAV.filter((item) => {
		const p = NAV_PERM[item.to];
		return !p || can(p);
	});
	const visTabs = TABS.filter((item) => {
		const p = NAV_PERM[item.to];
		return !p || can(p);
	});
	const tabHit = visTabs.some((t) => t.to === "/" ? pathname === "/" : pathname === t.to || pathname.startsWith(t.to));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		inert: loggingOut,
		className: cn("app-bg min-h-screen min-h-dvh overflow-x-hidden text-ink", uiStyle === "classic" && "theme-classic", uiStyle === "apple" && "theme-apple", uiStyle === "movie" && "theme-movie"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: uiStyle === "classic" ? "mx-auto flex max-w-7xl" : "flex",
			children: [uiStyle === "classic" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "no-print hidden w-56 shrink-0 flex-col border-r border-line bg-bg-elevated px-4 py-6 md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {
						year,
						pathname
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookSwitcher, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YearSwitcher, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "mt-6 flex flex-col gap-1",
						children: visNav.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
							...item,
							active: pathname === item.to
						}, item.to))
					}),
					who ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhoCard, { who }) : null,
					accessHash || acct ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "mt-4 inline-flex items-center gap-2 text-xs text-muted hover:text-ink",
						onClick: logout,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3.5" }), " 退出登录"]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VersionLog, {})
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: cn("no-print sticky top-0 hidden h-screen w-[72px] shrink-0 flex-col items-center gap-1 border-r py-4 md:flex", uiStyle === "apple" ? "border-white/50 bg-white/55 backdrop-blur-2xl" : uiStyle === "movie" ? "border-white/50 bg-white/60 backdrop-blur-2xl" : "border-line bg-surface/90 backdrop-blur"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-strong to-violet-500 text-lg text-white shadow-lg",
						children: "🏗️"
					}),
					visNav.map((item) => {
						const active$1 = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(item.to);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: item.to,
							preload: false,
							title: item.label,
							className: cn("flex h-12 w-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] transition-colors duration-150", active$1 ? "bg-accent-soft text-accent-strong" : "text-muted hover:bg-accent-soft/60 hover:text-ink"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-[18px]" }), item.label]
						}, item.to);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-accent to-violet-500 text-sm font-semibold text-white",
						children: (who?.name || "账").slice(0, 1)
					}),
					who ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-14 truncate text-center text-[10px] text-muted",
						children: who.name
					}) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					uiStyle !== "classic" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: cn("no-print sticky top-0 z-30 hidden items-center gap-3 border-b px-6 py-3 backdrop-blur md:flex", uiStyle === "apple" ? "border-white/50 bg-white/50 backdrop-blur-2xl" : uiStyle === "movie" ? "border-white/50 bg-white/60 backdrop-blur-2xl" : "border-line bg-surface/80"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {
								year,
								pathname
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "min-w-0 flex-1" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookSwitcher, { compact: true }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YearSwitcher, { compact: true }),
							accessHash || acct ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								title: "退出登录",
								className: "flex h-9 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3 text-xs text-muted transition-colors hover:border-danger hover:text-danger",
								onClick: logout,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3.5" }), " 退出"]
							}) : null
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "no-print sticky top-0 z-30 flex items-center justify-between gap-2 overflow-x-auto border-b border-line bg-bg/95 px-3 py-2 backdrop-blur md:hidden",
						style: { paddingTop: "max(0.5rem, env(safe-area-inset-top))" },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {
							year,
							compact: true,
							pathname
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-w-0 items-center gap-1 [&_select]:shrink-0",
							children: [
								who ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mr-1 hidden min-w-0 text-right min-[400px]:block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "truncate text-xs font-medium",
										children: who.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "truncate text-[10px] text-muted",
										children: who.role === "admin" ? "管理员" : who.username
									})]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookSwitcher, { compact: true }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YearSwitcher, { compact: true })
							]
						})]
					}),
					open$2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "no-print space-y-1 border-b border-line bg-surface p-3 md:hidden",
						children: [
							visNav.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
								...item,
								active: pathname === item.to,
								onClick: () => setOpen(false)
							}, item.to)),
							who ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhoCard, { who }) : null,
							accessHash || acct ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "flex h-11 w-full items-center gap-2 rounded-sm px-3 text-sm text-muted",
								onClick: logout,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4" }), " 退出登录"]
							}) : null
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SyncUnsyncedBanner, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LedgerUndoBar, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
						className: "mx-auto w-full max-w-7xl px-3 pt-4 pb-20 md:px-8 md:pt-6 md:pb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "no-print mt-10 md:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VersionLog, {})
						})]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
			className: "no-print fixed inset-x-0 bottom-0 z-30 grid border-t border-line bg-surface/95 backdrop-blur md:hidden",
			style: {
				paddingBottom: "env(safe-area-inset-bottom, 0px)",
				gridTemplateColumns: `repeat(${visTabs.length + 1}, minmax(0, 1fr))`
			},
			children: [visTabs.map((item) => {
				const active$1 = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(item.to);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: item.to,
					preload: false,
					className: cn("flex min-h-12 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px]", active$1 ? "text-accent" : "text-muted"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-5" }), item.label]
				}, item.to);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-label": "菜单",
				"aria-expanded": open$2,
				className: cn("flex min-h-12 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px]", open$2 || !tabHit ? "text-accent" : "text-muted"),
				onClick: () => setOpen((v) => !v),
				children: [open$2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" }), " 菜单"]
			})]
		})]
	});
}
var APP_NAME = "台账";
const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover"
			},
			{ title: APP_NAME },
			{
				name: "description",
				content: "人员考勤、工资发放与合同台账"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-title",
				content: APP_NAME
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			}
		],
		links: [{
			rel: "icon",
			type: "image/svg+xml",
			href: "/favicon.svg"
		}]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "zh-CN",
		className: "antialiased",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeColor, {})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("noscript", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				style: {
					padding: 16,
					textAlign: "center"
				},
				children: "本系统需要浏览器允许脚本。请关闭拦截后刷新。"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				position: "top-center",
				richColors: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	})
});
function ThemeColor() {
	const uiStyle = useApp((s) => s.uiStyle);
	const colors = {
		classic: "#1e56a0",
		v2: "#4f6bf5",
		apple: "#0a84ff",
		movie: "#7c3aed"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
		name: "theme-color",
		content: uiStyle === "classic" ? colors.classic : colors[uiStyle] || colors.v2
	});
}
var $$splitComponentImporter$11 = () => import("./routes-B2Y8YWy9.js");
const Route$1 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./attendance-CxplSgec.js");
const Route$2 = createFileRoute("/attendance")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./audit-D9kID49H.js");
const Route$3 = createFileRoute("/audit")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./contracts-z9zTSY7d.js");
const Route$4 = createFileRoute("/contracts")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./export-Dbf_cWHV.js");
const Route$6 = createFileRoute("/export")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./files-Dm0Lm2vb.js");
const Route$7 = createFileRoute("/files")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
function lookupPage(kind) {
	const photo = kind === "ic";
	const title = photo ? "证件查询" : "我的考勤";
	const icon = photo ? "<rect x=\"6\" y=\"11\" width=\"48\" height=\"36\" rx=\"6\"/><circle cx=\"20\" cy=\"25\" r=\"5\"/><path d=\"M12 39c0-9 16-9 16 0M34 24h12m-12 9h9\"/>" : "<rect x=\"8\" y=\"12\" width=\"44\" height=\"40\" rx=\"6\"/><path d=\"M8 24h44M19 7v10M41 7v10M21 37l6 6 12-12\"/>";
	return new Response(`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="${photo ? "#edf4ff" : "#e6f6f2"}">
<title>${title}</title>
<link rel="stylesheet" href="/self-service.css">
<script defer src="/self-service.js"><\/script>
</head>
<body class="${kind}">
<main>
  <header>
    <div><div class="brand"><i></i>工地台账</div><h1>${title}</h1></div>
    <svg class="mark" viewBox="0 0 100 86" aria-hidden="true">
      <g transform="translate(38 9) rotate(14 30 30)" fill="currentColor" opacity=".17"><rect width="56" height="62" rx="12"/></g>
      <g transform="translate(8 8) rotate(-9 32 32)"><rect width="68" height="68" fill="currentColor" rx="15"/>
      <g transform="translate(4 5)" stroke="white" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" fill="none">${icon}</g></g>
    </svg>
  </header>
  <form autocomplete="off">
    <label for="name">姓名</label>
    <input id="name" autocomplete="off" enterkeyhint="next" placeholder="请输入本人姓名" maxlength="60" required>
    <label for="tail">身份证后四位</label>
    <div class="suffix">
      <input id="tail" inputmode="numeric" enterkeyhint="search" autocapitalize="characters" autocomplete="off" placeholder="请输入后四位" maxlength="4" required>
      <button type="button" id="letter" aria-label="末位填入 X">末位 X</button>
    </div>
    <p id="message" role="alert" hidden></p>
    <button id="submit" type="submit" disabled>查询${photo ? "证件" : "考勤"}</button>
    <noscript>请允许浏览器运行脚本后重新打开。</noscript>
  </form>
  <section id="result" hidden>
    <div class="who"><h2 id="person" tabindex="-1"></h2><button id="clear" type="button">重新查询</button></div>
    <div id="content"></div>
  </section>
  <footer><svg width="15" height="17" viewBox="0 0 16 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M8 1L15 4v5q0 5-7 8-7-3-7-8V4Z"/><path d="m5 9 2 2 4-5"/></svg><span id="notice">仅供本人查询，请妥善保管个人信息</span></footer>
</main>
<dialog aria-label="证件照片预览"><div class="tools"><button id="zoom">放大</button><button id="close">关闭</button></div><div class="viewer"><img id="full" alt=""></div></dialog>
</body></html>`, { headers: {
		"Content-Type": "text/html; charset=utf-8",
		"Cache-Control": "private, no-store",
		"Referrer-Policy": "same-origin",
		"X-Frame-Options": "DENY",
		"X-Robots-Tag": "noindex, noarchive",
		"Content-Security-Policy": "default-src 'none'; style-src 'self'; script-src 'self'; img-src data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
	} });
}
function checkSameOrigin(headers) {
	const origin = headers.get("origin") || headers.get("referer");
	if (!origin) return true;
	let host;
	try {
		host = new URL(origin).host.toLowerCase();
	} catch {
		return false;
	}
	return [headers.get("host"), headers.get("x-forwarded-host")].filter((h) => Boolean(h)).flatMap((h) => h.split(",")).map((h) => h.trim().toLowerCase()).filter(Boolean).includes(host);
}
var configFile = () => join(dataDir(), "accounts", "self-service.json");
var tooOften = "查询次数过多，请稍后再试。";
var noMatch = "无法核对身份，请检查姓名与身份证后四位，或联系管理员。";
var unavailable = "此查询暂未开放，请联系管理员。";
function reply(data, status = 200) {
	return Response.json(data, {
		status,
		headers: {
			"Cache-Control": "private, no-store",
			"X-Content-Type-Options": "nosniff"
		}
	});
}
var fail = (error$1, status) => reply({ error: error$1 }, status);
async function config$1() {
	let text;
	try {
		text = await readFile(configFile(), "utf8");
	} catch (e) {
		if (e.code === "ENOENT") return {
			ic: null,
			kq: null,
			revision: ""
		};
		throw e;
	}
	const c = JSON.parse(text);
	if (!c || typeof c.revision !== "string" || !c.revision || ![c.ic, c.kq].every((v) => v === null || typeof v?.book === "string" && v.book && safeBookId(v.book) === v.book && Array.isArray(v.identities) && v.identities.every((id) => typeof id === "string" && /^[a-f0-9]{64}$/.test(id)))) throw new Error("查询设置损坏");
	return {
		revision: c.revision,
		ic: c.ic,
		kq: c.kq
	};
}
function validSource(request) {
	const site = request.headers.get("sec-fetch-site");
	return (!site || site === "same-origin") && request.headers.get("x-self-service") === "1" && checkSameOrigin(request.headers);
}
async function readInput(request) {
	if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") ?? "")) return fail("请求格式不正确", 400);
	const limit = 1024;
	if (Number(request.headers.get("content-length")) > limit) return fail("输入过长", 413);
	try {
		const reader = request.body?.getReader();
		if (!reader) return fail("请填写信息", 400);
		const bytes = new Uint8Array(limit);
		let size = 0;
		for (;;) {
			const { value, done } = await reader.read();
			if (done) break;
			if (size + value.byteLength > limit) {
				await reader.cancel();
				return fail("输入过长", 413);
			}
			bytes.set(value, size);
			size += value.byteLength;
		}
		const input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
		if (input && typeof input === "object" && !Array.isArray(input)) return input;
	} catch {}
	return fail("输入格式不正确", 400);
}
function cardNumber(person$1) {
	return typeof person$1.idCard === "string" ? person$1.idCard.trim().toUpperCase() : "";
}
function identity(person$1) {
	const card = cardNumber(person$1);
	if (typeof person$1.id !== "string" || !person$1.id.trim() || !/^(?:\d{15}|\d{17}[\dX])$/.test(card)) return "";
	return createHash("sha256").update(JSON.stringify([
		person$1.id,
		nameKey(person$1.name),
		card
	])).digest("hex");
}
async function roster() {
	const data = await readStoredLedger();
	if (data.unreadable) throw new Error("台账不可读");
	const people = data.people ?? [];
	const ids = Array.from(indexPeopleByName(people).values(), (p) => p ? identity(p) : "").filter(Boolean).sort();
	return {
		ids,
		total: people.length,
		stamp: createHash("sha256").update(JSON.stringify(ids)).digest("hex")
	};
}
async function adminView(c, tenant) {
	const list = await roster().catch(() => null);
	const describe$2 = (grant) => !grant ? null : {
		current: grant.book === tenant.bookId,
		book: tenant.all.books.find((b) => b.id === grant.book)?.name || "台账已移除",
		otherBook: grant.book !== tenant.bookId && tenant.all.books.some((b) => b.id === grant.book),
		changed: !!list && grant.book === tenant.bookId && JSON.stringify(grant.identities) !== JSON.stringify(list.ids)
	};
	return reply({
		revision: c.revision,
		book: tenant.book?.name,
		ic: describe$2(c.ic),
		kq: describe$2(c.kq),
		eligible: list?.ids.length,
		total: list?.total,
		stamp: list?.stamp
	});
}
async function readLookupSettings(tenant) {
	if (!persistOn() || tenant.user?.role !== "admin" || !tenant.book) return fail("仅管理员可管理手机查询", 403);
	return adminView(await config$1(), tenant);
}
var updates = Promise.resolve();
async function writeLookupSettings(request, tenant) {
	if (!persistOn() || tenant.user?.role !== "admin" || !tenant.book) return fail("仅管理员可管理手机查询", 403);
	if (request.headers.get("x-expected-book") !== tenant.bookId || request.headers.get("x-expected-user") !== tenant.user.id) return fail("请在原台账刷新后再操作", 403);
	const input = await readInput(request);
	if (input instanceof Response) return input;
	const { kind, enabled, revision } = input;
	if (kind !== "ic" && kind !== "kq" || typeof enabled !== "boolean") return fail("设置不正确", 400);
	const admin = tenant.user;
	const next = updates.then(async () => {
		const c = await config$1();
		if (c.revision !== revision) return fail("查询设置已变化，请刷新后核对", 409);
		const previous = c[kind];
		if (enabled && previous && previous.book !== tenant.bookId) return fail("请先关闭原台账的入口", 409);
		if (!enabled && previous && previous.book !== tenant.bookId && tenant.all.books.some((b) => b.id === previous.book)) return fail("请先切换到已开启查询的台账", 409);
		const list = enabled ? await roster() : null;
		if (list && (!list.ids.length || list.stamp !== input.stamp)) return fail("可查询名单已变化或为空，请刷新后核对", 409);
		const grant = list ? {
			book: tenant.bookId,
			identities: list.ids
		} : null;
		const updated = {
			...c,
			[kind]: grant,
			revision: randomUUID()
		};
		const log = () => appendAudit({
			userId: admin.id,
			userName: admin.name,
			module: "设置",
			action: (enabled ? previous ? "重新授权" : "授权" : "关闭") + (kind === "ic" ? "证件查询" : "考勤查询"),
			detail: "手机自助查询 /" + kind + (list ? "，核对名单 " + list.ids.length + " 人" : "")
		});
		if (enabled && !(await log()).id) return fail("无法记录授权，入口未变更", 503);
		await atomicWriteFile(configFile(), JSON.stringify(updated));
		if (!enabled && !(await log().catch(() => null))?.id) return fail("已关闭入口，但未能写入操作记录，请刷新核对", 503);
		return adminView(updated, tenant);
	});
	updates = next.then(() => {}, () => {});
	return next;
}
var failures = /* @__PURE__ */ new Map();
var windowEnd = 0;
var requests = 0;
var active = 0;
function reserveAttempt(key) {
	const now = Date.now();
	for (const [id, state$1] of failures) if (state$1.until <= now) failures.delete(id);
	const state = failures.get(key) ?? {
		count: 0,
		until: now + 10 * 6e4
	};
	if (state.count >= 5) return false;
	state.count++;
	failures.set(key, state);
	return true;
}
async function selfLookup(request, kind) {
	if (!persistOn()) return fail(unavailable, 403);
	if (!validSource(request)) return fail("请从查询页面提交", 403);
	if (Date.now() >= windowEnd) {
		windowEnd = Date.now() + 6e4;
		requests = 0;
	}
	if (++requests > 120 || active >= 6) return fail(tooOften, 429);
	active++;
	try {
		const c = await config$1();
		const grant = c[kind];
		if (!grant) return fail(unavailable, 403);
		const book = grant.book;
		const input = await readInput(request);
		if (input instanceof Response) return input;
		const name = typeof input.name === "string" ? nameKey(input.name) : "";
		const tail = typeof input.tail === "string" ? input.tail.trim().toUpperCase() : "";
		if (!name || name.length > 60 || /[\x00-\x1f]/.test(name) || !/^\d{3}[\dX]$/.test(tail)) return fail(noMatch, 400);
		const key = createHash("sha256").update(JSON.stringify([book, name])).digest("hex");
		if (!reserveAttempt(key)) return fail(tooOften, 429);
		const accounts = await resolveTenant(new Request(request.url));
		if (accounts.broken || accounts.needSetup || !accounts.all.books.some((b) => b.id === book)) return fail(unavailable, 403);
		return await runWithBook(book, async () => {
			const data = await readStoredLedger();
			if (data.unreadable) return fail("暂时无法读取，请稍后再试。", 503);
			const people = data.people ?? [];
			const person$1 = indexPeopleByName(people).get(name);
			if (!person$1 || !grant.identities.includes(identity(person$1)) || !cardNumber(person$1).endsWith(tail)) return fail(noMatch, 403);
			failures.delete(key);
			const result = kind === "ic" ? await readBookCredentials(name, people.map((p) => nameKey(p.name))) : workerAttendance(name, data.attendance ?? []);
			if (!result) return fail(noMatch, 403);
			if (!(await appendAudit({
				userName: "手机自助查询",
				action: kind === "ic" ? "查看证件" : "查看考勤",
				module: "查询",
				detail: "身份核对通过"
			})).id) return fail("暂时无法查询，请联系管理员。", 503);
			if (await ledgerRevision() !== ledgerRevisionValue(data)) return fail("台账已变化，请重新查询。", 409);
			if ((await config$1()).revision !== c.revision) return fail("入口设置已变化，请重新查询。", 409);
			return reply({
				name,
				...result
			});
		});
	} catch {
		return fail("暂时无法查询，请稍后再试。", 503);
	} finally {
		active--;
	}
}
const Route$8 = createFileRoute("/ic")({ server: { handlers: {
	GET: async () => lookupPage("ic"),
	POST: async ({ request }) => selfLookup(request, "ic")
} } });
var $$splitComponentImporter$5 = () => import("./import-CAfSmWze.js");
const Route$9 = createFileRoute("/import")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
const Route$11 = createFileRoute("/kq")({ server: { handlers: {
	GET: async () => lookupPage("kq"),
	POST: async ({ request }) => selfLookup(request, "kq")
} } });
var $$splitComponentImporter$4 = () => import("./payments-GsPEe4UV.js");
const Route$12 = createFileRoute("/payments")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./people-RfesY5ai.js");
const Route$13 = createFileRoute("/people")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./photos-BeWOEOvv.js");
const Route$14 = createFileRoute("/photos")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./query-BkzHjbfL.js");
const Route$15 = createFileRoute("/query")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./settings-B2y5qU4J.js");
const Route$16 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
const Route$17 = createFileRoute("/api/audit")({ server: { handlers: {
	GET: async ({ request }) => {
		if (!persistOn()) return Response.json({ entries: [] });
		return withTenant(request, async () => Response.json({ entries: await readAudit() }), "audit.view");
	},
	POST: async ({ request }) => {
		if (!persistOn()) return Response.json({ ok: false }, { status: 400 });
		let body;
		try {
			body = await request.json();
		} catch {
			return Response.json({ error: "请求体不是合法 JSON" }, { status: 400 });
		}
		if (!body.action?.trim()) return Response.json({ error: "缺少操作" }, { status: 400 });
		const t = await resolveTenant(request);
		return withTenant(request, () => withAuditTransaction(async (tx) => {
			if (tx.unreadable) return Response.json({
				error: "操作记录文件读取失败，已拒绝写入以免覆盖历史。请从 data/backups 恢复该文件。",
				corrupt: true
			}, { status: 503 });
			try {
				const entry = await tx.append({
					userId: t.user?.id || "",
					userName: t.user?.name || t.user?.username || "",
					action: body.action.trim().slice(0, 80),
					detail: String(body.detail || "").slice(0, 400),
					module: String(body.module || "").slice(0, 40)
				});
				return Response.json({
					ok: true,
					entry
				});
			} catch (err) {
				await logServer("error", "操作记录写入失败", {
					action: body.action,
					error: String(err)
				});
				return Response.json({ error: "操作记录写入失败，请检查 data 目录权限" }, { status: 500 });
			}
		}), "ledger.write");
	},
	PUT: async ({ request }) => {
		if (!persistOn()) return Response.json({ ok: false }, { status: 400 });
		if ((await resolveTenant(request)).user?.role !== "admin") return Response.json({ error: "只有管理员能改操作记录" }, { status: 403 });
		let body;
		try {
			body = await request.json();
		} catch {
			return Response.json({ error: "请求体不是合法 JSON" }, { status: 400 });
		}
		if (!body.id) return Response.json({ error: "缺少 id" }, { status: 400 });
		return withTenant(request, () => withAuditTransaction(async (tx) => {
			const list = tx.entries;
			if (tx.unreadable || !list.length) return Response.json({ error: "读取操作记录失败，已拒绝写入（避免清空历史）" }, { status: 409 });
			const next = list.map((e) => e.id === body.id ? {
				...e,
				action: body.action != null ? String(body.action).slice(0, 80) : e.action,
				detail: body.detail != null ? String(body.detail).slice(0, 400) : e.detail,
				module: body.module != null ? String(body.module).slice(0, 40) : e.module
			} : e);
			await tx.replace(next);
			return Response.json({ ok: true });
		}));
	},
	DELETE: async ({ request }) => {
		if (!persistOn()) return Response.json({ ok: false }, { status: 400 });
		if ((await resolveTenant(request)).user?.role !== "admin") return Response.json({ error: "只有管理员能删操作记录" }, { status: 403 });
		const url = new URL(request.url);
		const id = url.searchParams.get("id") || "";
		const ids = (url.searchParams.get("ids") || id).split(",").filter(Boolean);
		return withTenant(request, (t) => withAuditTransaction(async (tx) => {
			const list = tx.entries;
			if (tx.unreadable || !list.length) return Response.json({ error: "读取操作记录失败，已拒绝写入（避免清空历史）" }, { status: 409 });
			const doomed = list.filter((e) => ids.includes(e.id));
			const trace = await tx.append({
				userId: t.user?.id || "",
				userName: t.user?.name || t.user?.username || "",
				action: "删除操作记录",
				module: "审计",
				detail: `删除 ${doomed.length} 条：${doomed.map((e) => e.id).join(",").slice(0, 280)}`
			});
			await tx.replace(tx.entries.filter((e) => e.id === trace.id || !ids.includes(e.id)));
			return Response.json({
				ok: true,
				removed: doomed.length
			});
		}));
	}
} } });
const Route$18 = createFileRoute("/api/auth")({ server: { handlers: {
	GET: async ({ request }) => {
		if (!persistOn()) return Response.json({
			persist: false,
			needSetup: false,
			user: null,
			books: []
		});
		const data = await ensureAccounts();
		const { resolveTenant: resolveTenant$1, publicUser, memberList, accountsUnreadable, ACCOUNTS_BROKEN_MSG } = await import("./accounts.server-BHx5_RCI.js");
		const { hasPerm } = await import("./perms-DDwe0HZX.js");
		const t = await resolveTenant$1(request);
		if (accountsUnreadable()) return Response.json({
			persist: true,
			broken: true,
			needSetup: false,
			user: null,
			books: [],
			error: ACCOUNTS_BROKEN_MSG
		}, { status: 503 });
		const manage = Boolean(t.user && (t.user.role === "admin" || t.book?.ownerId === t.user.id || hasPerm(t.perms, "members.manage")));
		return Response.json({
			persist: true,
			needSetup: t.needSetup,
			user: t.user ? publicUser(t.user) : null,
			books: t.books,
			bookId: t.bookId,
			perms: t.perms,
			members: t.book ? memberList(t.book, data.users) : [],
			users: t.user && (t.user.role === "admin" || manage) ? data.users.map(publicUser) : []
		});
	},
	POST: async ({ request }) => {
		if (!persistOn()) return Response.json({ error: "未开启 NAS 持久化" }, { status: 400 });
		return handleAuthPost(request);
	}
} } });
function backupRejectReason(buf) {
	if (!(buf ? buf.length : 0)) return "备份内容为空（0 字节）";
	if (!hasPrefix(buf, [
		80,
		75,
		3,
		4
	]) && !hasPrefix(buf, [
		80,
		75,
		5,
		6
	])) return "备份内容不是 xlsx 文件（没有 xlsx/zip 文件头），已拒绝写入";
	if (!hasBytes(buf, "xl/")) return "备份内容不是 xlsx 文件（缺少 xl/ 工作簿目录），已拒绝写入";
	if (!hasBytes(buf, [
		80,
		75,
		5,
		6
	])) return "备份内容像是被截断或损坏的 xlsx（缺少 zip 结尾目录），已拒绝写入";
	return "";
}
function hasPrefix(buf, bytes) {
	if (buf.length < bytes.length) return false;
	for (let i = 0; i < bytes.length; i++) if (buf[i] !== bytes[i]) return false;
	return true;
}
function hasBytes(buf, needle) {
	const n = typeof needle === "string" ? [...needle].map((c) => c.charCodeAt(0)) : needle;
	if (!n.length || buf.length < n.length) return false;
	const first = n[0];
	for (let i = 0; i <= buf.length - n.length; i++) {
		if (buf[i] !== first) continue;
		let ok = true;
		for (let j = 1; j < n.length; j++) if (buf[i + j] !== n[j]) {
			ok = false;
			break;
		}
		if (ok) return true;
	}
	return false;
}
const Route$19 = createFileRoute("/api/backup")({ server: { handlers: { POST: async ({ request }) => {
	if (!persistOn()) return Response.json({ ok: false }, { status: 400 });
	return withTenant(request, async (tenant) => {
		if (Number(request.headers.get("content-length") || 0) > 50 * 1024 * 1024) return Response.json({ error: "备份太大" }, { status: 413 });
		const buf = Buffer.from(await request.arrayBuffer());
		if (buf.length > 50 * 1024 * 1024) return Response.json({ error: "备份太大" }, { status: 413 });
		const bad = backupRejectReason(buf);
		if (bad) return Response.json({
			error: `${bad}，已拒绝写入，现有备份未被改动`,
			invalid: true
		}, { status: 400 });
		const saved = await saveBackup(buf, tenant.bookId);
		return saved ? Response.json({
			ok: true,
			...saved
		}) : Response.json({ error: "备份未保存" }, { status: 500 });
	}, "export.use");
} } } });
function kindOf$2(v) {
	if (v === "report" || v === "invoice" || v === "receipt" || v === "attendance" || v === "contract" || v === "expense" || v === "payout" || v === "insurance") return v;
	return null;
}
function kindView(kind) {
	if (kind === "report" || kind === "invoice" || kind === "receipt" || kind === "contract") return "contracts.view";
	if (kind === "expense" || kind === "payout") return "expenses.view";
	if (kind === "insurance") return "insurance.view";
	return "attendance.view";
}
function kindEdit(kind) {
	if (kind === "report" || kind === "invoice" || kind === "receipt" || kind === "contract") return "contracts.edit";
	if (kind === "expense" || kind === "payout") return "expenses.edit";
	if (kind === "insurance") return "insurance.edit";
	return "attendance.edit";
}
var MIME = {
	".pdf": "application/pdf",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".xml": "application/xml",
	".ofd": "application/ofd",
	".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	".xls": "application/vnd.ms-excel"
};
const Route$20 = createFileRoute("/api/doc")({ server: { handlers: {
	GET: async ({ request }) => {
		if (!persistOn()) return new Response("not found", { status: 404 });
		const url = new URL(request.url);
		const id = url.searchParams.get("id") || "";
		const kind = kindOf$2(url.searchParams.get("kind"));
		if (!id || !kind) return new Response("bad request", { status: 400 });
		return withTenant(request, async () => {
			const hit = await findDoc(id, kind);
			if (!hit) return new Response("not found", { status: 404 });
			const mime = MIME[`.${(hit.fileName.split(".").pop() || "").toLowerCase()}`] || "application/octet-stream";
			const disposition = mime === "application/pdf" || mime.startsWith("image/") ? "inline" : "attachment";
			return new Response(new Uint8Array(hit.buf), { headers: {
				"Content-Type": mime,
				"Content-Disposition": `${disposition}; filename="${encodeURIComponent(hit.fileName.replace(/[\r\n]/g, ""))}"`,
				"Cache-Control": "no-store",
				"X-Content-Type-Options": "nosniff"
			} });
		}, kindView(kind));
	},
	PUT: async ({ request }) => {
		if (!persistOn()) return Response.json({ ok: false }, { status: 400 });
		const t = await gateTenant(request);
		if (t instanceof Response) return t;
		if (Number(request.headers.get("content-length") || 0) > 50 * 1024 * 1024) return Response.json({ error: "文件太大，最大 50MB" }, { status: 413 });
		let form;
		try {
			form = await request.formData();
		} catch {
			return Response.json({ error: "请用 multipart/form-data 上传文件" }, { status: 400 });
		}
		const id = String(form.get("id") || "");
		const kind = kindOf$2(String(form.get("kind") || ""));
		const file = form.get("file");
		if (!id || !kind || !(file instanceof File)) return Response.json({ ok: false }, { status: 400 });
		if (file.size === 0) return Response.json({ error: "文件为空，请选择有内容的文件" }, { status: 400 });
		if (!docIdWritable(id)) return Response.json({ error: "记录编号不合法（去掉非法字符后为空），无法保存文件" }, { status: 400 });
		if (Buffer.byteLength(file.name, "utf8") > 180) return Response.json({ error: "文件名太长（最多 180 字节），请改短一点再上传" }, { status: 400 });
		if (file.size > 50 * 1024 * 1024) return Response.json({ error: "文件太大，最大 50MB" }, { status: 413 });
		const replace = String(form.get("replace") || "") === "1";
		const denied = await needDenied(request, t, kindEdit(kind));
		if (denied) return denied;
		const buf = Buffer.from(await file.arrayBuffer());
		return runInTenant(t, async () => {
			const saved = await saveDoc(id, kind, buf, file.name, { replace });
			return Response.json({
				ok: true,
				fileName: saved || file.name
			});
		});
	},
	DELETE: async ({ request }) => {
		if (!persistOn()) return Response.json({ ok: false }, { status: 400 });
		const url = new URL(request.url);
		const id = url.searchParams.get("id") || "";
		const kind = kindOf$2(url.searchParams.get("kind"));
		if (!id || !kind) return Response.json({ ok: false }, { status: 400 });
		return withTenant(request, async (t) => {
			await removeDocFile(id, kind);
			await auditTenantDelete(t, {
				action: "删除影像",
				module: "影像资料",
				detail: `${DOC_CN[kind] || kind} ${id}（服务端记录）`
			});
			return Response.json({ ok: true });
		}, kindEdit(kind));
	}
} } });
var MAX_LEDGER_MB_CAP = 4096;
const GZIP_ENCODINGS = new Set(["gzip", "x-gzip"]);
var OFF_VALUES = new Set([
	"off",
	"0",
	"false",
	"no",
	"disable",
	"disabled"
]);
function parsePositiveNumber(raw, fallback, max) {
	const n = typeof raw === "number" ? raw : Number(String(raw ?? "").trim());
	if (!Number.isFinite(n) || n <= 0) return fallback;
	return Math.min(n, max);
}
function parseLedgerMaxMb(raw = process.env.LEDGER_MAX_MB) {
	return parsePositiveNumber(raw, 32, MAX_LEDGER_MB_CAP);
}
function ledgerMaxBytes(raw = process.env.LEDGER_MAX_MB) {
	return Math.max(1, Math.floor(parseLedgerMaxMb(raw) * 1024 * 1024));
}
function parseGzipSwitch(raw) {
	const v = typeof raw === "string" ? raw.trim().toLowerCase() : "";
	return !OFF_VALUES.has(v);
}
function ledgerGzipEnabled(raw = process.env.LEDGER_GZIP) {
	return parseGzipSwitch(raw);
}
function encodingTokens(header) {
	return (header || "").split(",").map((t) => t.trim().toLowerCase()).filter((t) => t && t !== "identity");
}
function acceptsGzip(header) {
	for (const part of (header || "").split(",")) {
		const [rawToken, ...params] = part.split(";");
		const token = rawToken.trim().toLowerCase();
		if (token !== "gzip" && token !== "*") continue;
		const q = params.map((p) => p.trim().toLowerCase()).find((p) => p.startsWith("q="));
		if (q) {
			const val = Number.parseFloat(q.slice(2));
			if (Number.isFinite(val) && val <= 0) continue;
		}
		return true;
	}
	return false;
}
function isTooLarge(err) {
	const code = err?.code;
	return code === "ERR_BUFFER_TOO_LARGE" || code === "ERR_OUT_OF_RANGE";
}
function tooLargeMessage(maxBytes, raw = process.env.LEDGER_MAX_MB) {
	return `台账内容超过服务器上限（解压后 > ${parseLedgerMaxMb(raw)}MB），已拒绝保存。请确认上传的是一本工地台账，必要时请管理员调整 LEDGER_MAX_MB。`;
}
function decodeRequestBody(buf, header, maxBytes = ledgerMaxBytes()) {
	const tokens = encodingTokens(header);
	if (!tokens.length) {
		if (buf.length > maxBytes) return {
			ok: false,
			status: 413,
			error: tooLargeMessage(maxBytes),
			reason: "too-large"
		};
		return {
			ok: true,
			text: buf.toString("utf8")
		};
	}
	const unknown$1 = [...new Set(tokens.filter((t) => !GZIP_ENCODINGS.has(t)))];
	if (unknown$1.length) return {
		ok: false,
		status: 400,
		error: `不支持的请求压缩格式（content-encoding: ${unknown$1.join(", ")}）`,
		reason: "unknown-encoding"
	};
	let cur = buf;
	for (let i = 0; i < tokens.length; i += 1) {
		let next;
		try {
			next = gunzipSync(cur, { maxOutputLength: maxBytes });
		} catch (err) {
			if (isTooLarge(err)) return {
				ok: false,
				status: 413,
				error: tooLargeMessage(maxBytes),
				reason: "too-large"
			};
			if (i === 0) return {
				ok: false,
				status: 400,
				error: "解压失败：请求体不是合法的 gzip 数据",
				reason: "bad-gzip"
			};
			break;
		}
		cur = next;
	}
	if (cur.length > maxBytes) return {
		ok: false,
		status: 413,
		error: tooLargeMessage(maxBytes),
		reason: "too-large"
	};
	return {
		ok: true,
		text: cur.toString("utf8")
	};
}
const Route$21 = createFileRoute("/api/health")({ server: { handlers: { GET: async () => Response.json({
	persist: persistOn(),
	ok: true,
	ledgerGzip: ledgerGzipEnabled(),
	backupKeep: backupKeepCount()
}) } } });
const REPO = (process.env.UPDATE_REPO || "qq987985/gongdi-ledger").trim();
const DEFAULT_IMAGE = (process.env.GONGDI_IMAGE || "ghcr.1ms.run/qq987985/gongdi-ledger:latest").trim();
const SOCK = "/var/run/docker.sock";
const HELPER_NAME = "gongdi-updater";
const HELPER_OWNER = "io.gongdi-ledger.updater-for";
function dockerMessage(raw) {
	const t = (raw || "").trim();
	if (!t) return "";
	try {
		const j = JSON.parse(t);
		if (j && typeof j.message === "string" && j.message.trim()) return j.message.trim();
	} catch {}
	return t.slice(0, 400);
}
function dockerReq(method, path, opts = {}) {
	return new Promise((resolve$1, reject) => {
		const o = opts;
		let body = o.body;
		if (body === void 0 && o.stream === void 0 && Object.keys(opts).length > 0) body = opts;
		let data = body == null ? null : typeof body === "string" ? body : JSON.stringify(body);
		if (data == null && method.toUpperCase() === "POST") data = "{}";
		const req = nodeHTTP.request({
			socketPath: SOCK,
			path,
			method,
			headers: data ? {
				"Content-Type": "application/json",
				"Content-Length": Buffer.byteLength(data)
			} : {}
		}, (res) => {
			const chunks = [];
			res.on("data", (c) => chunks.push(c));
			res.on("end", () => {
				const raw = Buffer.concat(chunks).toString("utf8");
				if ((res.statusCode || 0) >= 300) return reject(Object.assign(new Error(dockerMessage(raw) || String(res.statusCode)), { statusCode: res.statusCode }));
				if (opts.stream) {
					for (const line of raw.split("\n").filter(Boolean)) try {
						const j = JSON.parse(line);
						if (j.error) return reject(new Error(j.error));
					} catch {}
					return resolve$1(raw);
				}
				if (!raw) return resolve$1({});
				try {
					resolve$1(JSON.parse(raw));
				} catch {
					resolve$1({ raw });
				}
			});
		});
		req.on("error", reject);
		if (data) req.write(data);
		req.end();
	});
}
function splitImage(ref) {
	const s = String(ref || "").trim();
	const i = s.lastIndexOf(":");
	if (i <= 0 || s.slice(i).includes("/")) return {
		repo: s || DEFAULT_IMAGE,
		tag: "latest"
	};
	return {
		repo: s.slice(0, i),
		tag: s.slice(i + 1)
	};
}
async function selfContainer() {
	const host = (process.env.HOSTNAME || "").trim();
	if (host) try {
		return await dockerReq("GET", `/containers/${encodeURIComponent(host)}/json`);
	} catch {}
	try {
		const cg = await readFile("/proc/self/cgroup", "utf8");
		const m = cg.match(/([0-9a-f]{64})/) || cg.match(/docker[-/]([0-9a-f]{12,})/i);
		if (m) return await dockerReq("GET", `/containers/${m[1]}/json`);
	} catch {}
	const mine = (await dockerReq("GET", "/containers/json") || []).find((c) => (c.Names || []).some((n) => n.replace(/^\//, "") === "attendance-app"));
	if (mine) return await dockerReq("GET", `/containers/${mine.Id}/json`);
	throw new Error("找不到当前容器");
}
async function pullImage(ref) {
	const { repo, tag } = splitImage(ref);
	const full = `${repo}:${tag}`;
	const errors = [];
	for (const path of [`/images/create?fromImage=${encodeURIComponent(repo)}&tag=${encodeURIComponent(tag)}`, `/images/create?fromImage=${encodeURIComponent(full)}`]) try {
		await dockerReq("POST", path, { stream: true });
		return;
	} catch (e) {
		errors.push(e instanceof Error ? e.message : String(e));
	}
	throw new Error(`${ref} 拉取失败：${errors.join("；").slice(0, 400) || "未知原因"}`);
}
function sameImageId(a, b) {
	const norm = (x$1) => String(x$1 || "").trim().toLowerCase().replace(/^sha256:/, "");
	const x = norm(a);
	const y = norm(b);
	return Boolean(x && y && x === y);
}
async function imageIdOf(ref) {
	if (!ref) return "";
	try {
		const j = await dockerReq("GET", `/images/${encodeURIComponent(ref)}/json`);
		return String(j?.Id || "");
	} catch {
		return "";
	}
}
function pickRemovableImages(images, usedImageIds, currentImageId) {
	const used = new Set(usedImageIds.map((x) => String(x || "").toLowerCase().replace(/^sha256:/, "")).filter(Boolean));
	const out = [];
	for (const img of images || []) {
		const id = String(img?.Id || "");
		const tags = (img?.RepoTags || []).filter((t) => Boolean(t) && t !== "<none>:<none>");
		if (!tags.some((t) => /gongdi-ledger/i.test(t))) continue;
		const norm = id.toLowerCase().replace(/^sha256:/, "");
		if (!norm) continue;
		if (sameImageId(id, currentImageId)) continue;
		if (used.has(norm)) continue;
		out.push({
			id,
			tags,
			size: Number(img?.Size || 0)
		});
	}
	return out;
}
function usedImageIdsOf(containers, exitedHelperId) {
	const out = [];
	for (const c of containers || []) {
		if (exitedHelperId && c.Id === exitedHelperId && c.State === "exited") continue;
		const id = String(c?.ImageID || c?.Image || "");
		if (id) out.push(id);
	}
	return out;
}
function ownsUpdateHelper(helper, ownerName) {
	if (!ownerName || helper.Name !== "/gongdi-updater" || !helper.Id) return false;
	const config$2 = helper.Config;
	if (config$2?.Labels?.["io.gongdi-ledger.updater-for"] !== void 0) return config$2.Labels[HELPER_OWNER] === ownerName;
	const cmd = config$2?.Cmd;
	if (cmd?.length !== 3 || cmd[0] !== "node" || cmd[1] !== "-e" || !cmd[2]?.includes("process.env.GONGDI_JOB") || !cmd[2].includes(".gondi-next.json")) return false;
	try {
		const job = JSON.parse(config$2?.Env?.find((e) => e.startsWith("GONGDI_JOB="))?.slice(11) || "");
		return job.name === ownerName && /^[a-f0-9]{64}$/.test(job.oldId) && Boolean(config$2?.Image) && job.create?.Image === config$2?.Image;
	} catch {
		return false;
	}
}
async function inspectUpdateHelper() {
	try {
		return await dockerReq("GET", `/containers/${HELPER_NAME}/json`);
	} catch (err) {
		if (err.statusCode === 404) return null;
		throw err;
	}
}
function exitedUpdateHelper(helper, ownerName) {
	return helper && ownsUpdateHelper(helper, ownerName) && helper.State?.Status === "exited" && helper.State.Running === false ? helper.Id : void 0;
}
async function removePreviousHelper(ownerName) {
	const helper = await inspectUpdateHelper();
	if (!helper) return;
	if (!ownsUpdateHelper(helper, ownerName)) throw new Error("更新助手名称已被其他容器占用，请检查 Docker 容器名称");
	const id = exitedUpdateHelper(helper, ownerName);
	if (!id) throw new Error("已有更新助手正在准备或执行，稍后再试");
	await dockerReq("DELETE", `/containers/${encodeURIComponent(id)}`);
}
async function currentExitedHelper() {
	const helper = await inspectUpdateHelper();
	if (!helper) return;
	const me = await selfContainer();
	return exitedUpdateHelper(helper, String(me?.Name || "").replace(/^\//, ""));
}
async function staleHelperContainer() {
	try {
		return Boolean(await currentExitedHelper());
	} catch {
		return false;
	}
}
async function listLocalImages() {
	const [raw, containers, me] = await Promise.all([
		dockerReq("GET", "/images/json?all=1"),
		dockerReq("GET", "/containers/json?all=1"),
		selfContainer().catch(() => null)
	]);
	const helper = (containers || []).some((c) => c.Names?.includes("/gongdi-updater")) ? await inspectUpdateHelper().catch(() => null) : null;
	const usedIds = usedImageIdsOf(containers || [], exitedUpdateHelper(helper, String(me?.Name || "").replace(/^\//, "")));
	const currentId = String(me?.Image || "");
	const all = (raw || []).filter((img) => (img?.RepoTags || []).some((t) => t && /gongdi-ledger/i.test(t))).map((img) => ({
		id: String(img.Id || ""),
		tags: (img.RepoTags || []).filter((t) => t && t !== "<none>:<none>"),
		size: Number(img.Size || 0)
	}));
	const removable = pickRemovableImages(raw || [], usedIds, currentId);
	return {
		images: all,
		removable,
		totalBytes: removable.reduce((s, x) => s + x.size, 0)
	};
}
async function pruneLocalImages() {
	let helperRemoved = false;
	try {
		const id = await currentExitedHelper();
		if (id) {
			await dockerReq("DELETE", `/containers/${encodeURIComponent(id)}`);
			helperRemoved = true;
			await appendUpdateLog("[应用] 已删除更新容器 gongdi-updater（它只是一次性的临时容器）");
		}
	} catch {}
	const { removable } = await listLocalImages();
	const removed = [];
	const errors = [];
	let freed = 0;
	for (const img of removable) try {
		await dockerReq("DELETE", `/images/${encodeURIComponent(img.id)}?noprune=1`);
		removed.push(img);
		freed += img.size;
	} catch (e) {
		errors.push(`${img.tags[0] || img.id.slice(7, 19)}：${e instanceof Error ? e.message : String(e)}`);
	}
	await logServer("info", "清理旧镜像", {
		count: removed.length,
		freed,
		errors: errors.length
	});
	await appendUpdateLog(removed.length ? `[应用] 已清理 ${removed.length} 个旧镜像，释放约 ${(freed / 1048576).toFixed(0)} MB` : "[应用] 清理旧镜像：没有可清理的镜像");
	return {
		removed,
		freed,
		errors,
		helperRemoved
	};
}
function uniqueImages(list) {
	const out = [];
	for (const x of list) {
		const s = String(x || "").trim();
		if (s && !out.includes(s)) out.push(s);
	}
	return out;
}
var updateLogQueue = Promise.resolve();
function appendUpdateLog(text) {
	const root = dataDir();
	if (!root) return Promise.resolve();
	const line = `${(/* @__PURE__ */ new Date()).toISOString()} ${text}\n`;
	updateLogQueue = updateLogQueue.then(async () => {
		try {
			await mkdir(join(root, "logs"), { recursive: true });
			await appendFile(join(root, "logs", "update.log"), line, "utf8");
		} catch {}
	}, () => {});
	return updateLogQueue;
}
var LOG_TAIL_LINES = 120;
var LOG_TAIL_BYTES = 64 * 1024;
async function tailFile(path) {
	try {
		const raw = await readFile(path, "utf8");
		let text = raw;
		if (raw.length > LOG_TAIL_BYTES) {
			const cut = raw.slice(-LOG_TAIL_BYTES);
			const nl = cut.indexOf("\n");
			text = nl >= 0 ? cut.slice(nl + 1) : cut;
		}
		const lines = text.trimEnd().split("\n");
		return lines.slice(Math.max(0, lines.length - LOG_TAIL_LINES)).join("\n");
	} catch (e) {
		if (e?.code === "ENOENT") return "";
		return `[读取失败] ${e instanceof Error ? e.message : String(e)}`;
	}
}
async function readUpdateLog() {
	const root = dataDir();
	if (!root) return {
		log: "",
		errorText: "",
		note: "未开启 NAS 持久化，本机运行没有更新日志",
		helper: ""
	};
	const [log, errorText, helper] = await Promise.all([
		tailFile(join(root, "logs", "update.log")),
		tailFile(join(root, ".gondi-update-error.txt")),
		helperReport()
	]);
	return {
		log,
		errorText,
		helper,
		note: log || errorText || helper ? "" : "还没有更新记录（data/logs/update.log 不存在）"
	};
}
async function helperReport() {
	try {
		const j = await inspectUpdateHelper();
		if (!j?.Id || !ownsUpdateHelper(j, String((await selfContainer())?.Name || "").replace(/^\//, ""))) return "";
		const st = j?.State || {};
		const when = (t) => t && !t.startsWith("0001") ? String(t).slice(11, 19) : "";
		return `${st.Running ? `更新容器：正在运行（${when(st.StartedAt)} 启动）` : `更新容器：已退出（exit ${st.ExitCode ?? "?"}${when(st.FinishedAt) ? `，${when(st.FinishedAt)}` : ""}）`}\n${await readContainerLogs(j.Id, 80) || "（更新容器没有任何输出）"}`;
	} catch {
		return "";
	}
}
async function readContainerLogs(id, tail = 120) {
	const r = await dockerReq("GET", `/containers/${encodeURIComponent(id)}/logs?stdout=1&stderr=1&tail=${tail}`);
	return (typeof r === "string" ? r : String(r?.raw || "")).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/\r\n/g, "\n").trimEnd();
}
var cache = {
	at: 0,
	data: null
};
var windowsCache;
function portableHome() {
	const h = process.env.GONGDI_HOME?.trim();
	if (h) return h;
	if (process.env.GONGDI_PORTABLE === "1") return process.cwd();
	return "";
}
function isPortable() {
	if (process.env.GONGDI_PORTABLE === "1") return true;
	return process.platform === "win32" && Boolean(portableHome());
}
function parseRemoteTag(s) {
	return String(s || "").trim().replace(/^win-/, "").replace(/^v/i, "").replace(/\s+\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\s*$/, "").split(/\s+/)[0] || "";
}
function normalizeVersion(v) {
	const n = parseRemoteTag(v);
	if (/^\d+$/.test(n)) return Number(n) >= 10 ? `0.0.${n}` : `${n}.0.0`;
	return n || "0.0.0";
}
function isNewerVersion(remote, local) {
	const a = normalizeVersion(remote).split(".").map((x) => parseInt(x, 10) || 0);
	const b = normalizeVersion(local).split(".").map((x) => parseInt(x, 10) || 0);
	while (a.length < 3) a.push(0);
	while (b.length < 3) b.push(0);
	for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
	return false;
}
function ghHeaders(extra = {}) {
	const h = {
		Accept: "application/vnd.github+json",
		"User-Agent": "gongdi-ledger",
		...extra
	};
	const tok = (process.env.UPDATE_TOKEN || process.env.GITHUB_TOKEN || "").trim();
	if (tok) h.Authorization = `Bearer ${tok}`;
	return h;
}
function isGithubApi(url) {
	return new URL(url).hostname === "api.github.com";
}
async function hasDockerSock() {
	try {
		await access(SOCK, constants.R_OK);
		return true;
	} catch {
		return false;
	}
}
async function localVersion() {
	const text = await readVersionText();
	return parseRemoteTag(String(text || "").split(/\r?\n/).find((l) => l.trim()) || "1.0.2");
}
async function fetchWithTimeout(url, headers = {}, ms = 4500) {
	return fetch(url, {
		headers: {
			"User-Agent": "gongdi-ledger",
			...headers
		},
		redirect: "follow",
		signal: AbortSignal.timeout(ms)
	});
}
function firstVersionLine(text) {
	return parseRemoteTag(String(text || "").split(/\r?\n/).find((l) => l.trim()) || "");
}
function pickNewer(a, b) {
	if (!a) return b || "";
	if (!b) return a;
	return isNewerVersion(b, a) ? b : a;
}
function windowsRelease(data) {
	if (!data || typeof data !== "object") return null;
	const { tag_name: tag, draft, prerelease, assets, body } = data;
	if (typeof tag !== "string" || draft || prerelease || !Array.isArray(assets)) return null;
	const remote = /^(?:win-)?v?(\d+\.\d+\.\d+)$/i.exec(tag)?.[1];
	if (!remote) return null;
	const page = `https://github.com/${REPO}/releases/tag/${encodeURIComponent(tag)}`;
	for (const raw of assets) {
		if (!raw || typeof raw !== "object") continue;
		const { name, size, browser_download_url: download, state } = raw;
		if (typeof name !== "string" || !/^[\w.-]*windows[\w.-]*\.zip$/i.test(name) || typeof size !== "number" || !Number.isSafeInteger(size) || size <= 0 || state !== "uploaded" || typeof download !== "string") continue;
		const url = `https://github.com/${REPO}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(name)}`;
		if (download !== url) continue;
		return {
			remote,
			url,
			name,
			size,
			page,
			notes: typeof body === "string" ? body : ""
		};
	}
	return null;
}
async function fetchWindowsRelease(fresh) {
	if (!fresh && windowsCache && Date.now() - windowsCache.at < 120 * 1e3) return {
		data: windowsCache.data,
		available: true
	};
	const endpoint = `https://api.github.com/repos/${REPO}/releases?per_page=100`;
	const empty = {
		remote: "",
		page: `https://github.com/${REPO}/releases`
	};
	for (const url of [
		endpoint,
		`https://gh-proxy.com/${endpoint}`,
		`https://ghfast.top/${endpoint}`
	]) try {
		const response = await fetchWithTimeout(url, url === endpoint ? ghHeaders() : {});
		if (!response.ok) continue;
		const list = await response.json();
		if (!Array.isArray(list)) continue;
		let latest = null;
		for (const release of list) {
			const hit = windowsRelease(release);
			if (hit && (!latest || isNewerVersion(hit.remote, latest.remote))) latest = hit;
		}
		windowsCache = latest ? {
			at: Date.now(),
			data: latest
		} : void 0;
		return {
			data: latest || empty,
			available: true
		};
	} catch {}
	return {
		data: empty,
		available: false
	};
}
async function versionFromResponse(res) {
	if (!res.ok) throw new Error(String(res.status));
	const text = await res.text();
	const trimmed = text.trim();
	if (trimmed.startsWith("{")) try {
		const data = JSON.parse(trimmed);
		if (data.content && data.encoding === "base64") return { remote: firstVersionLine(Buffer.from(data.content, "base64").toString("utf8")) };
		let tag = parseRemoteTag(data.tag_name || data.name || "");
		if (!/\d+(?:\.\d+)*/.test(tag)) {
			const m = String(data.body || "").match(/\d+\.\d+\.\d+/);
			if (m) tag = m[0];
		}
		if (tag) return {
			remote: tag,
			notes: data.body || "",
			page: data.html_url || ""
		};
	} catch {}
	if (trimmed.startsWith("<")) throw new Error("html");
	const remote = firstVersionLine(text);
	if (!remote) throw new Error("empty");
	return { remote };
}
async function raceSources(urls, headersFor) {
	return await new Promise((resolve$1) => {
		let left = urls.length;
		let best = null;
		let settled = false;
		const finish = () => {
			if (settled) return;
			settled = true;
			resolve$1(best);
		};
		if (!urls.length) return finish();
		for (const url of urls) fetchWithTimeout(url, headersFor(url)).then(versionFromResponse).then((hit) => {
			if (!(hit && hit.remote)) return;
			best = best ? {
				...best,
				...hit,
				remote: pickNewer(best.remote, hit.remote),
				notes: hit.notes || best.notes,
				page: hit.page || best.page
			} : {
				notes: "",
				page: "",
				...hit
			};
			setTimeout(finish, 500);
		}).catch(() => {}).finally(() => {
			left--;
			if (left <= 0) finish();
		});
		setTimeout(finish, 5500);
	});
}
var shaCache = {
	at: 0,
	sha: ""
};
async function latestCommitShort() {
	if (shaCache.sha && Date.now() - shaCache.at < 600 * 1e3) return shaCache.sha;
	const urls = [
		`https://api.github.com/repos/${REPO}/commits/main`,
		`https://gh-proxy.com/https://api.github.com/repos/${REPO}/commits/main`,
		`https://ghfast.top/https://api.github.com/repos/${REPO}/commits/main`
	];
	for (const u of urls) try {
		const res = await fetchWithTimeout(u, isGithubApi(u) ? ghHeaders() : {});
		if (!res.ok) continue;
		const j = await res.json();
		const sha = String(j?.sha || "").replace(/[^0-9a-f]/gi, "").slice(0, 7);
		if (sha) {
			shaCache = {
				at: Date.now(),
				sha
			};
			return sha;
		}
	} catch {}
	return "";
}
async function fetchGithub(fresh = false) {
	if (!fresh && cache.data && cache.data.remote && Date.now() - cache.at < 120 * 1e3) return cache.data;
	const out = {
		remote: "",
		notes: "",
		page: ""
	};
	const versionUrls = [
		`https://api.github.com/repos/${REPO}/contents/VERSION.txt`,
		`https://raw.githubusercontent.com/${REPO}/main/VERSION.txt`,
		`https://gh-proxy.com/https://raw.githubusercontent.com/${REPO}/main/VERSION.txt`,
		`https://ghfast.top/https://raw.githubusercontent.com/${REPO}/main/VERSION.txt`,
		`https://gh.ddlc.top/https://raw.githubusercontent.com/${REPO}/main/VERSION.txt`,
		`https://cdn.jsdelivr.net/gh/${REPO}@main/VERSION.txt`,
		`https://fastly.jsdelivr.net/gh/${REPO}@main/VERSION.txt`,
		`https://cdn.jsdmirror.com/gh/${REPO}@main/VERSION.txt`
	];
	const releaseUrls = [
		`https://api.github.com/repos/${REPO}/releases/latest`,
		`https://gh-proxy.com/https://api.github.com/repos/${REPO}/releases/latest`,
		`https://ghfast.top/https://api.github.com/repos/${REPO}/releases/latest`
	];
	const headersFor = (url) => {
		if (isGithubApi(url) && url.includes("/contents/")) return ghHeaders({ Accept: "application/vnd.github.raw" });
		return isGithubApi(url) ? ghHeaders() : {};
	};
	const [fromFile, fromRelease] = await Promise.all([raceSources(versionUrls, headersFor), raceSources(releaseUrls, headersFor)]);
	for (const hit of [fromRelease, fromFile]) {
		if (!hit) continue;
		out.remote = pickNewer(out.remote, hit.remote);
		if (hit.notes) out.notes = hit.notes;
		if (hit.page) out.page = hit.page;
	}
	if (!out.page) out.page = `https://github.com/${REPO}/releases/latest`;
	if (out.remote) cache = {
		at: Date.now(),
		data: out
	};
	else cache = {
		at: 0,
		data: null
	};
	return out;
}
function parseImageVersion(rawLog) {
	const m = String(rawLog || "").replace(/[^\x20-\x7e\r\n]/g, "\n").match(/(?:^|\n)\s*v?(\d+\.\d+\.\d+)\s*(?:\r?\n|$)/);
	return m ? m[1] : "";
}
async function imageVersionOf(ref) {
	let id = "";
	try {
		const created = await dockerReq("POST", "/containers/create", { body: {
			Image: ref,
			Entrypoint: [],
			Cmd: ["cat", "/app/VERSION.txt"],
			WorkingDir: "/app",
			Tty: true,
			HostConfig: {
				NetworkMode: "none",
				AutoRemove: false
			}
		} });
		id = String(created?.Id || "");
		if (!id) return "";
		await dockerReq("POST", `/containers/${encodeURIComponent(id)}/start`);
		const logs = await dockerReq("GET", `/containers/${encodeURIComponent(id)}/logs?stdout=1&stderr=1`);
		return parseImageVersion(typeof logs === "string" ? logs : String(logs?.raw || ""));
	} catch {
		return "";
	} finally {
		if (id) try {
			await dockerReq("DELETE", `/containers/${encodeURIComponent(id)}?force=1`);
		} catch {}
	}
}
function buildImageCandidates(opts) {
	const repoOf = (ref) => {
		const s = String(ref || "").trim();
		if (!s || !s.includes("/")) return "";
		const i = s.lastIndexOf(":");
		const repo = i > s.lastIndexOf("/") ? s.slice(0, i) : s;
		return repo ? repo.replace(/^https?:\/\//, "").replace(/\/+$/, "") : "";
	};
	const mine = repoOf(opts.current) || repoOf(opts.gongdiImage) || DEFAULT_IMAGE.split(":")[0];
	const short = String(opts.shortSha || "").replace(/[^0-9a-f]/gi, "").slice(0, 7);
	const repos = uniqueImages([
		mine,
		"ghcr.1ms.run/qq987985/gongdi-ledger",
		"ghcr.io/qq987985/gongdi-ledger"
	]);
	const out = [];
	if (short) for (const r of repos) out.push(`${r}:sha-${short}`);
	for (const r of repos) out.push(`${r}:latest`);
	return uniqueImages([
		...out,
		opts.gongdiImage,
		opts.defaultImage
	]);
}
async function checkUpdate(fresh = false) {
	const local = await localVersion();
	const portable = isPortable();
	const docker = await hasDockerSock();
	const windows = portable ? await fetchWindowsRelease(fresh) : null;
	const latest = windows ? windows.data : await fetchGithub(fresh);
	const remote = latest.remote || "";
	const newer = remote ? isNewerVersion(remote, local) : false;
	let mode = "manual";
	if (portable) mode = "windows";
	else if (docker) mode = "docker";
	const canApply = newer && (mode === "windows" && Boolean(latest.url) || mode === "docker");
	let error$1 = "";
	let hint = "";
	if (windows && !remote) if (windows.available) hint = "GitHub Releases 暂无已发布的 Windows 安装包。";
	else error$1 = "暂时无法读取 GitHub 的 Windows 发布，请稍后重新检查。";
	else if (!remote) error$1 = "暂时连不上 GitHub。仓库已经公开的话，多半是飞牛访问 GitHub 被拦了，点「检查更新」再试一次。";
	else if (mode === "manual" && newer) hint = "飞牛请先运行一次「一键拉取」，这次会打开自动更新。以后 GitHub 出新版就能在软件里点更新。";
	return {
		portable,
		docker,
		mode,
		canApply,
		local,
		remote,
		newer,
		url: latest.url,
		name: latest.name,
		size: latest.size,
		notes: latest.notes,
		page: latest.page,
		error: error$1,
		hint
	};
}
const UPDATER_SCRIPT = `const http=require("node:http");
const fs=require("node:fs");
const nodePath=require("node:path");
const DATA_DIR=process.env.DATA_DIR||"/data";
// 进展既写 stdout（docker logs gongdi-updater 能看到），也追加到 data/logs/update.log。
// 教训（1.7.10）：这段脚本以前是**语法错误**的 —— 模板字符串里的 \\n 变成了真换行，
// 生成的 .cjs 里字符串字面量跨行，node 直接 SyntaxError 退出，容器又被 AutoRemove 删掉，
// 于是「更新已受理」之后再无任何痕迹、容器也没换。第一步就先落一行「我起来了」。
function log(msg){
  const line=new Date().toISOString()+" "+msg;
  try{console.log(line)}catch(e){}
  try{fs.mkdirSync(nodePath.join(DATA_DIR,"logs"),{recursive:true})}catch(e){}
  try{fs.appendFileSync(nodePath.join(DATA_DIR,"logs","update.log"),line+"\\n")}catch(e){}
}
function fail(msg){
  log("更新失败: "+msg);
  try{fs.writeFileSync(nodePath.join(DATA_DIR,".gondi-update-error.txt"),new Date().toISOString()+"\\n"+msg+"\\n")}catch(e){}
}
function docker(method,apiPath,body){
  return new Promise((resolve,reject)=>{
    let data=body==null?null:typeof body==="string"?body:JSON.stringify(body);
    if(data==null&&method==="POST")data="{}";
    const req=http.request({socketPath:"/var/run/docker.sock",path:apiPath,method,headers:data?{"Content-Type":"application/json","Content-Length":Buffer.byteLength(data)}:{}},res=>{
      const chunks=[];
      res.on("data",c=>chunks.push(c));
      res.on("end",()=>{
        const raw=Buffer.concat(chunks).toString("utf8");
        if(res.statusCode>=300) return reject(new Error(raw.slice(0,400)||String(res.statusCode)));
        if(!raw) return resolve({});
        try{resolve(JSON.parse(raw))}catch{resolve({raw})}
      });
    });
    req.on("error",reject);
    if(data) req.write(data);
    req.end();
  });
}
// 就绪校验的等待窗口（秒）：最多等 READY_SECONDS，其中「没有健康检查的镜像」要连续 Running 满
// STABLE_SECONDS 秒才算就绪（拿不到健康检查时，这是唯一能证明「不是起来就退」的信号）。
const READY_SECONDS=30;
const STABLE_SECONDS=8;
// 等新容器**真的在服务**："start" 返回 200 只说明进程被拉起来了。
//   - Running===false / Restarting → 立刻判失败（带退出码，写进 update.log）
//   - 有健康检查（Dockerfile 的 HEALTHCHECK，新镜像都有）→ 以 healthy/unhealthy 为准
//   - 没有健康检查（更早的镜像）→ 连续 Running 满 STABLE_SECONDS 秒算就绪
async function waitReady(id,seconds,stableSeconds){
  const deadline=Date.now()+seconds*1000;
  const stableAt=Date.now()+stableSeconds*1000;
  let last="等待中";
  while(Date.now()<deadline){
    let st=null;
    try{st=await docker("GET","/containers/"+id+"/json")}catch(e){last="读取容器状态失败："+String((e&&e.message)||e)}
    if(st){
      const s=st.State||{};
      const health=(s.Health&&s.Health.Status)||"";
      if(s.Running===false) return {ok:false,reason:"新容器已退出（exit "+String(s.ExitCode==null?"?":s.ExitCode)+"）"};
      if(s.Restarting) return {ok:false,reason:"新容器在反复重启（Restarting=true）"};
      if(health==="unhealthy") return {ok:false,reason:"新容器健康检查未通过（unhealthy）"};
      if(health==="healthy") return {ok:true,reason:"健康检查通过"};
      if(!health&&Date.now()>=stableAt) return {ok:true,reason:"已连续运行 "+stableSeconds+" 秒（该镜像没有健康检查）"};
      last=health?("健康检查 "+health):"运行中";
    }
    await new Promise(r=>setTimeout(r,1000));
  }
  return {ok:false,reason:"等了 "+seconds+" 秒仍未就绪（"+last+"）"};
}
(async()=>{
  const job=JSON.parse(process.env.GONGDI_JOB||"null");
  if(!job||!job.create||!job.proof||!Array.isArray(job.roots)) throw new Error("更新任务缺少数据挂载核对信息");
  const proofPath=nodePath.join(DATA_DIR,".gondi-next.json");
  const proof=JSON.stringify({proof:job.proof});
  if(fs.readFileSync(proofPath,"utf8")!==proof) throw new Error("助手未读到原台账目录内的本次更新标记，原容器继续运行");
  fs.mkdirSync(nodePath.join(DATA_DIR,"logs"),{recursive:true});
  fs.appendFileSync(nodePath.join(DATA_DIR,"logs","update.log"),new Date().toISOString()+" 已核实助手能写入台账更新日志\\n");
  log("更新容器已启动：新镜像 "+String(job.create.Image||"")+"，待替换容器 "+String(job.oldId||"").slice(0,12));
  await new Promise(r=>setTimeout(r,2500));
  const nextName=job.name+"-next-"+job.proof;
  // 先用临时名把新容器创建出来：镜像/挂载/配置有问题会在这一步失败，
  // 此时老容器还活着、业务不中断（原实现先删老容器，创建一失败就直接没服务了）。
  const created=await docker("POST","/containers/create?name="+encodeURIComponent(nextName),job.create);
  log("新容器已创建 "+String(created.Id||"").slice(0,12)+"（临时名 "+nextName+"）");
  // 在老容器仍服务时检查新容器实际挂载，并通过 Docker 从未启动的新容器读回本次标记。
  try{
    const old=await docker("GET","/containers/"+job.oldId+"/json");
    const next=await docker("GET","/containers/"+created.Id+"/json");
    function relevant(container){
      if(!Array.isArray(container.Mounts)) throw new Error("Docker 没有返回实际挂载清单");
      const long=(container.HostConfig&&container.HostConfig.Mounts)||[];
      const inside=(a,b)=>a===b||b.startsWith(a.endsWith("/")?a:a+"/");
      return container.Mounts.filter(m=>job.roots.some(root=>inside(root,m.Destination)||inside(m.Destination,root))).map(m=>{
        const spec=long.find(s=>s.Target===m.Destination);
        const subpath=spec&&spec.VolumeOptions&&spec.VolumeOptions.Subpath||"";
        return JSON.stringify([m.Destination,m.Type,m.Type==="volume"?m.Name:m.Source,m.RW,m.Propagation||"",subpath]);
      }).sort();
    }
    if(JSON.stringify(relevant(old))!==JSON.stringify(relevant(next))) throw new Error("新旧容器的台账或影像挂载不一致");
    const archive=await docker("GET","/containers/"+created.Id+"/archive?path="+encodeURIComponent(proofPath));
    if(typeof archive.raw!=="string"||!archive.raw.includes(proof)) throw new Error("新容器无法读到原台账中的本次更新标记");
    log("已核实新容器接入原数据目录");
  }catch(error){
    try{await docker("DELETE","/containers/"+created.Id+"?force=true")}catch(e){}
    throw new Error("挂载核对失败，原容器继续运行："+String((error&&error.message)||error));
  }
  // 停止请求的回执可能丢失。只有确认旧进程已经退出，才能让候选写同一份台账。
  try{
    await docker("POST","/containers/"+job.oldId+"/stop?t=12");
  }catch(error){
    const old=await docker("GET","/containers/"+job.oldId+"/json").catch(()=>null);
    if(old?.State?.Status!=="exited" || old.State.Running!==false){
      await docker("DELETE","/containers/"+created.Id).catch(()=>{});
      throw new Error("无法确认原容器已停止，候选容器未启动："+String(error.message||error));
    }
  }
  log("老容器已停止");
  async function rename(id,name){
    try{await docker("POST","/containers/"+id+"/rename?name="+encodeURIComponent(name))}
    catch(error){
      const actual=await docker("GET","/containers/"+id+"/json").catch(()=>null);
      if(actual?.Name!=="/"+name) throw error;
    }
  }
  try{
    await docker("POST","/containers/"+created.Id+"/start");
    log("新容器已启动");
    const ready=await waitReady(created.Id,READY_SECONDS,STABLE_SECONDS);
    if(!ready.ok) throw new Error("新容器未就绪："+ready.reason);
    log("新容器已就绪："+ready.reason);
    // 原容器保留到正式名字接管成功。如果改名失败，恢复原名后可直接重启旧容器。
    await rename(job.oldId,job.name+"-previous-"+job.proof);
    await rename(created.Id,job.name);
  }catch(error){
    const reason=String(error.message||error);
    try{await docker("DELETE","/containers/"+created.Id+"?force=true")}
    catch(removeError){throw new Error(reason+"；无法确认候选容器已移除，已保留原容器以免双写，请检查 Docker 状态："+String(removeError.message||removeError))}
    try{
      await rename(job.oldId,job.name);
      await docker("POST","/containers/"+job.oldId+"/start");
      log("已回滚：老容器 "+job.name+" 仍在运行");
    }catch(rollbackError){throw new Error(reason+"；恢复原容器失败："+String(rollbackError.message||rollbackError))}
    throw new Error(reason+"，已回滚到原容器");
  }
  log("已接管名称 "+job.name);
  // 新服务已经接管。清理只交给 Docker 删除已停止的旧容器及未被引用的镜像。
  try{
    await docker("DELETE","/containers/"+job.oldId);
    const oldImage=job.oldImage||"";
    const newImage=(await docker("GET","/images/"+encodeURIComponent(job.create.Image)+"/json")).Id||"";
    if(oldImage&&newImage&&oldImage!==newImage){
      await docker("DELETE","/images/"+encodeURIComponent(oldImage)+"?noprune=1");
      log("已清理旧镜像 "+(oldImage+"").slice(0,19));
    }
  }catch(error){
    log("旧容器或镜像待清理："+String(error.message||error));
  }
  log("更新成功，已启动 "+job.name);
  try{fs.unlinkSync(nodePath.join(DATA_DIR,".gondi-next.json"))}catch(e){}
  try{fs.unlinkSync(nodePath.join(DATA_DIR,".gondi-updater.cjs"))}catch(e){}
})().catch(e=>{
  fail(String((e&&e.message)||e));
  process.exit(1);
});
`;
function contains(root, path) {
	return root === path || path.startsWith(root.endsWith("/") ? root : root + "/");
}
function absolute(path) {
	if (!posix.isAbsolute(path) || path.split("/").includes("..")) throw new Error("更新需要可核对的容器绝对挂载路径");
	return posix.resolve(path);
}
function bindParts(bind) {
	const fields = bind.split(":");
	if (fields.length === 1 || fields.length === 2 && !fields[1].startsWith("/")) return {
		source: "",
		target: absolute(fields[0]),
		mode: fields[1] || ""
	};
	if (fields.length > 3 || !fields[0]) throw new Error("无法核对现有 Docker 短格式挂载，请检查容器配置");
	return {
		source: fields[0],
		target: absolute(fields[1]),
		mode: fields[2] || ""
	};
}
function planUpdateMounts(inspect, dataPath) {
	const host = inspect.HostConfig || {};
	if (host.AutoRemove || host.VolumesFrom?.length) throw new Error("当前容器设置了自动删除或继承其他容器的挂载，一键更新无法保证回滚，请使用原部署配置更新");
	const points = /* @__PURE__ */ new Map();
	for (const p of inspect.Mounts || []) {
		const target = absolute(p.Destination);
		if (points.has(target)) throw new Error("同一目录存在多个挂载，无法核对数据来源");
		points.set(target, p);
	}
	for (const path of Object.keys(host.Tmpfs || {})) {
		const target = absolute(path);
		if (points.has(target) && points.get(target)?.Type !== "tmpfs") throw new Error("临时挂载遮挡了原容器目录");
		points.set(target, {
			Type: "tmpfs",
			Destination: target,
			RW: true
		});
	}
	const mounts = [];
	const configured = /* @__PURE__ */ new Set();
	function configuredPoint(target) {
		if (configured.has(target)) throw new Error("容器挂载配置重复，已暂停更新");
		configured.add(target);
		const point = points.get(target);
		if (!point) throw new Error("挂载配置与 Docker 实际挂载不一致，已暂停更新");
		return point;
	}
	function volumeName(point) {
		if (!point.Name) throw new Error("Docker 未返回原数据卷名称，已暂停更新以免接入空卷");
		return point.Name;
	}
	const binds = (host.Binds || []).map((entry) => {
		const { source, target, mode } = bindParts(entry);
		const p = configuredPoint(target);
		if (p.Type === "volume") {
			const name = volumeName(p);
			if (!source) return [
				name,
				target,
				...mode ? [mode] : []
			].join(":");
			if (source !== name) throw new Error("配置的卷名与原数据卷不一致");
		} else if (p.Type !== "bind" || source !== p.Source) throw new Error("无法核对现有绑定挂载的实际来源");
		return entry;
	});
	for (const original of host.Mounts || []) {
		const target = absolute(original.Target);
		if (original.Type === "tmpfs" && !points.has(target)) points.set(target, {
			Type: "tmpfs",
			Destination: target,
			RW: true
		});
		const p = configuredPoint(target);
		if (original.Type !== p.Type) throw new Error("Docker 挂载类型与配置不一致");
		if (p.Type === "volume") {
			const name = volumeName(p);
			if (original.Source && original.Source !== name) throw new Error("长格式挂载与实际卷名不一致");
			mounts.push({
				...original,
				Source: name
			});
		} else {
			if (p.Type === "bind" && original.Source !== p.Source) throw new Error("长格式绑定挂载与实际来源不一致");
			mounts.push({ ...original });
		}
	}
	for (const [target, p] of points) {
		if (configured.has(target)) continue;
		if (p.Type === "volume") mounts.push({
			Type: "volume",
			Source: volumeName(p),
			Target: target,
			ReadOnly: !p.RW,
			VolumeOptions: { NoCopy: true }
		});
		else if (p.Type !== "tmpfs") throw new Error("存在无法从原容器配置还原的挂载，已暂停更新");
	}
	const root = absolute(dataPath);
	if (root === "/") throw new Error("DATA_DIR 不能是容器根目录");
	const roots = [root];
	for (const item of inspect.Config?.Env || []) {
		const m = /^(PHOTO_DIR|PHOTO_ID_DIR|PHOTO_BANK_DIR|PHOTO_IC_DIR)=(.+)$/.exec(item);
		if (m && m[2].trim()) roots.push(absolute(m[2].trim()));
	}
	function backing(path, writable) {
		const match = [...points.entries()].filter(([target]) => contains(target, path)).sort(([a], [b]) => b.length - a.length)[0];
		if (!match || !["bind", "volume"].includes(match[1].Type)) throw new Error(path + " 没有可核对的持久化挂载。请先备份资料并将此目录迁入持久化卷，再更新");
		if (typeof match[1].RW !== "boolean") throw new Error("Docker 未返回挂载的读写状态");
		if (writable && !match[1].RW) throw new Error(path + " 是只读挂载，无法写入更新记录");
		return match;
	}
	for (const path of roots) backing(path, path === root);
	for (const [target] of points) if (roots.some((path) => contains(path, target))) backing(target, false);
	for (const name of [
		".gondi-next.json",
		".gondi-update-error.txt",
		".gondi-updater.cjs"
	]) if (points.has(posix.join(root, name))) throw new Error("更新标记有独立文件挂载，无法核实原数据目录");
	const helperMounts = [];
	function helperMount(path, writable) {
		const [target, p] = backing(path, writable);
		const suffix = posix.relative(target, path);
		const m = {
			Type: p.Type,
			Target: path,
			ReadOnly: !p.RW
		};
		if (p.Type === "bind") {
			if (!p.Source) throw new Error("Docker 未返回绑定挂载的来源");
			m.Source = posix.join(absolute(p.Source), suffix);
		} else {
			m.Source = volumeName(p);
			const subpath = mounts.find((mount) => absolute(mount.Target) === target)?.VolumeOptions?.Subpath || "";
			if (posix.isAbsolute(subpath) || subpath.split("/").includes("..")) throw new Error("无法核对数据卷子目录");
			const subdir = posix.join(subpath, suffix);
			m.VolumeOptions = {
				NoCopy: true,
				...subdir !== "." ? { Subpath: subdir } : {}
			};
		}
		helperMounts.push(m);
	}
	helperMount(root, true);
	const logs = posix.join(root, "logs");
	if (backing(logs, true)[0] !== backing(root, true)[0]) helperMount(logs, true);
	for (const [target] of points) if (contains(logs, target) && target !== logs) throw new Error("更新日志有独立文件挂载，无法核实助手写入位置");
	const [, socket] = backing(SOCK, false);
	if (socket.Type !== "bind") throw new Error("Docker 套接字必须来自可核对的绑定挂载");
	helperMount(SOCK, false);
	if (new Set(helperMounts.map((m) => m.Target)).size !== helperMounts.length) throw new Error("更新数据与套接字路径重复");
	return {
		hostConfig: {
			...host,
			Binds: binds,
			Mounts: mounts
		},
		helperMounts,
		roots
	};
}
function checkVolumeSubpathApi(mounts, apiVersion) {
	if (!mounts.some((mount) => mount.VolumeOptions?.Subpath)) return;
	const version$1 = /^(\d+)\.(\d+)$/.exec(apiVersion || "");
	if (!version$1 || (+version$1[1] === 1 ? +version$1[2] < 45 : +version$1[1] < 2)) throw new Error("当前 Docker 版本无法核实卷的子目录挂载，请升级 Docker 或按原部署配置更新");
}
var HELPER_PROBE_MS = 3200;
async function applyDockerUpdate() {
	if (!await hasDockerSock()) {
		await appendUpdateLog("[应用] 放弃自动更新：没有 /var/run/docker.sock（容器未挂载）");
		return {
			ok: false,
			error: "还不能自动更新。请到飞牛运行一次「一键拉取」，以后就能在软件里点更新。"
		};
	}
	const me = await selfContainer();
	await logServer("info", "开始一键更新（Docker）", { currentImage: String(me.Config?.Image || "") });
	const name = String(me.Name || "/attendance-app").replace(/^\//, "") || "attendance-app";
	const current = String(me.Config?.Image || "");
	await appendUpdateLog(`[应用] 开始更新（Docker）：当前镜像 ${current || "(未知)"}`);
	const dataPath = dataDir();
	if (!dataPath) throw new Error("未设置 DATA_DIR，无法核对持久化台账的位置");
	if (await realpath(dataPath) !== resolve(dataPath)) throw new Error("DATA_DIR 含符号链接，请使用实际持久化目录更新");
	const { hostConfig, helperMounts, roots } = planUpdateMounts(me, dataPath);
	if (helperMounts.some((mount) => mount.VolumeOptions?.Subpath)) checkVolumeSubpathApi(helperMounts, (await dockerReq("GET", "/version"))?.ApiVersion);
	let image = "";
	const local = await localVersion();
	const shortSha = await latestCommitShort();
	const candidates = buildImageCandidates({
		current,
		gongdiImage: process.env.GONGDI_IMAGE,
		defaultImage: DEFAULT_IMAGE,
		shortSha
	});
	if (shortSha) await appendUpdateLog(`[应用] 本次优先按提交 ${shortSha} 的标签拉取（绕开 latest 的缓存）`);
	let lastErr = "拉镜像失败";
	let pickedVersion = "";
	const stale = [];
	const currentId = await imageIdOf(current || image);
	for (const ref of candidates) {
		try {
			await pullImage(ref);
		} catch (e) {
			lastErr = e instanceof Error ? e.message : String(e);
			await logServer("warn", "拉取镜像失败", {
				ref,
				error: lastErr
			});
			continue;
		}
		const ver = await imageVersionOf(ref);
		const id = await imageIdOf(ref);
		if (local && ver && !isNewerVersion(ver, local)) {
			stale.push(`${ref}（镜像是 ${ver}）`);
			lastErr = "";
			await logServer("warn", "拉到的镜像不比本机新", {
				ref,
				imageVersion: ver,
				local
			});
			await appendUpdateLog(`[应用] ${ref} 里的版本是 ${ver}，不比本机 ${local} 新，改试下一个源`);
			continue;
		}
		if (!ver && sameImageId(id, currentId)) {
			stale.push(ref);
			lastErr = "";
			await logServer("warn", "拉到的镜像与当前运行的完全相同（镜像站缓存未刷新）", {
				ref,
				id
			});
			await appendUpdateLog(`[应用] ${ref} 仍是当前版本（读不到镜像内版本号，按镜像 ID 判定），改试下一个源`);
			continue;
		}
		image = ref;
		pickedVersion = ver;
		lastErr = "";
		await logServer("info", "拉取镜像成功", {
			ref,
			id: id || "(未知)",
			imageVersion: ver || "(未知)"
		});
		await appendUpdateLog(`[应用] 已拉取镜像 ${ref}（镜像内版本 ${ver || "未知"}）`);
		break;
	}
	if (!image) {
		if (stale.length) throw new Error(`镜像站返回的还是当前版本（${stale.join("、")}），没有可替换的新镜像。已停止更新，容器和台账都没有改动。通常是镜像加速站缓存还没刷新，等 5–10 分钟再点一次即可；急用可把 compose 里的镜像换成 ghcr.io/qq987985/gongdi-ledger:latest 后运行一次「一键拉取」。`);
		throw new Error(lastErr.slice(0, 500) || "拉镜像失败。请确认 Packages 是 Public，或到飞牛再运行一次「一键拉取」。");
	}
	const env = [...me.Config?.Env || []];
	if (!env.some((e) => String(e).startsWith("GONGDI_IMAGE="))) env.push(`GONGDI_IMAGE=${image}`);
	const endpoints = {};
	for (const n of Object.keys(me.NetworkSettings?.Networks || {})) endpoints[n] = {};
	const create = {
		Image: image,
		Env: env,
		Labels: me.Config?.Labels,
		ExposedPorts: me.Config?.ExposedPorts,
		WorkingDir: me.Config?.WorkingDir,
		Cmd: me.Config?.Cmd,
		Entrypoint: me.Config?.Entrypoint,
		HostConfig: hostConfig,
		NetworkingConfig: { EndpointsConfig: endpoints }
	};
	const job = {
		proof: randomUUID(),
		roots,
		oldId: me.Id,
		oldImage: String(me.Image || ""),
		name,
		create
	};
	await removePreviousHelper(name);
	const helper = await dockerReq("POST", `/containers/create?name=${HELPER_NAME}`, { body: {
		Image: image,
		Labels: { [HELPER_OWNER]: name },
		Entrypoint: [],
		Cmd: [
			"node",
			"-e",
			UPDATER_SCRIPT
		],
		WorkingDir: "/",
		Env: [`GONGDI_JOB=${JSON.stringify(job)}`, `DATA_DIR=${dataPath}`],
		HostConfig: {
			Mounts: helperMounts,
			AutoRemove: false,
			RestartPolicy: { Name: "no" }
		}
	} });
	try {
		await writeFile(join(dataPath, ".gondi-next.json"), JSON.stringify({ proof: job.proof }), { mode: 384 });
		await dockerReq("POST", `/containers/${helper.Id}/start`);
	} catch (error$1) {
		await dockerReq("DELETE", `/containers/${helper.Id}`).catch(() => {});
		throw error$1;
	}
	await new Promise((r) => setTimeout(r, HELPER_PROBE_MS));
	const helperState = await dockerReq("GET", `/containers/${helper.Id}/json`).catch(() => null);
	if (helperState?.State?.Running === false) {
		if (helperState.State.ExitCode === 0) return {
			ok: true,
			restarting: true,
			imageVersion: pickedVersion
		};
		const code = String(helperState.State.ExitCode ?? "?");
		const logs = await readContainerLogs(helper.Id).catch(() => "");
		await logServer("error", "更新容器启动后立即退出", {
			exitCode: code,
			image,
			logs: logs.slice(-800)
		});
		await appendUpdateLog(`[应用] 更新容器启动后立即退出（exit ${code}）：${logs.slice(-400) || "(没有任何输出)"}`);
		throw new Error(`更新容器已退出（exit ${code}），请查看更新日志确认进度与原因：${logs.slice(-300) || "更新容器没有任何输出"}`);
	}
	await logServer("info", "已启动更新容器，稍后自动替换", {
		image,
		helper: helper.Id
	});
	await appendUpdateLog(`[应用] 已启动更新容器，约 20 秒后替换 ${name}（替换前会先确认新容器真的在服务，不通过就回滚）（镜像 ${image}）`);
	return {
		ok: true,
		restarting: true,
		imageVersion: pickedVersion
	};
}
var execFileAsync = promisify(execFile);
async function versionFile(path) {
	try {
		const info = await lstat(path);
		if (!info.isFile() || info.size > 1024 * 1024) throw new Error("压缩包的版本文件无效");
		return await readFile(path, "utf8");
	} catch (error$1) {
		if (error$1.code === "ENOENT") return null;
		throw error$1;
	}
}
async function stageWindowsPackage(zip, unpack, expected) {
	await mkdir(unpack, { recursive: true });
	await execFileAsync("tar", [
		"-xf",
		zip,
		"-C",
		unpack
	], {
		timeout: 18e4,
		windowsHide: true
	});
	const roots = [unpack, ...(await readdir(unpack, { withFileTypes: true })).filter((dir) => dir.isDirectory()).map((dir) => join(unpack, dir.name))];
	const matches = [];
	for (const root of roots) {
		const launcher = await lstat(join(root, "app", "server", "index.mjs")).catch(() => null);
		if (launcher?.isFile() && launcher.size > 0) matches.push(root);
	}
	if (matches.length !== 1) throw new Error("Windows 安装包缺少唯一的程序目录");
	const source = matches[0];
	const rootVersionPath = join(source, "VERSION.txt");
	const rootVersion = await versionFile(rootVersionPath);
	const appVersion = await versionFile(join(source, "app", "VERSION.txt"));
	const versions = [rootVersion, appVersion].filter((version$1) => version$1 !== null);
	if (!versions.length || versions.some((version$1) => version$1.split(/\r?\n/, 1)[0].trim() !== expected)) throw new Error(`Windows 安装包内版本与发布版本 ${expected} 不符`);
	if (rootVersion === null && appVersion !== null) await writeFile(rootVersionPath, appVersion, "utf8");
	return source;
}
async function prepareWindowsDownload(url, size, version$1, tmp) {
	const zip = join(tmp, "gongdi-windows.zip");
	const unpack = join(tmp, "out");
	let last = "下载失败";
	for (const candidate of [
		url,
		`https://gh-proxy.com/${url}`,
		`https://ghfast.top/${url}`
	]) try {
		const res = await fetch(candidate, {
			headers: {
				"User-Agent": "gongdi-ledger",
				Accept: "application/octet-stream"
			},
			redirect: "follow",
			signal: AbortSignal.timeout(12e4)
		});
		if (!res.ok) throw new Error(`下载失败 ${res.status}`);
		const body = Buffer.from(await res.arrayBuffer());
		if (body.length !== size) throw new Error("Windows 安装包大小与发布附件不符");
		await writeFile(zip, body);
		await rm(unpack, {
			recursive: true,
			force: true
		});
		return await stageWindowsPackage(zip, unpack, version$1);
	} catch (e) {
		last = e instanceof Error ? e.message : String(e);
	}
	throw new Error(last);
}
async function applyWindowsUpdate() {
	const home = portableHome();
	if (!home) return {
		ok: false,
		error: "找不到 Windows 安装目录"
	};
	try {
		if (!(await stat(home)).isDirectory()) throw new Error("安装目录不存在");
	} catch {
		return {
			ok: false,
			error: "安装目录不存在"
		};
	}
	const invalidPath = /[&|<>\r\n^%!@()"]/;
	if (invalidPath.test(home)) return {
		ok: false,
		error: `安装目录含批处理特殊字符（& | < > ^ % ! " 等）：${home}。请把软件放到简单路径（如 D:\\gongdi）后再更新。`
	};
	const info = await checkUpdate();
	if (!info.canApply || !info.url || !info.size) return {
		ok: false,
		error: info.hint || info.error || "没有比当前版本更新的 Windows 安装包"
	};
	const tmp = await mkdtemp(join(tmpdir(), "gongdi-upd-"));
	const bat = join(home, "正在更新.bat");
	let wroteScript = false;
	try {
		const source = await prepareWindowsDownload(info.url, info.size, info.remote, tmp);
		if (invalidPath.test(source)) throw new Error("临时路径含批处理特殊字符，无法启动安装");
		await writeFile(bat, `@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
cd /d "${home.replace(/"/g, "")}"
ping 127.0.0.1 -n 7 >nul
set "SRC=${source}"
xcopy /E /Y /I "%SRC%\\app" "app\\" >nul
if exist "%SRC%\\node\\node.exe" xcopy /E /Y /I "%SRC%\\node" "node\\" >nul
if exist "%SRC%\\启动.bat" copy /Y "%SRC%\\启动.bat" "启动.bat" >nul
if exist "%SRC%\\停止.bat" copy /Y "%SRC%\\停止.bat" "停止.bat" >nul
copy /Y "%SRC%\\VERSION.txt" "VERSION.txt" >nul
rd /s /q "${tmp}"
start "" "%~dp0启动.bat"
del /q "%~f0"
`.replace(/\n/g, "\r\n"), "utf8");
		wroteScript = true;
		await logServer("info", "开始 Windows 更新", {
			home,
			version: info.remote
		});
		await appendUpdateLog(`[应用] 开始更新（Windows）：已验证安装包版本 ${info.remote}`);
		await new Promise((resolve$1, reject) => {
			const command = spawn("cmd.exe", ["/c", bat], {
				detached: true,
				stdio: "ignore",
				cwd: home,
				windowsHide: false
			});
			command.once("error", reject);
			command.once("spawn", () => {
				command.unref();
				resolve$1();
			});
		});
		setTimeout(() => process.exit(0), 4e3);
		return {
			ok: true,
			restarting: true
		};
	} catch (error$1) {
		if (wroteScript) await rm(bat, { force: true }).catch(() => {});
		await rm(tmp, {
			recursive: true,
			force: true
		}).catch(() => {});
		return {
			ok: false,
			error: error$1 instanceof Error ? error$1.message : "无法验证 Windows 安装包"
		};
	}
}
async function applyUpdate() {
	if (isPortable()) return applyWindowsUpdate();
	if (await hasDockerSock()) return applyDockerUpdate();
	return {
		ok: false,
		error: "飞牛请先运行一次「一键拉取」。Windows 请用解压版点更新。"
	};
}
var updateJobState = {
	running: false,
	startedAt: 0,
	doneAt: 0,
	ok: false,
	error: "",
	step: "",
	imageVersion: ""
};
function updateJobStatus() {
	return { ...updateJobState };
}
function startUpdateJob(run = applyUpdate) {
	if (updateJobState.running) return updateJobStatus();
	updateJobState = {
		running: true,
		startedAt: Date.now(),
		doneAt: 0,
		ok: false,
		error: "",
		step: "正在更新（拉镜像/准备替换）",
		imageVersion: ""
	};
	logServer("info", "开始一键更新（后台任务）", {});
	run().then((r) => {
		updateJobState = {
			...updateJobState,
			running: false,
			doneAt: Date.now(),
			ok: Boolean(r.ok),
			error: r.error || "",
			step: r.ok ? "已受理，容器即将被替换" : "失败",
			imageVersion: r.imageVersion || updateJobState.imageVersion
		};
		return logServer(r.ok ? "info" : "warn", r.ok ? "一键更新已受理" : "一键更新失败", {
			error: r.error || "",
			imageVersion: r.imageVersion || ""
		}).then(() => appendUpdateLog(r.ok ? "[应用] 更新已受理，等待容器替换" : `[应用] 更新失败：${r.error || "未说明原因"}`));
	}).catch((e) => {
		const error$1 = e instanceof Error && e.message ? e.message : "更新过程出错（详情见 data/logs）";
		updateJobState = {
			...updateJobState,
			running: false,
			doneAt: Date.now(),
			ok: false,
			error: error$1,
			step: "异常"
		};
		return logServer("error", "一键更新异常", { error: error$1 }).then(() => appendUpdateLog(`[应用] 更新异常：${error$1}`));
	});
	return updateJobStatus();
}
const Route$22 = createFileRoute("/api/images")({ server: { handlers: {
	GET: async ({ request }) => {
		const t = await resolveTenant(request);
		if (persistOn() && !t.user) return Response.json({ error: "请先登录" }, { status: 401 });
		if (persistOn() && t.user?.role !== "admin") return Response.json({ error: "只有管理员能清理镜像" }, { status: 403 });
		if (!await hasDockerSock()) return Response.json({
			ok: true,
			available: false,
			images: [],
			removable: [],
			totalBytes: 0,
			note: "本机没有挂载 docker.sock，无法清理"
		});
		try {
			const [r, helperContainer] = await Promise.all([listLocalImages(), staleHelperContainer()]);
			return Response.json({
				ok: true,
				available: true,
				helperContainer,
				...r
			});
		} catch (e) {
			return Response.json({ error: e instanceof Error ? e.message : "读取镜像列表失败" }, { status: 500 });
		}
	},
	POST: async ({ request }) => {
		if (!checkSameOrigin(request.headers)) return Response.json({ error: "来源不一致，已拒绝" }, { status: 403 });
		const t = await resolveTenant(request);
		if (persistOn() && !t.user) return Response.json({ error: "请先登录" }, { status: 401 });
		if (persistOn() && t.user?.role !== "admin") return Response.json({ error: "只有管理员能清理镜像" }, { status: 403 });
		if (!await hasDockerSock()) return Response.json({ error: "本机没有挂载 docker.sock，无法清理" }, { status: 400 });
		try {
			const r = await pruneLocalImages();
			return Response.json({
				ok: true,
				count: r.removed.length,
				freed: r.freed,
				errors: r.errors,
				helperRemoved: r.helperRemoved
			});
		} catch (e) {
			const msg = e instanceof Error ? e.message : "清理失败";
			await logServer("error", "清理旧镜像异常", { error: msg });
			return Response.json({ error: msg }, { status: 500 });
		}
	}
} } });
function getEnumValues(entries) {
	const numericValues = Object.values(entries).filter((v) => typeof v === "number");
	return Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
}
function joinValues(array$1, separator = "|") {
	return array$1.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
	if (typeof value === "bigint") return value.toString();
	return value;
}
function cached(getter) {
	return { get value() {
		{
			const value = getter();
			Object.defineProperty(this, "value", { value });
			return value;
		}
		throw new Error("cached value already set");
	} };
}
function nullish(input) {
	return input === null || input === void 0;
}
function cleanRegex(source) {
	const start = source.startsWith("^") ? 1 : 0;
	const end = source.endsWith("$") ? source.length - 1 : source.length;
	return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
	const ratio = val / step;
	const roundedRatio = Math.round(ratio);
	const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
	if (Math.abs(ratio - roundedRatio) < tolerance) return 0;
	return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
	Object.defineProperty(target, prop, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
}
function mergeDefs(...defs) {
	const mergedDescriptors = {};
	for (const def of defs) {
		const descriptors = Object.getOwnPropertyDescriptors(def);
		Object.assign(mergedDescriptors, descriptors);
	}
	return Object.defineProperties({}, mergedDescriptors);
}
function esc(str$1) {
	return JSON.stringify(str$1);
}
function slugify(input) {
	return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
const captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
	return typeof data === "object" && data !== null && !Array.isArray(data);
}
const allowsEval = /* @__PURE__ */ cached(() => {
	if (globalConfig.jitless) return false;
	if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) return false;
	try {
		new Function("");
		return true;
	} catch (_) {
		return false;
	}
});
function isPlainObject(o) {
	if (isObject(o) === false) return false;
	const ctor = o.constructor;
	if (ctor === void 0) return true;
	if (typeof ctor !== "function") return true;
	const prot = ctor.prototype;
	if (isObject(prot) === false) return false;
	if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) return false;
	return true;
}
function shallowClone(o) {
	if (isPlainObject(o)) return { ...o };
	if (Array.isArray(o)) return [...o];
	if (o instanceof Map) return new Map(o);
	if (o instanceof Set) return new Set(o);
	return o;
}
const propertyKeyTypes = /* @__PURE__ */ new Set([
	"string",
	"number",
	"symbol"
]);
function escapeRegex(str$1) {
	return str$1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
	const cl = new inst._zod.constr(def ?? inst._zod.def);
	if (!def || params?.parent) cl._zod.parent = inst;
	return cl;
}
function normalizeParams(_params) {
	const params = _params;
	if (!params) return {};
	if (typeof params === "string") return { error: () => params };
	if (params?.message !== void 0) {
		if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
		params.error = params.message;
	}
	delete params.message;
	if (typeof params.error === "string") return {
		...params,
		error: () => params.error
	};
	return params;
}
function stringifyPrimitive(value) {
	if (typeof value === "bigint") return value.toString() + "n";
	if (typeof value === "string") return `"${value}"`;
	return `${value}`;
}
function optionalKeys(shape) {
	return Object.keys(shape).filter((k) => {
		return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
	});
}
const NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
	safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
	int32: [-2147483648, 2147483647],
	uint32: [0, 4294967295],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
function pick(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".pick() cannot be used on object schemas containing refinements");
	return clone(schema, mergeDefs(schema._zod.def, {
		get shape() {
			const newShape = {};
			for (const key of Reflect.ownKeys(mask)) {
				if (!Object.prototype.hasOwnProperty.call(currDef.shape, key)) throw new Error(`Unrecognized key: "${String(key)}"`);
				if (!mask[key]) continue;
				assignProp(newShape, key, currDef.shape[key]);
			}
			assignProp(this, "shape", newShape);
			return newShape;
		},
		checks: []
	}));
}
function omit(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".omit() cannot be used on object schemas containing refinements");
	return clone(schema, mergeDefs(schema._zod.def, {
		get shape() {
			const newShape = { ...schema._zod.def.shape };
			for (const key of Reflect.ownKeys(mask)) {
				if (!Object.prototype.hasOwnProperty.call(currDef.shape, key)) throw new Error(`Unrecognized key: "${String(key)}"`);
				if (!mask[key]) continue;
				delete newShape[key];
			}
			assignProp(this, "shape", newShape);
			return newShape;
		},
		checks: []
	}));
}
function extend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to extend: expected a plain object");
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) {
		const existingShape = schema._zod.def.shape;
		for (const key of Reflect.ownKeys(shape)) if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return clone(schema, mergeDefs(schema._zod.def, { get shape() {
		const _shape = {
			...schema._zod.def.shape,
			...shape
		};
		assignProp(this, "shape", _shape);
		return _shape;
	} }));
}
function safeExtend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to safeExtend: expected a plain object");
	return clone(schema, mergeDefs(schema._zod.def, { get shape() {
		const _shape = {
			...schema._zod.def.shape,
			...shape
		};
		assignProp(this, "shape", _shape);
		return _shape;
	} }));
}
function merge(a, b) {
	if (!b?._zod?.def) throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (a._zod.def.checks?.length) throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	return clone(a, mergeDefs(a._zod.def, {
		get shape() {
			const _shape = {
				...a._zod.def.shape,
				...b._zod.def.shape
			};
			assignProp(this, "shape", _shape);
			return _shape;
		},
		get catchall() {
			return b._zod.def.catchall;
		},
		checks: b._zod.def.checks ?? []
	}));
}
function partial(Class, schema, mask, name = "partial") {
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
	return clone(schema, mergeDefs(schema._zod.def, {
		get shape() {
			const oldShape = schema._zod.def.shape;
			const shape = { ...oldShape };
			if (mask) for (const key of Reflect.ownKeys(mask)) {
				if (!Object.prototype.hasOwnProperty.call(oldShape, key)) throw new Error(`Unrecognized key: "${String(key)}"`);
				if (!mask[key]) continue;
				shape[key] = Class ? new Class({
					type: "optional",
					innerType: oldShape[key]
				}) : oldShape[key];
			}
			else for (const key of Reflect.ownKeys(oldShape)) shape[key] = Class ? new Class({
				type: "optional",
				innerType: oldShape[key]
			}) : oldShape[key];
			assignProp(this, "shape", shape);
			return shape;
		},
		checks: []
	}));
}
function required(Class, schema, mask) {
	return clone(schema, mergeDefs(schema._zod.def, { get shape() {
		const oldShape = schema._zod.def.shape;
		const shape = { ...oldShape };
		if (mask) for (const key of Reflect.ownKeys(mask)) {
			if (!Object.prototype.hasOwnProperty.call(shape, key)) throw new Error(`Unrecognized key: "${String(key)}"`);
			if (!mask[key]) continue;
			shape[key] = new Class({
				type: "nonoptional",
				innerType: oldShape[key]
			});
		}
		else for (const key of Reflect.ownKeys(oldShape)) shape[key] = new Class({
			type: "nonoptional",
			innerType: oldShape[key]
		});
		assignProp(this, "shape", shape);
		return shape;
	} }));
}
function aborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue !== true) return true;
	return false;
}
function explicitlyAborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue === false) return true;
	return false;
}
function prefixIssues(path, issues) {
	return issues.map((iss) => {
		var _a$2;
		(_a$2 = iss).path ?? (_a$2.path = []);
		iss.path.unshift(path);
		return iss;
	});
}
function unwrapMessage(message) {
	return typeof message === "string" ? message : message?.message;
}
function attachSchema(issues, start, inst) {
	var _a$2;
	for (let i = start; i < issues.length; i++) (_a$2 = issues[i]).schema ?? (_a$2.schema = inst);
}
function finalizeIssue(iss, ctx, config$2) {
	var _a$2;
	const traits = iss.inst?._zod?.traits;
	if (traits?.has("$ZodType")) if (traits.has("$ZodCheck")) (_a$2 = iss).schema ?? (_a$2.schema = iss.inst);
	else iss.schema = iss.inst;
	const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
	const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config$2.customError?.(iss)) ?? unwrapMessage(config$2.localeError?.(iss)) ?? "Invalid input";
	const { inst: _inst, schema: _schema, continue: _continue, input: _input, ...rest } = iss;
	rest.path ?? (rest.path = []);
	rest.message = message;
	if (ctx?.reportInput) rest.input = _input;
	return rest;
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str$1) {
	const units = str$1.length;
	if (!highSurrogate.test(str$1)) return units;
	let count = units;
	for (let i = 0; i < units - 1; i++) if ((str$1.charCodeAt(i) & 64512) === 55296 && (str$1.charCodeAt(i + 1) & 64512) === 56320) {
		count--;
		i++;
	}
	return count;
}
function getLengthableOrigin(input) {
	if (Array.isArray(input)) return "array";
	if (typeof input === "string") return "string";
	return "unknown";
}
function parsedType(data) {
	const t = typeof data;
	switch (t) {
		case "number": return Number.isNaN(data) ? "nan" : "number";
		case "object": {
			if (data === null) return "null";
			if (Array.isArray(data)) return "array";
			const obj = data;
			if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) return obj.constructor.name;
		}
	}
	return t;
}
function issue(...args) {
	const [iss, input, inst] = args;
	if (typeof iss === "string") return {
		message: iss,
		code: "custom",
		input,
		inst
	};
	return { ...iss };
}
function members(proto, table) {
	for (const key in table) {
		const desc = Object.getOwnPropertyDescriptor(table, key);
		if (desc.get) Object.defineProperty(proto, key, {
			...desc,
			enumerable: false
		});
		else defineBound(proto, key, desc.value);
	}
}
function own(inst, key, value, enumerable = true) {
	Object.defineProperty(inst, key, {
		configurable: true,
		writable: true,
		enumerable,
		value
	});
	return value;
}
function hide(inst, key, value) {
	return own(inst, key, value, false);
}
function defineBound(proto, key, fn) {
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			return this == null ? fn : own(this, key, fn.bind(this));
		},
		set(value) {
			own(this, key, value);
		}
	});
}
function claim(inst, sentinel) {
	const proto = Object.getPrototypeOf(inst);
	return sentinel in proto ? void 0 : proto;
}
var installing;
var broke = false;
var breaker = {
	configurable: true,
	get() {
		broke = true;
	}
};
function defineLazyInternal(inst, key, compute) {
	const proto = Object.getPrototypeOf(inst._zod);
	if (key in proto && installing !== inst._zod) {
		installing = void 0;
		return;
	}
	installing = inst._zod;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			Object.defineProperty(this, key, breaker);
			const outer = broke;
			broke = false;
			try {
				const value = compute(this);
				if (broke) delete this[key];
				else Object.defineProperty(this, key, {
					configurable: true,
					writable: true,
					value
				});
				broke = broke || outer;
				return value;
			} catch (err) {
				delete this[key];
				broke = broke || outer;
				throw err;
			}
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				value
			});
		}
	});
}
function installLazyProp(inst, key, make, enumerable) {
	const proto = claim(inst, key);
	if (!proto) return;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			const desc = {
				configurable: true,
				writable: true,
				enumerable,
				value: void 0
			};
			Object.defineProperty(this, key, desc);
			desc.value = make(this);
			Object.defineProperty(this, key, desc);
			return desc.value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				enumerable,
				value
			});
		}
	});
}
const CONSTANT_CATCH = "~constantCatch";
function constantCatch(value) {
	const fn = () => value;
	fn[CONSTANT_CATCH] = true;
	return fn;
}
var _a$1;
var _zodDesc$1 = {
	value: void 0,
	enumerable: false
};
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
	const E = _E;
	if (E) {
		const saved = E.stackTraceLimit;
		if (typeof saved === "number") {
			try {
				E.stackTraceLimit = 0;
			} catch {
				_E = null;
				return new Definition();
			}
			try {
				return new Definition();
			} finally {
				E.stackTraceLimit = saved;
			}
		}
	}
	return new Definition();
}
function $constructor(name, initializer$2, proto, params) {
	const zodProto = {};
	function Internals(def) {
		this.def = def;
		this.constr = _;
		this.traits = /* @__PURE__ */ new Set();
	}
	Internals.prototype = zodProto;
	const protoMembers = proto;
	const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
	function init(inst, def) {
		if (!inst._zod) {
			_zodDesc$1.value = new Internals(def);
			try {
				Object.defineProperty(inst, "_zod", _zodDesc$1);
			} finally {
				_zodDesc$1.value = void 0;
			}
		}
		if (inst._zod.traits.has(name)) return;
		inst._zod.traits.add(name);
		initializer$2(inst, def);
		if (initialized) {
			const own$1 = Object.getPrototypeOf(inst);
			const ctorProto = inst._zod.constr.prototype;
			let up = own$1;
			while (up && up !== ctorProto) up = Object.getPrototypeOf(up);
			const target = up ?? own$1;
			if (!initialized.has(target)) {
				initialized.add(target);
				members(target, protoMembers);
			}
		}
		const proto$1 = _.prototype;
		for (const k in proto$1) {
			if (!Object.prototype.hasOwnProperty.call(proto$1, k)) continue;
			if (!(k in inst)) inst[k] = proto$1[k].bind(inst);
		}
	}
	const Parent = params?.Parent ?? Object;
	class Definition extends Parent {}
	Object.defineProperty(Definition, "name", { value: name });
	function _(def) {
		const inst = params?.Parent ? newError(Definition) : this;
		init(inst, def);
		const deferred = inst._zod.deferred;
		if (deferred) {
			for (const fn of deferred) fn();
			inst._zod.deferred = void 0;
		}
		const pp = globalThis.__zod_globalConfig?.postProcessor;
		if (pp) pp(inst);
		return inst;
	}
	Object.defineProperty(_, "init", { value: init });
	Object.defineProperty(_, Symbol.hasInstance, { value: (inst) => {
		if (params?.Parent && inst instanceof params.Parent) return true;
		return inst?._zod?.traits?.has(name);
	} });
	Object.defineProperty(_, "name", { value: name });
	return _;
}
var $ZodAsyncError = class extends Error {
	constructor() {
		super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
	}
};
var $ZodEncodeError = class extends Error {
	constructor(name) {
		super(`Encountered unidirectional transform during encode: ${name}`);
		this.name = "ZodEncodeError";
	}
};
(_a$1 = globalThis).__zod_globalConfig ?? (_a$1.__zod_globalConfig = {});
const globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
	if (newConfig) Object.assign(globalConfig, newConfig);
	return globalConfig;
}
function _getMessage() {
	const internals = this._zod;
	internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
	return internals.message;
}
function _setMessage(value) {
	this._zod.message = value;
}
var _messageDesc = {
	get: _getMessage,
	set: _setMessage,
	enumerable: true,
	configurable: true
};
var _zodDesc = {
	value: void 0,
	enumerable: false
};
var _issuesDesc = {
	value: void 0,
	enumerable: false
};
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer$1 = (inst, def) => {
	inst.name = "$ZodError";
	_zodDesc.value = inst._zod;
	Object.defineProperty(inst, "_zod", _zodDesc);
	_issuesDesc.value = def;
	Object.defineProperty(inst, "issues", _issuesDesc);
	_zodDesc.value = void 0;
	_issuesDesc.value = void 0;
	Object.defineProperty(inst, "message", _messageDesc);
	const proto = Object.getPrototypeOf(inst);
	if (!_installedToString.has(proto)) {
		_installedToString.add(proto);
		Object.defineProperty(proto, "toString", {
			configurable: true,
			enumerable: false,
			get() {
				const value = () => this.message;
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
				return value;
			},
			set(value) {
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
			}
		});
	}
};
const $ZodError = $constructor("$ZodError", initializer$1);
const $ZodRealError = $constructor("$ZodError", initializer$1, void 0, { Parent: Error });
function node(obj, key, make) {
	if (!Object.prototype.hasOwnProperty.call(obj, key)) if (key === "__proto__") Object.defineProperty(obj, key, {
		value: make(),
		writable: true,
		enumerable: true,
		configurable: true
	});
	else obj[key] = make();
	return obj[key];
}
function flattenError(error$1, mapper = (issue$1) => issue$1.message) {
	const fieldErrors = {};
	const formErrors = [];
	for (const sub of error$1.issues) if (sub.path.length > 0) node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
	else formErrors.push(mapper(sub));
	return {
		formErrors,
		fieldErrors
	};
}
function formatError(error$1, mapper = (issue$1) => issue$1.message) {
	const fieldErrors = { _errors: [] };
	const processError = (error$2, path = []) => {
		for (const issue$1 of error$2.issues) if (issue$1.code === "invalid_union" && issue$1.errors.length) issue$1.errors.map((issues) => processError({ issues }, [...path, ...issue$1.path]));
		else if (issue$1.code === "invalid_key") processError({ issues: issue$1.issues }, [...path, ...issue$1.path]);
		else if (issue$1.code === "invalid_element") processError({ issues: issue$1.issues }, [...path, ...issue$1.path]);
		else {
			const fullpath = [...path, ...issue$1.path];
			if (fullpath.length === 0) fieldErrors._errors.push(mapper(issue$1));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < fullpath.length) {
					const el = fullpath[i];
					const terminal = i === fullpath.length - 1;
					if (el === "_errors") {
						if (terminal) curr._errors.push(mapper(issue$1));
						i++;
						continue;
					}
					if (!Object.prototype.hasOwnProperty.call(curr, el)) Object.defineProperty(curr, el, {
						value: { _errors: [] },
						enumerable: true,
						writable: true,
						configurable: true
					});
					const node$1 = curr[el];
					if (terminal) node$1._errors.push(mapper(issue$1));
					curr = node$1;
					i++;
				}
			}
		}
	};
	processError(error$1);
	return fieldErrors;
}
function finalizeParams(callee, params) {
	return {
		callee: params?.callee ?? callee,
		Err: params?.Err
	};
}
const _parse = (_Err) => {
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: false
		} : { async: false };
		const result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) throw new $ZodAsyncError();
		if (result.issues.length) {
			const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, _params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
const _parseAsync = (_Err) => {
	const fn = async (schema, value, _ctx, params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: true
		} : { async: true };
		let result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) result = await result;
		if (result.issues.length) {
			const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
const _safeParse = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: false
	} : { async: false };
	const result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length ? {
		success: false,
		error: new (_Err ?? $ZodError)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	} : {
		success: true,
		data: result.value
	};
};
const safeParse$1 = /* @__PURE__ */ _safeParse($ZodRealError);
const _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true
	} : { async: true };
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length ? {
		success: false,
		error: new _Err(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	} : {
		success: true,
		data: result.value
	};
};
const safeParseAsync$1 = /* @__PURE__ */ _safeParseAsync($ZodRealError);
const _encode = (_Err) => {
	const parse$2 = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		return parse$2(schema, value, _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" }, finalizeParams(fn, _params));
	};
	return fn;
};
const _decode = (_Err) => {
	const parse$2 = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		return parse$2(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _encodeAsync = (_Err) => {
	const parseAsync$2 = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		return await parseAsync$2(schema, value, _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" }, finalizeParams(fn, _params));
	};
	return fn;
};
const _decodeAsync = (_Err) => {
	const parseAsync$2 = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		return await parseAsync$2(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _safeEncode = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParse(_Err)(schema, value, ctx);
};
const _safeDecode = (_Err) => (schema, value, _ctx) => {
	return _safeParse(_Err)(schema, value, _ctx);
};
const _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParseAsync(_Err)(schema, value, ctx);
};
const _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
	return _safeParseAsync(_Err)(schema, value, _ctx);
};
const cuid = /^[cC][0-9a-z]{6,}$/;
const cuid2 = /^[0-9a-z]+$/;
const ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
const xid = /^[0-9a-vA-V]{20}$/;
const ksuid = /^[A-Za-z0-9]{27}$/;
const nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
	return /* @__PURE__ */ new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
const duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
const guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
const uuid = (version$1) => {
	if (!version$1) return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
	return /* @__PURE__ */ new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version$1}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
const email = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji$1 = `^[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
	return new RegExp(_emoji$1, "u");
}
const ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
const ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
const cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
const cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
const base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
const base64url = /^[A-Za-z0-9_-]*$/;
const httpProtocol = /^https?$/;
const e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function anchor(source) {
	return /* @__PURE__ */ new RegExp(`^${source}$`);
}
const date = /* @__PURE__ */ anchor(dateSource);
function timeSource(args) {
	const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
	return typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function time(args) {
	return /* @__PURE__ */ new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
	const opts = ["Z"];
	if (args.offset) opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
	const qualified = `${timeSource({
		precision: args.precision,
		seconds: true
	})}(?:${opts.join("|")})`;
	const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
	return /* @__PURE__ */ new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
const string$1 = (params) => {
	const regex = params ? `[\\s\\S]{${params?.minimum ?? 0},${params?.maximum ?? ""}}` : `[\\s\\S]*`;
	return /* @__PURE__ */ new RegExp(`^${regex}$`);
};
const integer = /^-?\d+$/;
const number$1 = /^-?\d+(?:\.\d+)?$/;
const lowercase = /^[^A-Z]*$/;
const uppercase = /^[^a-z]*$/;
const $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
	var _a$2;
	inst._zod ?? (inst._zod = {});
	inst._zod.def = def;
	(_a$2 = inst._zod).onattach ?? (_a$2.onattach = []);
});
var _whenHasLength = (payload) => {
	const val = payload.value;
	return !nullish(val) && val.length !== void 0;
};
var numericOriginMap = {
	number: "number",
	bigint: "bigint",
	object: "date"
};
const $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.onattach.push((inst$1) => {
		const bag = inst$1._zod.bag;
		const curr = (def.inclusive ? bag.maximum : bag.exclusiveMaximum) ?? Number.POSITIVE_INFINITY;
		if (def.value < curr) if (def.inclusive) bag.maximum = def.value;
		else bag.exclusiveMaximum = def.value;
	});
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value <= def.value : payload.value < def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_big",
			maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.onattach.push((inst$1) => {
		const bag = inst$1._zod.bag;
		const curr = (def.inclusive ? bag.minimum : bag.exclusiveMinimum) ?? Number.NEGATIVE_INFINITY;
		if (def.value > curr) if (def.inclusive) bag.minimum = def.value;
		else bag.exclusiveMinimum = def.value;
	});
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value >= def.value : payload.value > def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_small",
			minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.onattach.push((inst$1) => {
		var _a$2;
		(_a$2 = inst$1._zod.bag).multipleOf ?? (_a$2.multipleOf = def.value);
	});
	inst._zod.check = (payload) => {
		if (typeof payload.value !== typeof def.value) throw new Error("Cannot mix number and bigint in multiple_of check.");
		if (typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0) return;
		payload.issues.push({
			origin: typeof payload.value,
			code: "not_multiple_of",
			divisor: def.value,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
	$ZodCheck.init(inst, def);
	def.format = def.format || "float64";
	const isInt = def.format?.includes("int");
	const origin = isInt ? "int" : "number";
	const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
	inst._zod.onattach.push((inst$1) => {
		const bag = inst$1._zod.bag;
		bag.format = def.format;
		bag.minimum = minimum;
		bag.maximum = maximum;
		if (isInt) bag.pattern = integer;
	});
	inst._zod.check = (payload) => {
		const input = payload.value;
		if (isInt) {
			if (!Number.isInteger(input)) {
				payload.issues.push({
					expected: origin,
					format: def.format,
					code: "invalid_type",
					continue: false,
					input,
					inst
				});
				return;
			}
			if (!Number.isSafeInteger(input)) {
				if (input > 0) payload.issues.push({
					input,
					code: "too_big",
					maximum: Number.MAX_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				else payload.issues.push({
					input,
					code: "too_small",
					minimum: Number.MIN_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				return;
			}
		}
		if (input < minimum) payload.issues.push({
			origin: "number",
			input,
			code: "too_small",
			minimum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
		if (input > maximum) payload.issues.push({
			origin: "number",
			input,
			code: "too_big",
			maximum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
	var _a$2;
	$ZodCheck.init(inst, def);
	(_a$2 = inst._zod.def).when ?? (_a$2.when = _whenHasLength);
	inst._zod.onattach.push((inst$1) => {
		const curr = inst$1._zod.bag.maximum ?? Number.POSITIVE_INFINITY;
		if (def.maximum < curr) inst$1._zod.bag.maximum = def.maximum;
	});
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units > def.maximum ? codePointLength(input) : units) <= def.maximum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_big",
			maximum: def.maximum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
	var _a$2;
	$ZodCheck.init(inst, def);
	(_a$2 = inst._zod.def).when ?? (_a$2.when = _whenHasLength);
	inst._zod.onattach.push((inst$1) => {
		const curr = inst$1._zod.bag.minimum ?? Number.NEGATIVE_INFINITY;
		if (def.minimum > curr) inst$1._zod.bag.minimum = def.minimum;
	});
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units) >= def.minimum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_small",
			minimum: def.minimum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
	var _a$2;
	$ZodCheck.init(inst, def);
	(_a$2 = inst._zod.def).when ?? (_a$2.when = _whenHasLength);
	inst._zod.onattach.push((inst$1) => {
		const bag = inst$1._zod.bag;
		bag.minimum = def.length;
		bag.maximum = def.length;
		bag.length = def.length;
	});
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
		if (length === def.length) return;
		const origin = getLengthableOrigin(input);
		const tooBig = length > def.length;
		payload.issues.push({
			origin,
			...tooBig ? {
				code: "too_big",
				maximum: def.length
			} : {
				code: "too_small",
				minimum: def.length
			},
			inclusive: true,
			exact: true,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
	var _a$2, _b;
	$ZodCheck.init(inst, def);
	inst._zod.onattach.push((inst$1) => {
		const bag = inst$1._zod.bag;
		bag.format = def.format;
		if (def.pattern) {
			bag.patterns ?? (bag.patterns = /* @__PURE__ */ new Set());
			bag.patterns.add(def.pattern);
		}
	});
	if (def.pattern) (_a$2 = inst._zod).check ?? (_a$2.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: def.format,
			input: payload.value,
			...def.pattern ? { pattern: def.pattern.toString() } : {},
			inst,
			continue: !def.abort
		});
	});
	else (_b = inst._zod).check ?? (_b.check = () => {});
});
const $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: payload.value,
			pattern: def.pattern.toString(),
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
	def.pattern ?? (def.pattern = lowercase);
	$ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
	def.pattern ?? (def.pattern = uppercase);
	$ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
	$ZodCheck.init(inst, def);
	const escapedRegex = escapeRegex(def.includes);
	const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
	def.pattern = pattern;
	inst._zod.onattach.push((inst$1) => {
		const bag = inst$1._zod.bag;
		bag.patterns ?? (bag.patterns = /* @__PURE__ */ new Set());
		bag.patterns.add(pattern);
	});
	inst._zod.check = (payload) => {
		if (payload.value.includes(def.includes, def.position)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: def.includes,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = /* @__PURE__ */ new RegExp(`^${escapeRegex(def.prefix)}.*`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.onattach.push((inst$1) => {
		const bag = inst$1._zod.bag;
		bag.patterns ?? (bag.patterns = /* @__PURE__ */ new Set());
		bag.patterns.add(pattern);
	});
	inst._zod.check = (payload) => {
		if (payload.value.startsWith(def.prefix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: def.prefix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = /* @__PURE__ */ new RegExp(`.*${escapeRegex(def.suffix)}$`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.onattach.push((inst$1) => {
		const bag = inst$1._zod.bag;
		bag.patterns ?? (bag.patterns = /* @__PURE__ */ new Set());
		bag.patterns.add(pattern);
	});
	inst._zod.check = (payload) => {
		if (payload.value.endsWith(def.suffix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: def.suffix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		payload.value = def.tx(payload.value);
	};
});
var Doc = class {
	constructor(args = [], closed = {}) {
		this.content = [];
		this.indent = 0;
		this.args = args;
		this.closed = closed;
	}
	indented(fn) {
		this.indent += 1;
		fn(this);
		this.indent -= 1;
	}
	write(arg) {
		if (typeof arg === "function") {
			arg(this, { execution: "sync" });
			arg(this, { execution: "async" });
			return;
		}
		const lines = arg.split("\n").filter((x) => x);
		const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
		const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
		for (const line of dedented) this.content.push(line);
	}
	compile() {
		const F = Function;
		const content = this?.content ?? [``];
		return new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${content.join("\n")}\n};`)(...Object.values(this.closed));
	}
};
const version = {
	major: 4,
	minor: 5,
	patch: 4
};
const $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
	var _a$2;
	inst ?? (inst = {});
	inst._zod.def = def;
	inst._zod.bag = inst._zod.bag || {};
	inst._zod.version = version;
	const defChecks = inst._zod.def.checks;
	const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
	for (const ch of checks) for (const fn of ch._zod.onattach) fn(inst);
	if (checks.length === 0) {
		(_a$2 = inst._zod).deferred ?? (_a$2.deferred = []);
		inst._zod.deferred?.push(() => {
			inst._zod.run = inst._zod.parse;
		});
	} else {
		const runChecks = (payload, checks$1, ctx) => {
			if (payload.memo) return payload;
			let isAborted = aborted(payload);
			let asyncResult;
			for (const ch of checks$1) {
				if (ch._zod.def.when) {
					if (explicitlyAborted(payload)) continue;
					if (!ch._zod.def.when(payload)) continue;
				} else if (isAborted) continue;
				const currLen = payload.issues.length;
				const _ = ch._zod.check(payload);
				if (_ instanceof Promise && ctx?.async === false) throw new $ZodAsyncError();
				if (asyncResult || _ instanceof Promise) asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
					await _;
					if (payload.issues.length === currLen) return;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				});
				else {
					if (payload.issues.length === currLen) continue;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				}
			}
			if (asyncResult) return asyncResult.then(() => {
				return payload;
			});
			return payload;
		};
		const handleCanaryResult = (canary, payload, ctx) => {
			if (aborted(canary)) {
				canary.aborted = true;
				return canary;
			}
			const checkResult = runChecks(payload, checks, ctx);
			if (checkResult instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return checkResult.then((checkResult$1) => inst._zod.parse(checkResult$1, ctx));
			}
			return inst._zod.parse(checkResult, ctx);
		};
		inst._zod.run = (payload, ctx) => {
			if (ctx.skipChecks) return inst._zod.parse(payload, ctx);
			if (ctx.direction === "backward") {
				const canary = inst._zod.parse({
					value: payload.value,
					issues: []
				}, {
					...ctx,
					skipChecks: true
				});
				if (canary instanceof Promise) return canary.then((canary$1) => {
					return handleCanaryResult(canary$1, payload, ctx);
				});
				return handleCanaryResult(canary, payload, ctx);
			}
			const result = inst._zod.parse(payload, ctx);
			if (result instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return result.then((result$1) => runChecks(result$1, checks, ctx));
			}
			return runChecks(result, checks, ctx);
		};
	}
}, {
	get "~standard"() {
		return hide(this, "~standard", standardProps(this));
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	}
});
var toStandardResult = (r) => r.success ? { value: r.data } : { issues: r.error?.issues };
function standardProps(inst) {
	return {
		validate: (value) => {
			try {
				return toStandardResult(safeParse$1(inst, value));
			} catch (_) {
				return safeParseAsync$1(inst, value).then(toStandardResult);
			}
		},
		vendor: "zod",
		version: 1
	};
}
const $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = [...inst?._zod.bag?.patterns ?? []].pop() ?? string$1(inst._zod.bag);
	inst._zod.parse = (payload, _) => {
		if (def.coerce) try {
			payload.value = String(payload.value);
		} catch (_$1) {}
		if (typeof payload.value === "string") return payload;
		payload.issues.push({
			expected: "string",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
const $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	$ZodString.init(inst, def);
});
const $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
	def.pattern ?? (def.pattern = guid);
	$ZodStringFormat.init(inst, def);
});
const $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
	if (def.version) {
		const v = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[def.version];
		if (v === void 0) throw new Error(`Invalid UUID version: "${def.version}"`);
		def.pattern ?? (def.pattern = uuid(v));
	} else def.pattern ?? (def.pattern = uuid());
	$ZodStringFormat.init(inst, def);
});
const $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
	def.pattern ?? (def.pattern = email);
	$ZodStringFormat.init(inst, def);
});
function parseURLObject(trimmed, def) {
	if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) return 1;
	try {
		return new URL(trimmed);
	} catch {
		return 2;
	}
}
var asciiTabOrNewline = /[\t\n\r]/g;
function stripTabAndNewline(value) {
	return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
	hostname.lastIndex = 0;
	return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
	protocol.lastIndex = 0;
	return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
const $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		try {
			const trimmed = payload.value.trim();
			const url = parseURLObject(trimmed, def);
			if (url === 1) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === 2) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (def.hostname && !urlHostnameOk(url, def.hostname)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: def.hostname.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			if (def.protocol && !urlProtocolOk(url, def.protocol)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: def.protocol.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
			return;
		} catch (_) {
			payload.issues.push({
				code: "invalid_format",
				format: "url",
				input: payload.value,
				inst,
				continue: !def.abort
			});
		}
	};
});
const $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
	def.pattern ?? (def.pattern = emoji());
	$ZodStringFormat.init(inst, def);
});
const $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
	if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1)) throw new Error(`Invalid nanoid length: ${def.length}`);
	def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
	$ZodStringFormat.init(inst, def);
});
const $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
	def.pattern ?? (def.pattern = cuid);
	$ZodStringFormat.init(inst, def);
});
const $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
	def.pattern ?? (def.pattern = cuid2);
	$ZodStringFormat.init(inst, def);
});
const $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
	def.pattern ?? (def.pattern = ulid);
	$ZodStringFormat.init(inst, def);
});
const $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
	def.pattern ?? (def.pattern = xid);
	$ZodStringFormat.init(inst, def);
});
const $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
	def.pattern ?? (def.pattern = ksuid);
	$ZodStringFormat.init(inst, def);
});
const $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
	def.pattern ?? (def.pattern = datetime(def));
	$ZodStringFormat.init(inst, def);
	if (def.local || def.precision === -1) {
		inst._zod.bag.laxFormat = true;
		inst._zod.onattach.push((s) => {
			s._zod.bag.laxFormat = true;
		});
	}
});
const $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
	def.pattern ?? (def.pattern = date);
	$ZodStringFormat.init(inst, def);
});
const $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
	def.pattern ?? (def.pattern = time(def));
	$ZodStringFormat.init(inst, def);
});
const $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
	def.pattern ?? (def.pattern = duration);
	$ZodStringFormat.init(inst, def);
});
const $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
	def.pattern ?? (def.pattern = ipv4);
	$ZodStringFormat.init(inst, def);
	inst._zod.bag.format = `ipv4`;
});
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
	if (!ipv6Alphabet.test(value)) return false;
	try {
		new URL(`http://[${value}]`);
		return true;
	} catch {
		return false;
	}
}
const $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
	def.pattern ?? (def.pattern = ipv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.bag.format = `ipv6`;
	inst._zod.check = (payload) => {
		if (!isValidIPv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv4);
	$ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
	const parts = value.split("/");
	if (parts.length !== 2) return false;
	const [address, prefix] = parts;
	if (!prefix) return false;
	const prefixNum = Number(prefix);
	if (`${prefixNum}` !== prefix) return false;
	if (prefixNum < 0 || prefixNum > 128) return false;
	return isValidIPv6(address);
}
const $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidCIDRv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
function isValidBase64(data) {
	if (data === "") return true;
	if (/\s/.test(data)) return false;
	if (data.length % 4 !== 0) return false;
	try {
		atob(data);
		return true;
	} catch {
		return false;
	}
}
const $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
	def.pattern ?? (def.pattern = base64);
	$ZodStringFormat.init(inst, def);
	inst._zod.bag.contentEncoding = "base64";
	inst._zod.check = (payload) => {
		if (isValidBase64(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
function isValidBase64URL(data) {
	if (!base64url.test(data)) return false;
	const base64$1 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
	return isValidBase64(base64$1.padEnd(Math.ceil(base64$1.length / 4) * 4, "="));
}
const $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
	def.pattern ?? (def.pattern = base64url);
	$ZodStringFormat.init(inst, def);
	inst._zod.bag.contentEncoding = "base64url";
	inst._zod.check = (payload) => {
		if (isValidBase64URL(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
	def.pattern ?? (def.pattern = e164);
	$ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
	try {
		const tokensParts = token.split(".");
		if (tokensParts.length !== 3) return false;
		const [header] = tokensParts;
		if (!header) return false;
		const parsedHeader = JSON.parse(atob(header));
		if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT") return false;
		if (!parsedHeader.alg) return false;
		if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm)) return false;
		return true;
	} catch {
		return false;
	}
}
const $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidJWT(payload.value, def.alg)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = inst._zod.bag.pattern ?? number$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Number(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) return payload;
		const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
		payload.issues.push({
			expected: "number",
			code: "invalid_type",
			input,
			inst,
			...received ? { received } : {}
		});
		return payload;
	};
});
const $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
	$ZodCheckNumberFormat.init(inst, def);
	$ZodNumber.init(inst, def);
});
const $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload) => payload;
});
const $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _ctx) => {
		payload.issues.push({
			expected: "never",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
function handleArrayResult(result, final, index) {
	if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
	final.value[index] = result.value;
}
const $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
	$ZodType.init(inst, def);
	const memo$1 = globalConfig.memoizer;
	memo$1?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!Array.isArray(input)) {
			payload.issues.push({
				expected: "array",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo$1 ? memo$1.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
		const proms = [];
		for (let i = 0; i < input.length; i++) {
			const item = input[i];
			const result = def.element._zod.run({
				value: item,
				issues: []
			}, ctx);
			if (result instanceof Promise) proms.push(result.then((result$1) => handleArrayResult(result$1, payload, i)));
			else handleArrayResult(result, payload, i);
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
});
function handlePropertyResult(result, final, key, input, optin, optout) {
	const isPresent = key in input;
	const isOptionalOut = optout === "optional";
	if (!isPresent && isOptionalOut && optin === "optional") return;
	if (result.issues.length) {
		if (optin !== void 0 && isOptionalOut && !isPresent) return;
		final.issues.push(...prefixIssues(key, result.issues));
	}
	if (!isPresent && optin === void 0) {
		if (!result.issues.length) final.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [key]
		});
		return;
	}
	if (result.value === void 0) {
		if (isPresent) final.value[key] = void 0;
	} else final.value[key] = result.value;
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
	const keys = Object.keys(def.shape);
	const ownSymbols = Object.getOwnPropertySymbols(def.shape);
	const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
	const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
	for (const k of allKeys) if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
	const okeys = optionalKeys(def.shape);
	return {
		...def,
		allKeys,
		symbolKeys,
		keySet: new Set(keys),
		numKeys: keys.length,
		optionalKeys: new Set(okeys)
	};
}
function handleCatchall(proms, input, payload, ctx, def, inst) {
	const unrecognized = [];
	const keySet = def.keySet;
	const _catchall = def.catchall._zod;
	const t = _catchall.def.type;
	const optin = _catchall.optin;
	const optout = _catchall.optout;
	for (const key in input) {
		if (keySet.has(key)) continue;
		if (key === "__proto__") {
			if (t === "never") unrecognized.push(key);
			continue;
		}
		if (t === "never") {
			unrecognized.push(key);
			continue;
		}
		const r = _catchall.run({
			value: input[key],
			issues: []
		}, ctx);
		if (r instanceof Promise) proms.push(r.then((r$1) => handlePropertyResult(r$1, payload, key, input, optin, optout)));
		else handlePropertyResult(r, payload, key, input, optin, optout);
	}
	if (unrecognized.length) payload.issues.push({
		code: "unrecognized_keys",
		keys: unrecognized,
		input,
		inst,
		continue: true
	});
	if (!proms.length) return payload;
	return Promise.all(proms).then(() => {
		return payload;
	});
}
var propShapes = /* @__PURE__ */ new WeakMap();
const $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
	$ZodType.init(inst, def);
	if (!Object.getOwnPropertyDescriptor(def, "shape")?.get) {
		const sh = def.shape;
		propShapes.set(def, sh);
		Object.defineProperty(def, "shape", { get: () => {
			const newSh = { ...sh };
			Object.defineProperty(def, "shape", { value: newSh });
			propShapes.set(def, newSh);
			return newSh;
		} });
	}
	const _normalized = cached(() => normalizeDef(def));
	defineLazyInternal(inst, "propValues", (zod) => {
		const shape = zod.def.shape;
		const propValues = {};
		for (const key in shape) {
			const field = shape[key]._zod;
			if (field.values) {
				if (!Object.prototype.hasOwnProperty.call(propValues, key)) assignProp(propValues, key, /* @__PURE__ */ new Set());
				for (const v of field.values) propValues[key].add(v);
				if (field.optin !== void 0) propValues[key].add(void 0);
			}
		}
		return propValues;
	});
	const isObject$1 = isObject;
	const catchall = def.catchall;
	let value;
	const memo$1 = globalConfig.memoizer;
	memo$1?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$1(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo$1 ? memo$1.alloc(inst, payload, {}, ctx) : {};
		const proms = [];
		const shape = value.shape;
		for (const key of value.allKeys) {
			if (key === "__proto__") continue;
			const el = shape[key];
			const optin = el._zod.optin;
			const optout = el._zod.optout;
			const r = el._zod.run({
				value: input[key],
				issues: []
			}, ctx);
			if (r instanceof Promise) proms.push(r.then((r$1) => handlePropertyResult(r$1, payload, key, input, optin, optout)));
			else handlePropertyResult(r, payload, key, input, optin, optout);
		}
		if (!catchall) return proms.length ? Promise.all(proms).then(() => payload) : payload;
		return handleCatchall(proms, input, payload, ctx, _normalized.value, inst);
	};
});
const $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
	$ZodObject.init(inst, def);
	const superParse = inst._zod.parse;
	const _normalized = cached(() => normalizeDef(def));
	const memo$1 = globalConfig.memoizer;
	const generateFastpass = (shape) => {
		const normalized = _normalized.value;
		const syms = normalized.symbolKeys;
		const doc = new Doc(["payload", "ctx"], {
			shape,
			inst,
			memo: memo$1,
			syms
		});
		const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
		const prefixStr = (id, k) => `
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
          }`;
		doc.write(`const input = payload.value;`);
		const ids = Object.create(null);
		let counter = 0;
		for (const key of normalized.allKeys) ids[key] = `key_${counter++}`;
		doc.write(memo$1 ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
		for (const key of normalized.allKeys) {
			if (key === "__proto__") continue;
			const id = ids[key];
			const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
			const isPresent = `${k} in input`;
			const schema = shape[key];
			const optin = schema?._zod?.optin;
			const isOptionalIn = optin !== void 0;
			const isOptionalOut = schema?._zod?.optout === "optional";
			doc.write(`const ${id} = ${parseStr(k)};`);
			if (isOptionalIn && isOptionalOut) {
				const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
				doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
			} else if (!isOptionalIn) doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
			else doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        
        if (${id}.value === undefined) {
          if (${isPresent}) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }

      `);
		}
		doc.write(`payload.value = newResult;`);
		doc.write(`return payload;`);
		return doc.compile();
	};
	let fastpass;
	const isObject$1 = isObject;
	const jit = !globalConfig.jitless;
	const fastEnabled = jit && allowsEval.value;
	const catchall = def.catchall;
	let value;
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$1(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
			if (!fastpass) fastpass = generateFastpass(def.shape);
			payload = fastpass(payload, ctx);
			if (!catchall) return payload;
			return handleCatchall([], input, payload, ctx, value, inst);
		}
		return superParse(payload, ctx);
	};
});
function handleUnionResults(results, final, inst, ctx) {
	for (const result of results) if (result.issues.length === 0) {
		final.value = result.value;
		return final;
	}
	const nonaborted = results.filter((r) => !aborted(r));
	if (nonaborted.length === 1) {
		final.value = nonaborted[0].value;
		return nonaborted[0];
	}
	final.issues.push({
		code: "invalid_union",
		input: final.value,
		inst,
		errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	});
	return final;
}
const $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
	defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
	defineLazyInternal(inst, "values", (zod) => {
		if (zod.def.options.every((o) => o._zod.values)) return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		if (zod.def.options.every((o) => o._zod.pattern)) {
			const patterns = zod.def.options.map((o) => o._zod.pattern);
			return /* @__PURE__ */ new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
		}
	});
	const first = def.options.length === 1 ? def.options[0]._zod.run : null;
	inst._zod.parse = (payload, ctx) => {
		if (first) return first(payload, ctx);
		let async = false;
		const results = [];
		for (const option of def.options) {
			const result = option._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) {
				results.push(result);
				async = true;
			} else {
				if (result.issues.length === 0) return result;
				results.push(result);
			}
		}
		if (!async) return handleUnionResults(results, payload, inst, ctx);
		return Promise.all(results).then((results$1) => {
			return handleUnionResults(results$1, payload, inst, ctx);
		});
	};
});
const $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		const left = def.left._zod.run({
			value: input,
			issues: []
		}, ctx);
		const right = def.right._zod.run({
			value: input,
			issues: []
		}, ctx);
		if (left instanceof Promise || right instanceof Promise) return Promise.all([left, right]).then(([left$1, right$1]) => {
			return handleIntersectionResults(payload, left$1, right$1);
		});
		return handleIntersectionResults(payload, left, right);
	};
});
function mergeValues(a, b) {
	if (a === b) return {
		valid: true,
		data: a
	};
	if (a instanceof Date && b instanceof Date && +a === +b) return {
		valid: true,
		data: a
	};
	if (isPlainObject(a) && isPlainObject(b)) {
		const bKeys = Object.keys(b);
		const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
		const newObj = {
			...a,
			...b
		};
		if (Object.prototype.hasOwnProperty.call(newObj, "__proto__")) delete newObj.__proto__;
		for (const key of sharedKeys) {
			if (key === "__proto__") continue;
			const sharedValue = mergeValues(a[key], b[key]);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
			};
			newObj[key] = sharedValue.data;
		}
		return {
			valid: true,
			data: newObj
		};
	}
	if (Array.isArray(a) && Array.isArray(b)) {
		if (a.length !== b.length) return {
			valid: false,
			mergeErrorPath: []
		};
		const newArray = [];
		for (let index = 0; index < a.length; index++) {
			const itemA = a[index];
			const itemB = b[index];
			const sharedValue = mergeValues(itemA, itemB);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
			};
			newArray.push(sharedValue.data);
		}
		return {
			valid: true,
			data: newArray
		};
	}
	return {
		valid: false,
		mergeErrorPath: []
	};
}
function handleIntersectionResults(result, left, right) {
	const unrecKeys = /* @__PURE__ */ new Map();
	let unrecIssue;
	const keyIssues = /* @__PURE__ */ new Map();
	const collect = (iss, side) => {
		let keys;
		if (iss.code === "unrecognized_keys" && !iss.path?.length) {
			unrecIssue ?? (unrecIssue = iss);
			keys = iss.keys;
		} else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
			const k = String(iss.path[0]);
			if (!keyIssues.has(k)) keyIssues.set(k, iss);
			keys = [k];
		} else return false;
		for (const k of keys) {
			if (!unrecKeys.has(k)) unrecKeys.set(k, {});
			unrecKeys.get(k)[side] = true;
		}
		return true;
	};
	for (const iss of left.issues) if (!collect(iss, "l")) result.issues.push(iss);
	for (const iss of right.issues) if (!collect(iss, "r")) result.issues.push(iss);
	const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
	if (bothKeys.length) {
		const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
		if (aggregated.length) result.issues.push({
			...unrecIssue,
			keys: aggregated
		});
		for (const k of bothKeys) if (!aggregated.includes(k) && keyIssues.has(k)) result.issues.push(keyIssues.get(k));
	}
	const merged = mergeValues(left.value, right.value);
	if (!merged.valid) {
		if (aborted(result)) return result;
		throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
	}
	result.value = merged.data;
	return result;
}
const $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
	$ZodType.init(inst, def);
	const values = getEnumValues(def.entries);
	const valuesSet = new Set(values);
	inst._zod.values = valuesSet;
	const patternValues = values.filter((k) => propertyKeyTypes.has(typeof k));
	inst._zod.pattern = /* @__PURE__ */ new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (valuesSet.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values,
			input,
			inst
		});
		return payload;
	};
});
const $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
	$ZodType.init(inst, def);
	const values = new Set(def.values);
	inst._zod.values = values;
	inst._zod.pattern = /* @__PURE__ */ new RegExp(def.values.length ? `^(${def.values.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (values.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values: def.values,
			input,
			inst
		});
		return payload;
	};
});
const $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "optional";
	globalConfig.memoizer.guard(inst);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		const _out = def.transform(payload.value, payload);
		if (ctx.async) return (_out instanceof Promise ? _out : Promise.resolve(_out)).then((output) => {
			payload.value = output;
			return payload;
		});
		if (_out instanceof Promise) throw new $ZodAsyncError();
		payload.value = _out;
		return payload;
	};
});
function handleOptionalResult(payload, result) {
	payload.value = result.issues.length ? void 0 : result.value;
	return payload;
}
const $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	inst._zod.optout = "optional";
	defineLazyInternal(inst, "values", (zod) => {
		const values = zod.def.innerType._zod.values;
		return values ? new Set([...values, void 0]) : void 0;
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? /* @__PURE__ */ new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === void 0) {
			if (def.innerType._zod.optin !== "defaulted") return payload;
			const result = def.innerType._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) return result.then((result$1) => handleOptionalResult(payload, result$1));
			return handleOptionalResult(payload, result);
		}
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
	inst._zod.parse = (payload, ctx) => {
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? /* @__PURE__ */ new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
	});
	defineLazyInternal(inst, "values", (zod) => {
		return zod.def.innerType._zod.values ? new Set([...zod.def.innerType._zod.values, null]) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === null) return payload;
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) {
			payload.value = def.defaultValue;
			return payload;
		}
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result$1) => handleDefaultResult(result$1, def));
		return handleDefaultResult(result, def);
	};
});
function handleDefaultResult(payload, def) {
	if (payload.value === void 0) payload.value = def.defaultValue;
	return payload;
}
const $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) payload.value = def.defaultValue;
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => {
		const v = zod.def.innerType._zod.values;
		return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result$1) => handleNonOptionalResult(result$1, inst));
		return handleNonOptionalResult(result, inst);
	};
});
function handleNonOptionalResult(payload, inst) {
	if (!payload.issues.length && payload.value === void 0) payload.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: payload.value,
		inst
	});
	return payload;
}
function handleCatchResult(payload, result, def, ctx) {
	if (!result.issues.length) {
		payload.value = result.value;
		if (result.memo) payload.memo = true;
		return payload;
	}
	payload.value = def.catchValue({
		...result,
		value: payload.value,
		error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) },
		input: payload.value
	});
	return payload;
}
const $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run({
			value: payload.value,
			issues: []
		}, ctx);
		if (result instanceof Promise) return result.then((result$1) => handleCatchResult(payload, result$1, def, ctx));
		return handleCatchResult(payload, result, def, ctx);
	};
});
const $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") {
			const right = def.out._zod.run(payload, ctx);
			if (right instanceof Promise) return right.then((right$1) => handlePipeResult(right$1, def.in, ctx));
			return handlePipeResult(right, def.in, ctx);
		}
		const left = def.in._zod.run(payload, ctx);
		if (left instanceof Promise) return left.then((left$1) => handlePipeResult(left$1, def.out, ctx));
		return handlePipeResult(left, def.out, ctx);
	};
});
function handlePipeResult(left, next, ctx) {
	if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
		left.aborted = true;
		return left;
	}
	return next._zod.run({
		value: left.value,
		issues: left.issues
	}, ctx);
}
const $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then(handleReadonlyResult);
		return handleReadonlyResult(result);
	};
});
function handleReadonlyResult(payload) {
	if (!payload.memo) payload.value = Object.freeze(payload.value);
	return payload;
}
const $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
	$ZodCheck.init(inst, def);
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _) => {
		return payload;
	};
	inst._zod.check = (payload) => {
		const input = payload.value;
		const r = def.fn(input);
		if (r instanceof Promise) return r.then((r$1) => handleRefineResult(r$1, payload, input, inst));
		handleRefineResult(r, payload, input, inst);
	};
});
function handleRefineResult(result, payload, input, inst) {
	if (!result) {
		const _iss = {
			code: "custom",
			input,
			inst,
			path: [...inst._zod.def.path ?? []],
			continue: !inst._zod.def.abort
		};
		if (inst._zod.def.params) _iss.params = inst._zod.def.params;
		payload.issues.push(issue(_iss));
	}
}
var $ZodCyclicError = class extends Error {
	constructor() {
		super(`Cannot parse a reference cycle that closes through a transform`);
		this.name = "ZodCyclicError";
	}
};
var STATE = "~memo";
var NO_ISSUES = [];
function cloneIssues(issues) {
	return issues.map((iss) => iss.path ? {
		...iss,
		path: iss.path.slice()
	} : { ...iss });
}
var recursive = /* @__PURE__ */ new WeakMap();
function isRecursive(inst, stack) {
	const cached$1 = recursive.get(inst);
	if (cached$1 !== void 0) return cached$1;
	if (stack.has(inst)) return true;
	stack.add(inst);
	let result = false;
	const check = (child) => {
		if (!result && child?._zod && isRecursive(child, stack)) result = true;
	};
	const def = inst._zod.def;
	switch (def.type) {
		case "object":
			for (const key of Reflect.ownKeys(def.shape)) check(def.shape[key]);
			check(def.catchall);
			break;
		case "array":
			check(def.element);
			break;
		case "tuple":
			for (const el of def.items) check(el);
			check(def.rest);
			break;
		case "record":
		case "map":
			check(def.keyType);
			check(def.valueType);
			break;
		case "set":
			check(def.valueType);
			break;
		case "union":
			for (const el of def.options) check(el);
			break;
		case "intersection":
			check(def.left);
			check(def.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			check(def.innerType);
			break;
		case "pipe":
			check(def.in);
			check(def.out);
			break;
		case "function":
			check(def.input);
			check(def.output);
			break;
		case "lazy":
			check(inst._zod.innerType);
			break;
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (const key in def) {
			const desc = Object.getOwnPropertyDescriptor(def, key);
			if (!desc || desc.get) continue;
			const value = desc.value;
			if (!value || typeof value !== "object") continue;
			if (value._zod) check(value);
			else if (Array.isArray(value)) for (const el of value) check(el);
		}
	}
	stack.delete(inst);
	recursive.set(inst, result);
	return result;
}
function bucketFor(state, inst) {
	let bucket = state.buckets.get(inst);
	if (!bucket) {
		bucket = /* @__PURE__ */ new Map();
		state.buckets.set(inst, bucket);
	}
	return bucket;
}
var handoff;
var open$1 = [];
var memo = {
	alloc(_inst, payload, empty) {
		const bucket = handoff;
		if (!bucket) return empty;
		handoff = void 0;
		const entry = {
			value: empty,
			issues: null
		};
		bucket.set(payload.value, entry);
		open$1.push(entry);
		return empty;
	},
	guard(inst) {
		var _a$2;
		(_a$2 = inst._zod).deferred ?? (_a$2.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value)) throw new $ZodCyclicError();
				return base(payload, ctx);
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	},
	attach(inst) {
		var _a$2;
		let isRecursiveInst;
		let lastCtx;
		let lastBucket;
		(_a$2 = inst._zod).deferred ?? (_a$2.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (isRecursiveInst === void 0) {
					isRecursiveInst = isRecursive(inst, /* @__PURE__ */ new Set());
					if (!isRecursiveInst) {
						inst._zod.parse = base;
						if (inst._zod.run === wrapped) inst._zod.run = base;
						return base(payload, ctx);
					}
				}
				const input = payload.value;
				if (input === null || typeof input !== "object") return base(payload, ctx);
				let state = ctx[STATE];
				if (!state) {
					state = {
						buckets: /* @__PURE__ */ new Map(),
						backEdges: void 0
					};
					ctx[STATE] = state;
				}
				let bucket;
				if (lastCtx === ctx) bucket = lastBucket;
				else {
					bucket = bucketFor(state, inst);
					lastCtx = ctx;
					lastBucket = bucket;
				}
				const hit = bucket.get(input);
				if (hit) {
					payload.value = hit.value;
					if (hit.issues) {
						if (hit.issues.length) payload.issues.push(...cloneIssues(hit.issues));
					} else {
						payload.memo = true;
						state.backEdges ?? (state.backEdges = /* @__PURE__ */ new Set());
						state.backEdges.add(hit.value);
					}
					return payload;
				}
				handoff = bucket;
				const depth = open$1.length;
				const result = base(payload, ctx);
				handoff = void 0;
				const entry = open$1.length > depth ? open$1.pop() : void 0;
				if (result instanceof Promise) return result.then((r) => {
					if (entry) entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
					return r;
				});
				if (entry) entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
				return result;
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	}
};
function memoizer() {
	return memo;
}
function isBackEdge(ctx, value) {
	const backEdges = ctx[STATE]?.backEdges;
	return backEdges !== void 0 && value !== null && typeof value === "object" && backEdges.has(value);
}
var error = () => {
	const Sizable = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function getSizing(origin) {
		return Sizable[origin] ?? null;
	}
	const FormatDictionary = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		credit_card: "credit card number",
		jwt: "JWT",
		template_literal: "input"
	};
	const TypeDictionary = { nan: "NaN" };
	function getTypeName(type, input) {
		if (type === "number" && typeof input === "number" && !Number.isFinite(input)) return String(input);
		return TypeDictionary[type] ?? type;
	}
	return (issue$1) => {
		switch (issue$1.code) {
			case "invalid_type": return `Invalid input: expected ${getTypeName(issue$1.expected)}, received ${getTypeName(parsedType(issue$1.input), issue$1.input)}`;
			case "invalid_value":
				if (issue$1.values.length === 1) return `Invalid input: expected ${stringifyPrimitive(issue$1.values[0])}`;
				return `Invalid option: expected one of ${joinValues(issue$1.values, "|")}`;
			case "too_big": {
				const adj = issue$1.exact ? "exactly " : issue$1.inclusive ? "<=" : "<";
				const sizing = getSizing(issue$1.origin);
				if (sizing) return `Too big: expected ${issue$1.origin ?? "value"} to have ${adj}${issue$1.maximum.toString()} ${sizing.unit ?? "elements"}`;
				return `Too big: expected ${issue$1.origin ?? "value"} to be ${adj}${issue$1.maximum.toString()}`;
			}
			case "too_small": {
				const adj = issue$1.exact ? "exactly " : issue$1.inclusive ? ">=" : ">";
				const sizing = getSizing(issue$1.origin);
				if (sizing) return `Too small: expected ${issue$1.origin} to have ${adj}${issue$1.minimum.toString()} ${sizing.unit}`;
				return `Too small: expected ${issue$1.origin} to be ${adj}${issue$1.minimum.toString()}`;
			}
			case "invalid_format": {
				const _issue = issue$1;
				if (_issue.format === "starts_with") return `Invalid string: must start with "${_issue.prefix}"`;
				if (_issue.format === "ends_with") return `Invalid string: must end with "${_issue.suffix}"`;
				if (_issue.format === "includes") return `Invalid string: must include "${_issue.includes}"`;
				if (_issue.format === "regex") return `Invalid string: must match pattern ${_issue.pattern}`;
				return `Invalid ${FormatDictionary[_issue.format] ?? issue$1.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${issue$1.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${issue$1.keys.length > 1 ? "s" : ""}: ${joinValues(issue$1.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${issue$1.origin}`;
			case "invalid_union":
				if (issue$1.options && Array.isArray(issue$1.options) && issue$1.options.length > 0) return `Invalid discriminator value. Expected ${issue$1.options.map((o) => `'${o}'`).join(" | ")}`;
				if (issue$1.inclusive === false) return "Invalid input: more than one option matched";
				return "Invalid input";
			case "invalid_element": return `Invalid value in ${issue$1.origin}`;
			default: return `Invalid input`;
		}
	};
};
function en_default() {
	return { localeError: error() };
}
var _a;
var $ZodRegistry = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
	}
	add(schema, ..._meta) {
		const meta$2 = _meta[0];
		this._map.set(schema, meta$2);
		if (meta$2 && typeof meta$2 === "object" && "id" in meta$2) this._idmap.set(meta$2.id, schema);
		return this;
	}
	clear() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
		return this;
	}
	remove(schema) {
		const meta$2 = this._map.get(schema);
		if (meta$2 && typeof meta$2 === "object" && "id" in meta$2) this._idmap.delete(meta$2.id);
		this._map.delete(schema);
		return this;
	}
	get(schema) {
		const p = schema._zod.parent;
		if (p) {
			const pm = { ...this.get(p) ?? {} };
			delete pm.id;
			const f = {
				...pm,
				...this._map.get(schema)
			};
			return Object.keys(f).length ? f : void 0;
		}
		return this._map.get(schema);
	}
	has(schema) {
		return this._map.has(schema);
	}
};
function registry() {
	return new $ZodRegistry();
}
(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
const globalRegistry = globalThis.__zod_globalRegistry;
/* @__NO_SIDE_EFFECTS__ */
function _string(Class, params) {
	return new Class({
		type: "string",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _email(Class, params) {
	return new Class({
		type: "string",
		format: "email",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _guid(Class, params) {
	return new Class({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uuid(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uuidv4(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v4",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uuidv6(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v6",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uuidv7(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v7",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _url(Class, params) {
	return new Class({
		type: "string",
		format: "url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _emoji(Class, params) {
	return new Class({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _nanoid(Class, params) {
	return new Class({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _cuid(Class, params) {
	return new Class({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _cuid2(Class, params) {
	return new Class({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _ulid(Class, params) {
	return new Class({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _xid(Class, params) {
	return new Class({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _ksuid(Class, params) {
	return new Class({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _ipv4(Class, params) {
	return new Class({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _ipv6(Class, params) {
	return new Class({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _cidrv4(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _cidrv6(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _base64(Class, params) {
	return new Class({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _base64url(Class, params) {
	return new Class({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _e164(Class, params) {
	return new Class({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _jwt(Class, params) {
	return new Class({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _isoDateTime(Class, params) {
	return new Class({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: false,
		local: false,
		precision: null,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _isoDate(Class, params) {
	return new Class({
		type: "string",
		format: "date",
		check: "string_format",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _isoTime(Class, params) {
	return new Class({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _isoDuration(Class, params) {
	return new Class({
		type: "string",
		format: "duration",
		check: "string_format",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _number(Class, params) {
	return new Class({
		type: "number",
		checks: [],
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _int(Class, params) {
	return new Class({
		type: "number",
		check: "number_format",
		abort: false,
		format: "safeint",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _unknown(Class) {
	return new Class({ type: "unknown" });
}
/* @__NO_SIDE_EFFECTS__ */
function _never(Class, params) {
	return new Class({
		type: "never",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _lt(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _lte(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _gt(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _gte(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _multipleOf(value, params) {
	return new $ZodCheckMultipleOf({
		check: "multiple_of",
		...normalizeParams(params),
		value
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _maxLength(maximum, params) {
	return new $ZodCheckMaxLength({
		check: "max_length",
		...normalizeParams(params),
		maximum
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _minLength(minimum, params) {
	return new $ZodCheckMinLength({
		check: "min_length",
		...normalizeParams(params),
		minimum
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _length(length, params) {
	return new $ZodCheckLengthEquals({
		check: "length_equals",
		...normalizeParams(params),
		length
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _regex(pattern, params) {
	return new $ZodCheckRegex({
		check: "string_format",
		format: "regex",
		...normalizeParams(params),
		pattern
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _lowercase(params) {
	return new $ZodCheckLowerCase({
		check: "string_format",
		format: "lowercase",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _uppercase(params) {
	return new $ZodCheckUpperCase({
		check: "string_format",
		format: "uppercase",
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _includes(includes, params) {
	return new $ZodCheckIncludes({
		check: "string_format",
		format: "includes",
		...normalizeParams(params),
		includes
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _startsWith(prefix, params) {
	return new $ZodCheckStartsWith({
		check: "string_format",
		format: "starts_with",
		...normalizeParams(params),
		prefix
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _endsWith(suffix, params) {
	return new $ZodCheckEndsWith({
		check: "string_format",
		format: "ends_with",
		...normalizeParams(params),
		suffix
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _overwrite(tx) {
	return new $ZodCheckOverwrite({
		check: "overwrite",
		tx
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _normalize(form) {
	return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
}
/* @__NO_SIDE_EFFECTS__ */
function _trim() {
	return /* @__PURE__ */ _overwrite((input) => input.trim());
}
/* @__NO_SIDE_EFFECTS__ */
function _toLowerCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
}
/* @__NO_SIDE_EFFECTS__ */
function _toUpperCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
}
/* @__NO_SIDE_EFFECTS__ */
function _slugify() {
	return /* @__PURE__ */ _overwrite((input) => slugify(input));
}
/* @__NO_SIDE_EFFECTS__ */
function _array(Class, element, params) {
	return new Class({
		type: "array",
		element,
		...normalizeParams(params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _refine(Class, fn, _params) {
	return new Class({
		type: "custom",
		check: "custom",
		fn,
		...normalizeParams(_params)
	});
}
/* @__NO_SIDE_EFFECTS__ */
function _superRefine(fn, params) {
	const ch = /* @__PURE__ */ _check((payload) => {
		payload.addIssue = (issue$1) => {
			if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, ch._zod.def));
			else {
				const _issue = issue$1;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = ch);
				_issue.continue ?? (_issue.continue = !ch._zod.def.abort);
				payload.issues.push(issue(_issue));
			}
		};
		return fn(payload.value, payload);
	}, params);
	return ch;
}
/* @__NO_SIDE_EFFECTS__ */
function _check(fn, params) {
	const ch = new $ZodCheck({
		check: "custom",
		...normalizeParams(params)
	});
	ch._zod.check = fn;
	return ch;
}
function assignProps(target, ...sources) {
	for (const source of sources) for (const key of Reflect.ownKeys(source)) if (Object.prototype.propertyIsEnumerable.call(source, key)) assignProp(target, key, source[key]);
	return target;
}
function initializeContext(params) {
	let target = params?.target ?? "draft-2020-12";
	if (target === "draft-4") target = "draft-04";
	if (target === "draft-7") target = "draft-07";
	return {
		processors: params.processors ?? {},
		metadataRegistry: params?.metadata ?? globalRegistry,
		target,
		unrepresentable: params?.unrepresentable ?? "throw",
		override: params?.override ?? (() => {}),
		io: params?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: params?.cycles ?? "ref",
		reused: params?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: params?.external ?? void 0
	};
}
function handleUnrepresentable(schema, ctx, json, params, message) {
	const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({
		zodSchema: schema,
		path: params.path,
		message
	}) : ctx.unrepresentable;
	if (result === "any") return false;
	if (result === void 0 || result === "throw") throw new Error(message);
	Object.assign(json, result);
	return true;
}
function process$1(schema, ctx, _params = {
	path: [],
	schemaPath: []
}) {
	var _a$2;
	const def = schema._zod.def;
	const seen = ctx.seen.get(schema);
	if (seen) {
		seen.count++;
		if (_params.schemaPath.includes(schema)) seen.cycle = _params.path;
		return seen.schema;
	}
	const result = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: _params.path
	};
	ctx.seen.set(schema, result);
	ctx.sharedDefsExtractedFor = void 0;
	ctx.sharedEmitDoneFor = void 0;
	const overrideSchema = schema._zod.toJSONSchema?.();
	if (overrideSchema) result.schema = overrideSchema;
	else {
		const params = {
			..._params,
			schemaPath: [..._params.schemaPath, schema],
			path: _params.path
		};
		if (schema._zod.processJSONSchema) schema._zod.processJSONSchema(ctx, result.schema, params);
		else {
			const _json = result.schema;
			const processor = ctx.processors[def.type];
			if (!processor) throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
			processor(schema, ctx, _json, params);
		}
		const parent = schema._zod.parent;
		if (parent) {
			if (!result.ref) result.ref = parent;
			process$1(parent, ctx, params);
			ctx.seen.get(parent).isParent = true;
		}
	}
	const meta$2 = ctx.metadataRegistry.get(schema);
	if (meta$2) assignProps(result.schema, meta$2);
	if (ctx.io === "input" && isTransforming(schema)) {
		delete result.schema.examples;
		delete result.schema.default;
	}
	if (ctx.io === "input" && "_prefault" in result.schema) (_a$2 = result.schema).default ?? (_a$2.default = result.schema._prefault);
	delete result.schema._prefault;
	return ctx.seen.get(schema).schema;
}
function encodeJSONPointerSegment(segment) {
	return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external) return;
	const idToSchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.entries()) {
		const id = ctx.metadataRegistry.get(entry[0])?.id;
		if (id) {
			const existing = idToSchema.get(id);
			if (existing && existing !== entry[0]) throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			idToSchema.set(id, entry[0]);
		}
	}
	const makeURI = (entry) => {
		const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
		if (ctx.external) {
			const externalId = ctx.external.registry.get(entry[0])?.id;
			const uriGenerator = ctx.external.uri ?? ((id$1) => id$1);
			if (externalId) return { ref: uriGenerator(externalId) };
			const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
			entry[1].defId = id;
			return {
				defId: id,
				ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}`
			};
		}
		const uriPrefix = `#`;
		const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
		if (entry[1] === root && !entry[1].schema.id) return { ref: uriPrefix };
		const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
		return {
			defId,
			ref: defUriPrefix + encodeJSONPointerSegment(defId)
		};
	};
	const extractToDef = (entry) => {
		if (entry[1].schema.$ref) return;
		const seen = entry[1];
		const { ref, defId } = makeURI(entry);
		seen.def = { ...seen.schema };
		if (defId) seen.defId = defId;
		const schema$1 = seen.schema;
		for (const key in schema$1) delete schema$1[key];
		schema$1.$ref = ref;
	};
	if (ctx.cycles === "throw") for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.cycle) throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (schema === entry[0]) {
			extractToDef(entry);
			continue;
		}
		if (ctx.external) {
			const ext = ctx.external.registry.get(entry[0])?.id;
			if (schema !== entry[0] && ext) {
				extractToDef(entry);
				continue;
			}
		}
		if (ctx.metadataRegistry.get(entry[0])?.id) {
			extractToDef(entry);
			continue;
		}
		if (seen.cycle) {
			extractToDef(entry);
			continue;
		}
		if (seen.count > 1) {
			if (ctx.reused === "ref") {
				extractToDef(entry);
				continue;
			}
		}
	}
	if (ctx.external) ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
	const options = schema.anyOf;
	if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0) return;
	const types = [];
	for (const option of options) {
		if (!option || typeof option !== "object") return;
		compactTypeUnion(option);
		const keys = Object.keys(option);
		if (keys.length !== 1 || keys[0] !== "type") return;
		const type = option.type;
		for (const member$1 of Array.isArray(type) ? type : [type]) {
			if (typeof member$1 !== "string") return;
			if (!types.includes(member$1)) types.push(member$1);
		}
	}
	delete schema.anyOf;
	schema.type = types.length === 1 ? types[0] : types;
}
var FOLDABLE_KEYS = new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]);
var UNION_KEYS = ["oneOf", "anyOf"];
function undeclaredConstraint(member$1) {
	const extra = member$1.additionalProperties;
	if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null) return null;
	return Object.keys(extra).length ? extra : null;
}
function foldObjects(members$1) {
	const objects = [];
	for (const member$1 of members$1) {
		if (typeof member$1 !== "object" || member$1.type !== "object") return null;
		for (const key in member$1) if (!FOLDABLE_KEYS.has(key)) return null;
		objects.push(member$1);
	}
	const properties = {};
	const required$1 = /* @__PURE__ */ new Set();
	for (const object$1 of objects) {
		for (const key in object$1.properties) {
			if (Object.prototype.hasOwnProperty.call(properties, key)) continue;
			const parts = [];
			for (const other of objects) {
				const part = other.properties?.[key] ?? undeclaredConstraint(other);
				if (part === null || part === void 0) continue;
				if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part))) parts.push(part);
			}
			assignProp(properties, key, parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts });
		}
		for (const key of object$1.required ?? []) required$1.add(key);
	}
	const folded = {
		type: "object",
		properties
	};
	if (required$1.size) folded.required = [...required$1];
	if (objects.every((object$1) => object$1.additionalProperties === false)) folded.additionalProperties = false;
	else {
		const constraints = [];
		for (const object$1 of objects) {
			const constraint = undeclaredConstraint(object$1);
			if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint))) constraints.push(constraint);
		}
		if (constraints.length === 1) folded.additionalProperties = constraints[0];
		else if (constraints.length > 1) folded.additionalProperties = { allOf: constraints };
	}
	return folded;
}
function foldIntersection(json) {
	const allOf = json.allOf;
	if (!Array.isArray(allOf) || allOf.length < 2) return;
	for (const key of FOLDABLE_KEYS) if (key in json) return;
	const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
	let folded = null;
	if (!unions.length) folded = foldObjects(allOf);
	else {
		const union$1 = unions[0];
		const keyword = UNION_KEYS.find((k) => Array.isArray(union$1[k]));
		if (Object.keys(union$1).length !== 1) return;
		const rest = allOf.filter((m) => m !== union$1);
		const branches = union$1[keyword].map((branch) => foldObjects([...rest, branch]));
		if (branches.some((b) => !b)) return;
		folded = { [keyword]: branches };
	}
	if (!folded) return;
	delete json.allOf;
	assignProps(json, folded);
}
function finalize(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	const flattenRef = (zodSchema) => {
		const seen = ctx.seen.get(zodSchema);
		if (seen.ref === null) return;
		const schema$1 = seen.def ?? seen.schema;
		const _cached = { ...schema$1 };
		const ref = seen.ref;
		seen.ref = null;
		if (ref) {
			flattenRef(ref);
			const refSeen = ctx.seen.get(ref);
			const refSchema = refSeen.schema;
			if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
				schema$1.allOf = schema$1.allOf ?? [];
				schema$1.allOf.push(refSchema);
			} else assignProps(schema$1, refSchema);
			assignProps(schema$1, _cached);
			if (zodSchema._zod.parent === ref) for (const key in schema$1) {
				if (key === "$ref" || key === "allOf") continue;
				if (!(key in _cached)) delete schema$1[key];
			}
			if (refSchema.$ref && refSeen.def) for (const key in schema$1) {
				if (key === "$ref" || key === "allOf") continue;
				if (key in refSeen.def && JSON.stringify(schema$1[key]) === JSON.stringify(refSeen.def[key])) delete schema$1[key];
			}
		}
		const parent = zodSchema._zod.parent;
		if (parent && parent !== ref) {
			flattenRef(parent);
			const parentSeen = ctx.seen.get(parent);
			if (parentSeen?.schema.$ref) {
				schema$1.$ref = parentSeen.schema.$ref;
				if (parentSeen.def) for (const key in schema$1) {
					if (key === "$ref" || key === "allOf") continue;
					if (key in parentSeen.def && JSON.stringify(schema$1[key]) === JSON.stringify(parentSeen.def[key])) delete schema$1[key];
				}
			}
		}
		ctx.override({
			zodSchema,
			jsonSchema: schema$1,
			path: seen.path ?? []
		});
	};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
		for (const entry of [...ctx.seen.entries()].reverse()) flattenRef(entry[0]);
		if (ctx.target !== "openapi-3.0") for (const entry of ctx.seen.entries()) compactTypeUnion(entry[1].def ?? entry[1].schema);
		for (const rewrite of ctx.deferred) rewrite();
		if (ctx.intersections.length) {
			const carriers = /* @__PURE__ */ new Map();
			for (const seen of ctx.seen.values()) for (const json of [seen.schema, seen.def]) {
				const allOf = json?.allOf;
				if (!Array.isArray(allOf)) continue;
				const existing = carriers.get(allOf);
				if (existing) existing.push(json);
				else carriers.set(allOf, [json]);
			}
			for (const allOf of ctx.intersections) for (const json of carriers.get(allOf) ?? []) foldIntersection(json);
		}
	}
	const result = {};
	if (ctx.target === "draft-2020-12") result.$schema = "https://json-schema.org/draft/2020-12/schema";
	else if (ctx.target === "draft-07") result.$schema = "http://json-schema.org/draft-07/schema#";
	else if (ctx.target === "draft-04") result.$schema = "http://json-schema.org/draft-04/schema#";
	else if (ctx.target === "openapi-3.0") {}
	if (ctx.external?.uri) {
		const id = ctx.external.registry.get(schema)?.id;
		if (!id) throw new Error("Schema is missing an `id` property");
		result.$id = ctx.external.uri(id);
	}
	assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
	const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
	if (rootMetaId !== void 0 && result.id === rootMetaId) delete result.id;
	const defs = ctx.external?.defs ?? {};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.def && seen.defId) {
			if (seen.def.id === seen.defId) delete seen.def.id;
			assignProp(defs, seen.defId, seen.def);
		}
	}
	if (ctx.external) ctx.sharedEmitDoneFor = ctx.external;
	if (ctx.external) {} else if (Object.keys(defs).length > 0) if (ctx.target === "draft-2020-12") result.$defs = defs;
	else result.definitions = defs;
	try {
		const finalized = JSON.parse(JSON.stringify(result));
		Object.defineProperty(finalized, "~standard", {
			value: {
				...schema["~standard"],
				jsonSchema: {
					input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
					output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
				}
			},
			enumerable: false,
			writable: false
		});
		return finalized;
	} catch (_err) {
		throw new Error("Error converting schema to JSON.");
	}
}
function isTransforming(_schema, _ctx) {
	const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
	if (ctx.seen.has(_schema)) return false;
	ctx.seen.add(_schema);
	const def = _schema._zod.def;
	if (def.type === "transform") return true;
	if (def.type === "array") return isTransforming(def.element, ctx);
	if (def.type === "set") return isTransforming(def.valueType, ctx);
	if (def.type === "lazy") return isTransforming(def.getter(), ctx);
	if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") return isTransforming(def.innerType, ctx);
	if (def.type === "intersection") return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
	if (def.type === "record" || def.type === "map") return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
	if (def.type === "pipe") {
		if (_schema._zod.traits.has("$ZodCodec")) return true;
		return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
	}
	if (def.type === "object") {
		for (const key in def.shape) if (isTransforming(def.shape[key], ctx)) return true;
		return false;
	}
	if (def.type === "union") {
		for (const option of def.options) if (isTransforming(option, ctx)) return true;
		return false;
	}
	if (def.type === "tuple") {
		for (const item of def.items) if (isTransforming(item, ctx)) return true;
		if (def.rest && isTransforming(def.rest, ctx)) return true;
		return false;
	}
	return false;
}
const createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
	const ctx = initializeContext({
		...params,
		processors
	});
	process$1(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
const createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
	const { libraryOptions, target } = params ?? {};
	const ctx = initializeContext({
		...libraryOptions ?? {},
		target,
		io,
		processors
	});
	process$1(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
var formatMap = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
};
const stringProcessor = (schema, ctx, _json, _params) => {
	const json = _json;
	json.type = "string";
	const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = schema._zod.bag;
	if (typeof minimum === "number") json.minLength = minimum;
	if (typeof maximum === "number") json.maxLength = maximum;
	if (format) {
		json.format = formatMap[format] ?? format;
		if (json.format === "") delete json.format;
		if (format === "time" || laxFormat) delete json.format;
	}
	if (contentEncoding) json.contentEncoding = contentEncoding;
	if (patterns && patterns.size > 0) {
		const patternList = [...patterns];
		if (patternList.length === 1) json.pattern = patternList[0].source;
		else if (patternList.length > 1) json.allOf = [...patternList.map((regex) => ({
			...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: regex.source
		}))];
	}
};
const numberProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const { minimum, maximum, format, multipleOf, exclusiveMaximum, exclusiveMinimum } = schema._zod.bag;
	if (typeof format === "string" && format.includes("int")) json.type = "integer";
	else json.type = "number";
	const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
	const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
	const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
	if (exMin) if (legacy) {
		json.minimum = exclusiveMinimum;
		json.exclusiveMinimum = true;
	} else json.exclusiveMinimum = exclusiveMinimum;
	else if (typeof minimum === "number") json.minimum = minimum;
	if (exMax) if (legacy) {
		json.maximum = exclusiveMaximum;
		json.exclusiveMaximum = true;
	} else json.exclusiveMaximum = exclusiveMaximum;
	else if (typeof maximum === "number") json.maximum = maximum;
	if (typeof multipleOf === "number") if (Number.isFinite(multipleOf) && multipleOf !== 0) json.multipleOf = Math.abs(multipleOf);
	else handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${multipleOf} cannot be represented in JSON Schema`);
};
const neverProcessor = (_schema, _ctx, json, _params) => {
	json.not = {};
};
const unknownProcessor = (_schema, _ctx, _json, _params) => {};
const enumProcessor = (schema, _ctx, json, _params) => {
	const def = schema._zod.def;
	const values = getEnumValues(def.entries);
	if (values.length === 0) {
		json.not = {};
		return;
	}
	if (values.every((v) => typeof v === "number")) json.type = "number";
	if (values.every((v) => typeof v === "string")) json.type = "string";
	json.enum = values;
};
const literalProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	if (def.values.length === 0) {
		json.not = {};
		return;
	}
	const vals = [];
	for (const val of def.values) if (val === void 0) {
		if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof val === "bigint") {
		if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema")) return;
		vals.push(Number(val));
	} else vals.push(val);
	if (vals.length === 0) {} else if (vals.length === 1) {
		const val = vals[0];
		json.type = val === null ? "null" : typeof val;
		if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") json.enum = [val];
		else json.const = val;
	} else {
		if (vals.every((v) => typeof v === "number")) json.type = "number";
		if (vals.every((v) => typeof v === "string")) json.type = "string";
		if (vals.every((v) => typeof v === "boolean")) json.type = "boolean";
		if (vals.every((v) => v === null)) json.type = "null";
		json.enum = vals;
	}
};
const customProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
const transformProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
const arrayProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const { minimum, maximum } = schema._zod.bag;
	if (typeof minimum === "number") json.minItems = minimum;
	if (typeof maximum === "number") json.maxItems = maximum;
	json.type = "array";
	json.items = process$1(def.element, ctx, {
		...params,
		path: [...params.path, "items"]
	});
};
function inputOptin(schema) {
	const def = schema._zod.def;
	if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) return inputOptin(def.out);
	if (def.type === "catch") return inputOptin(def.innerType);
	return schema._zod.optin;
}
const objectProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const shape = def.shape;
	if (Object.getOwnPropertySymbols(shape).length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) return;
	json.type = "object";
	json.properties = {};
	for (const key in shape) assignProp(json.properties, key, process$1(shape[key], ctx, {
		...params,
		path: [
			...params.path,
			"properties",
			key
		]
	}));
	const allKeys = new Set(Object.keys(shape));
	const requiredKeys = new Set([...allKeys].filter((key) => {
		const field = def.shape[key];
		if (ctx.io === "input") return inputOptin(field) === void 0;
		else return field._zod.optout === void 0;
	}));
	if (requiredKeys.size > 0) json.required = Array.from(requiredKeys);
	if (def.catchall?._zod.def.type === "never") json.additionalProperties = false;
	else if (!def.catchall) {
		if (ctx.io === "output") json.additionalProperties = false;
	} else if (def.catchall) json.additionalProperties = process$1(def.catchall, ctx, {
		...params,
		path: [...params.path, "additionalProperties"]
	});
};
const unionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const isExclusive = def.inclusive === false;
	const options = def.options.map((x, i) => process$1(x, ctx, {
		...params,
		path: [
			...params.path,
			isExclusive ? "oneOf" : "anyOf",
			i
		]
	}));
	if (isExclusive) json.oneOf = options;
	else json.anyOf = options;
};
const intersectionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const a = process$1(def.left, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			0
		]
	});
	const b = process$1(def.right, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			1
		]
	});
	const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
	const allOf = [...isSimpleIntersection(a) ? a.allOf : [a], ...isSimpleIntersection(b) ? b.allOf : [b]];
	json.allOf = allOf;
	ctx.intersections.push(allOf);
};
const nullableProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const inner = process$1(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	if (ctx.target === "openapi-3.0") {
		seen.ref = def.innerType;
		json.nullable = true;
	} else json.anyOf = [inner, { type: "null" }];
};
const nonoptionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	process$1(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
var UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
	let unrepresentable = false;
	const serialized = JSON.stringify(value, (_, val) => {
		if (typeof val !== "bigint") return val;
		unrepresentable = true;
		return null;
	});
	if (!unrepresentable) return JSON.parse(serialized);
	handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
	return UNREPRESENTABLE_DEFAULT;
}
const defaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	process$1(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json.default = value;
};
const prefaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	process$1(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	if (ctx.io !== "input") return;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json._prefault = value;
};
const catchProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	process$1(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	let catchValue;
	try {
		catchValue = def.catchValue(void 0);
	} catch {
		handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	json.default = catchValue;
};
const pipeProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	const inIsTransform = def.in._zod.traits.has("$ZodTransform");
	const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
	process$1(innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = innerType;
};
const readonlyProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	process$1(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	json.readOnly = true;
};
const optionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	process$1(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
	Object.defineProperty(proto, key, {
		configurable: true,
		enumerable: false,
		get() {
			const value = make(this);
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
			return value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
		}
	});
}
var initializer = (inst, issues) => {
	$ZodError.init(inst, issues);
	inst.name = "ZodError";
	const proto = Object.getPrototypeOf(inst);
	if (_installedErrorProtos.has(proto)) return;
	_installedErrorProtos.add(proto);
	_lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
	_lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
	_lazyMethod(proto, "addIssue", (self) => (issue$1) => {
		self.issues.push(issue$1);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	_lazyMethod(proto, "addIssues", (self) => (issues$1) => {
		self.issues.push(...issues$1);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	Object.defineProperty(proto, "isEmpty", {
		configurable: true,
		enumerable: false,
		get() {
			return this.issues.length === 0;
		}
	});
};
const ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer, void 0, { Parent: Error });
const parse = /* @__PURE__ */ _parse(ZodRealError);
const parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
const safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
const safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
const encode = /* @__PURE__ */ _encode(ZodRealError);
const decode = /* @__PURE__ */ _decode(ZodRealError);
const encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
const decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
const safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
const safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
const safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
const safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);
function _ensureDefaultLocale() {
	if (!globalConfig.localeError) config(en_default());
}
function _ensureDefaultMemoizer() {
	if (!globalConfig.memoizer) config({ memoizer: memoizer() });
}
const ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
	_ensureDefaultLocale();
	$ZodType.init(inst, def);
	inst.def = def;
	inst.type = def.type;
	return inst;
}, {
	check(...chks) {
		const def = this.def;
		return this.clone(mergeDefs(def, { checks: [...def.checks ?? [], ...chks.map((ch) => typeof ch === "function" ? { _zod: {
			check: ch,
			def: { check: "custom" },
			onattach: []
		} } : ch)] }), { parent: true });
	},
	with(...chks) {
		return this.check(...chks);
	},
	clone(def, params) {
		return clone(this, def, params);
	},
	brand() {
		return this;
	},
	register(reg, meta$2) {
		reg.add(this, meta$2);
		return this;
	},
	refine(check, params) {
		return this.check(refine(check, params));
	},
	superRefine(refinement, params) {
		return this.check(superRefine(refinement, params));
	},
	overwrite(fn) {
		return this.check(/* @__PURE__ */ _overwrite(fn));
	},
	optional() {
		return optional(this);
	},
	exactOptional() {
		return exactOptional(this);
	},
	nullable() {
		return nullable(this);
	},
	nullish() {
		return optional(nullable(this));
	},
	nonoptional(params) {
		return nonoptional(this, params);
	},
	array() {
		return array(this);
	},
	or(arg) {
		return union([this, arg]);
	},
	and(arg) {
		return intersection(this, arg);
	},
	transform(tx) {
		return pipe(this, transform(tx));
	},
	default(d) {
		return _default(this, d);
	},
	prefault(d) {
		return prefault(this, d);
	},
	catch(params) {
		return _catch(this, params);
	},
	pipe(target) {
		return pipe(this, target);
	},
	readonly() {
		return readonly(this);
	},
	describe(description) {
		const cl = this.clone();
		globalRegistry.add(cl, { description });
		return cl;
	},
	meta(...args) {
		if (args.length === 0) return globalRegistry.get(this);
		const cl = this.clone();
		globalRegistry.add(cl, args[0]);
		return cl;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(fn, ...args) {
		return args.length === 0 ? fn(this) : fn(this, ...args);
	},
	get "~standard"() {
		return hide(this, "~standard", {
			...standardProps(this),
			jsonSchema: {
				input: createStandardJSONSchemaMethod(this, "input"),
				output: createStandardJSONSchemaMethod(this, "output")
			}
		});
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	},
	parse: function _parse$1(data, params) {
		return parse(this, data, params, { callee: _parse$1 });
	},
	parseAsync: async function _parseAsync$1(data, params) {
		return await parseAsync(this, data, params, { callee: _parseAsync$1 });
	},
	safeParse(data, params) {
		return safeParse(this, data, params);
	},
	async safeParseAsync(data, params) {
		return safeParseAsync(this, data, params);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(value) {
		own(this, "spa", value);
	},
	encode: function _encode$1(data, params) {
		return encode(this, data, params, { callee: _encode$1 });
	},
	decode: function _decode$1(data, params) {
		return decode(this, data, params, { callee: _decode$1 });
	},
	encodeAsync: async function _encodeAsync$1(data, params) {
		return await encodeAsync(this, data, params, { callee: _encodeAsync$1 });
	},
	decodeAsync: async function _decodeAsync$1(data, params) {
		return await decodeAsync(this, data, params, { callee: _decodeAsync$1 });
	},
	safeEncode(data, params) {
		return safeEncode(this, data, params);
	},
	safeDecode(data, params) {
		return safeDecode(this, data, params);
	},
	async safeEncodeAsync(data, params) {
		return safeEncodeAsync(this, data, params);
	},
	async safeDecodeAsync(data, params) {
		return safeDecodeAsync(this, data, params);
	},
	toJSONSchema(params) {
		return createToJSONSchemaMethod(this, {})(params);
	},
	get description() {
		return globalRegistry.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
});
const _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
	const bag = inst._zod.bag;
	inst.format = bag.format ?? null;
	inst.minLength = bag.minimum ?? null;
	inst.maxLength = bag.maximum ?? null;
}, {
	regex(...args) {
		return this.check(/* @__PURE__ */ _regex(...args));
	},
	includes(...args) {
		return this.check(/* @__PURE__ */ _includes(...args));
	},
	startsWith(...args) {
		return this.check(/* @__PURE__ */ _startsWith(...args));
	},
	endsWith(...args) {
		return this.check(/* @__PURE__ */ _endsWith(...args));
	},
	min(...args) {
		return this.check(/* @__PURE__ */ _minLength(...args));
	},
	max(...args) {
		return this.check(/* @__PURE__ */ _maxLength(...args));
	},
	length(...args) {
		return this.check(/* @__PURE__ */ _length(...args));
	},
	nonempty(...args) {
		return this.check(/* @__PURE__ */ _minLength(1, ...args));
	},
	lowercase(params) {
		return this.check(/* @__PURE__ */ _lowercase(params));
	},
	uppercase(params) {
		return this.check(/* @__PURE__ */ _uppercase(params));
	},
	trim() {
		return this.check(/* @__PURE__ */ _trim());
	},
	normalize(...args) {
		return this.check(/* @__PURE__ */ _normalize(...args));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ _toLowerCase());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ _toUpperCase());
	},
	slugify() {
		return this.check(/* @__PURE__ */ _slugify());
	}
});
const ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	_ZodString.init(inst, def);
}, {
	email(params) {
		return this.check(/* @__PURE__ */ _email(ZodEmail, params));
	},
	url(params) {
		return this.check(/* @__PURE__ */ _url(ZodURL, params));
	},
	jwt(params) {
		return this.check(/* @__PURE__ */ _jwt(ZodJWT, params));
	},
	emoji(params) {
		return this.check(/* @__PURE__ */ _emoji(ZodEmoji, params));
	},
	guid(params) {
		return this.check(/* @__PURE__ */ _guid(ZodGUID, params));
	},
	uuid(params) {
		return this.check(/* @__PURE__ */ _uuid(ZodUUID, params));
	},
	uuidv4(params) {
		return this.check(/* @__PURE__ */ _uuidv4(ZodUUID, params));
	},
	uuidv6(params) {
		return this.check(/* @__PURE__ */ _uuidv6(ZodUUID, params));
	},
	uuidv7(params) {
		return this.check(/* @__PURE__ */ _uuidv7(ZodUUID, params));
	},
	nanoid(params) {
		return this.check(/* @__PURE__ */ _nanoid(ZodNanoID, params));
	},
	cuid(params) {
		return this.check(/* @__PURE__ */ _cuid(ZodCUID, params));
	},
	cuid2(params) {
		return this.check(/* @__PURE__ */ _cuid2(ZodCUID2, params));
	},
	ulid(params) {
		return this.check(/* @__PURE__ */ _ulid(ZodULID, params));
	},
	base64(params) {
		return this.check(/* @__PURE__ */ _base64(ZodBase64, params));
	},
	base64url(params) {
		return this.check(/* @__PURE__ */ _base64url(ZodBase64URL, params));
	},
	xid(params) {
		return this.check(/* @__PURE__ */ _xid(ZodXID, params));
	},
	ksuid(params) {
		return this.check(/* @__PURE__ */ _ksuid(ZodKSUID, params));
	},
	ipv4(params) {
		return this.check(/* @__PURE__ */ _ipv4(ZodIPv4, params));
	},
	ipv6(params) {
		return this.check(/* @__PURE__ */ _ipv6(ZodIPv6, params));
	},
	cidrv4(params) {
		return this.check(/* @__PURE__ */ _cidrv4(ZodCIDRv4, params));
	},
	cidrv6(params) {
		return this.check(/* @__PURE__ */ _cidrv6(ZodCIDRv6, params));
	},
	e164(params) {
		return this.check(/* @__PURE__ */ _e164(ZodE164, params));
	},
	datetime(params) {
		return this.check(/* @__PURE__ */ _isoDateTime(ZodISODateTime, params));
	},
	date(params) {
		return this.check(/* @__PURE__ */ _isoDate(ZodISODate, params));
	},
	time(params) {
		return this.check(/* @__PURE__ */ _isoTime(ZodISOTime, params));
	},
	duration(params) {
		return this.check(/* @__PURE__ */ _isoDuration(ZodISODuration, params));
	}
});
function string(params) {
	return /* @__PURE__ */ _string(ZodString, params);
}
const ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	_ZodString.init(inst, def);
});
const ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
	$ZodISODateTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
	$ZodISODate.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
	$ZodISOTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
	$ZodISODuration.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
	$ZodEmail.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
	$ZodGUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
	$ZodUUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
	$ZodURL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
	$ZodEmoji.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
	$ZodNanoID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
	$ZodCUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
	$ZodCUID2.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
	$ZodULID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
	$ZodXID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
	$ZodKSUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
	$ZodIPv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
	$ZodIPv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
	$ZodCIDRv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
	$ZodCIDRv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
	$ZodBase64.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
	$ZodBase64URL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
	$ZodE164.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
	$ZodJWT.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
	$ZodNumber.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
	const bag = inst._zod.bag;
	inst.minValue = Math.max(bag.minimum ?? Number.NEGATIVE_INFINITY, bag.exclusiveMinimum ?? Number.NEGATIVE_INFINITY) ?? null;
	inst.maxValue = Math.min(bag.maximum ?? Number.POSITIVE_INFINITY, bag.exclusiveMaximum ?? Number.POSITIVE_INFINITY) ?? null;
	inst.isInt = (bag.format ?? "").includes("int") || Number.isSafeInteger(bag.multipleOf ?? .5);
	inst.isFinite = true;
	inst.format = bag.format ?? null;
}, {
	gt(value, params) {
		return this.check(/* @__PURE__ */ _gt(value, params));
	},
	gte(value, params) {
		return this.check(/* @__PURE__ */ _gte(value, params));
	},
	min(value, params) {
		return this.check(/* @__PURE__ */ _gte(value, params));
	},
	lt(value, params) {
		return this.check(/* @__PURE__ */ _lt(value, params));
	},
	lte(value, params) {
		return this.check(/* @__PURE__ */ _lte(value, params));
	},
	max(value, params) {
		return this.check(/* @__PURE__ */ _lte(value, params));
	},
	int(params) {
		return this.check(int(params));
	},
	safe(params) {
		return this.check(int(params));
	},
	positive(params) {
		return this.check(/* @__PURE__ */ _gt(0, params));
	},
	nonnegative(params) {
		return this.check(/* @__PURE__ */ _gte(0, params));
	},
	negative(params) {
		return this.check(/* @__PURE__ */ _lt(0, params));
	},
	nonpositive(params) {
		return this.check(/* @__PURE__ */ _lte(0, params));
	},
	multipleOf(value, params) {
		return this.check(/* @__PURE__ */ _multipleOf(value, params));
	},
	step(value, params) {
		return this.check(/* @__PURE__ */ _multipleOf(value, params));
	},
	finite() {
		return this;
	}
});
function number(params) {
	return /* @__PURE__ */ _number(ZodNumber, params);
}
const ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
	$ZodNumberFormat.init(inst, def);
	ZodNumber.init(inst, def);
});
function int(params) {
	return /* @__PURE__ */ _int(ZodNumberFormat, params);
}
const ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
	$ZodUnknown.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
	return /* @__PURE__ */ _unknown(ZodUnknown);
}
const ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
	$ZodNever.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
	return /* @__PURE__ */ _never(ZodNever, params);
}
const ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodArray.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
	inst.element = def.element;
}, {
	min(n, params) {
		return this.check(/* @__PURE__ */ _minLength(n, params));
	},
	nonempty(params) {
		return this.check(/* @__PURE__ */ _minLength(1, params));
	},
	max(n, params) {
		return this.check(/* @__PURE__ */ _maxLength(n, params));
	},
	length(n, params) {
		return this.check(/* @__PURE__ */ _length(n, params));
	},
	unwrap() {
		return this.element;
	}
});
function array(element, params) {
	return /* @__PURE__ */ _array(ZodArray, element, params);
}
const ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodObjectJIT.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
	installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
	keyof() {
		return _enum(Object.keys(this._zod.def.shape));
	},
	catchall(catchall) {
		return this.clone({
			...this._zod.def,
			catchall
		});
	},
	passthrough() {
		return this.clone({
			...this._zod.def,
			catchall: unknown()
		});
	},
	loose() {
		return this.clone({
			...this._zod.def,
			catchall: unknown()
		});
	},
	strict() {
		return this.clone({
			...this._zod.def,
			catchall: never()
		});
	},
	strip() {
		return this.clone({
			...this._zod.def,
			catchall: void 0
		});
	},
	extend(incoming) {
		return extend(this, incoming);
	},
	safeExtend(incoming) {
		return safeExtend(this, incoming);
	},
	merge(other) {
		return merge(this, other);
	},
	pick(mask) {
		return pick(this, mask);
	},
	omit(mask) {
		return omit(this, mask);
	},
	partial(...args) {
		return partial(ZodOptional, this, args[0]);
	},
	exactPartial(...args) {
		return partial(ZodExactOptional, this, args[0], "exactPartial");
	},
	required(...args) {
		return required(ZodNonOptional, this, args[0]);
	}
});
function object(shape, params) {
	return new ZodObject({
		type: "object",
		shape: shape ?? {},
		...normalizeParams(params)
	});
}
const ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
	$ZodUnion.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
	inst.options = def.options;
});
function union(options, params) {
	return new ZodUnion({
		type: "union",
		options,
		...normalizeParams(params)
	});
}
const ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
	$ZodIntersection.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
	return new ZodIntersection({
		type: "intersection",
		left,
		right
	});
}
const ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
	$ZodEnum.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
	inst.enum = def.entries;
	inst.options = Object.values(def.entries);
	const keys = new Set(Object.keys(def.entries));
	inst.extract = (values, params) => {
		const newEntries = {};
		for (const value of values) if (keys.has(value)) newEntries[value] = def.entries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
	inst.exclude = (values, params) => {
		const newEntries = { ...def.entries };
		for (const value of values) if (keys.has(value)) delete newEntries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
});
function _enum(values, params) {
	return new ZodEnum({
		type: "enum",
		entries: Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values,
		...normalizeParams(params)
	});
}
const ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
	$ZodLiteral.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
	inst.values = new Set(def.values);
	Object.defineProperty(inst, "value", { get() {
		if (def.values.length > 1) throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return def.values[0];
	} });
});
function literal(value, params) {
	return new ZodLiteral({
		type: "literal",
		values: Array.isArray(value) ? value : [value],
		...normalizeParams(params)
	});
}
const ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodTransform.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
	inst._zod.parse = (payload, _ctx) => {
		if (_ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		payload.addIssue = (issue$1) => {
			if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, def));
			else {
				const _issue = issue$1;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = inst);
				payload.issues.push(issue(_issue));
			}
		};
		const output = def.transform(payload.value, payload);
		if (output instanceof Promise) return output.then((output$1) => {
			payload.value = output$1;
			return payload;
		});
		payload.value = output;
		return payload;
	};
});
function transform(fn) {
	return new ZodTransform({
		type: "transform",
		transform: fn
	});
}
const ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
	return new ZodOptional({
		type: "optional",
		innerType
	});
}
const ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
	$ZodExactOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
	return new ZodExactOptional({
		type: "optional",
		innerType
	});
}
const ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
	$ZodNullable.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
	return new ZodNullable({
		type: "nullable",
		innerType
	});
}
const ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
	$ZodDefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
	return new ZodDefault({
		type: "default",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
const ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
	$ZodPrefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
	return new ZodPrefault({
		type: "prefault",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
const ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
	$ZodNonOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
	return new ZodNonOptional({
		type: "nonoptional",
		innerType,
		...normalizeParams(params)
	});
}
const ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
	$ZodCatch.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
	return new ZodCatch({
		type: "catch",
		innerType,
		catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
	});
}
const ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
	$ZodPipe.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
	inst.in = def.in;
	inst.out = def.out;
});
function pipe(in_, out) {
	return new ZodPipe({
		type: "pipe",
		in: in_,
		out
	});
}
const ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
	$ZodReadonly.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
	return new ZodReadonly({
		type: "readonly",
		innerType
	});
}
const ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
	$ZodCustom.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
	return /* @__PURE__ */ _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
	return /* @__PURE__ */ _superRefine(fn, params);
}
var num = union([number().finite(), string().refine((v) => parseLedgerNumber(v) !== null, "请填写有效数字")]);
var str = string();
var person = object({
	id: str,
	name: str
}).passthrough();
var teams = array(object({
	id: str.trim().min(1),
	name: str.trim().min(1).max(100)
}).passthrough()).refine((rows) => new Set(rows.map((row) => row.id)).size === rows.length, "班组编号重复").refine((rows) => new Set(rows.map((row) => row.name)).size === rows.length, "班组名称重复");
var attendance = object({
	name: str,
	year: num,
	month: num
}).passthrough();
var attendanceDoc = object({ fileName: str }).passthrough();
var payment = object({
	owner: str,
	amount: num
}).passthrough();
var contract = object({
	id: str,
	name: str
}).passthrough();
var contractEntry = object({
	contractId: str,
	kind: _enum([
		"report",
		"invoice",
		"receipt"
	])
}).passthrough();
var expense = object({
	name: str,
	amount: num
}).passthrough();
var policy = object({ policyNo: str }).passthrough();
var member = object({ name: str }).passthrough();
var TELLTALE_KEYS = [
	"year",
	"years",
	"people",
	"teams",
	"attendance",
	"payments",
	"contracts",
	"contractEntries",
	"expenses",
	"insurancePolicies",
	"insuranceMembers"
];
const ledgerPayloadSchema = object({
	empty: literal(false).optional(),
	unreadable: literal(false).optional(),
	schemaVersion: num.optional(),
	year: num.optional(),
	years: array(num).optional(),
	people: array(person).optional(),
	teams: teams.optional(),
	attendance: array(attendance).optional(),
	attendanceDocs: array(attendanceDoc).optional(),
	payments: array(payment).optional(),
	contracts: array(contract).optional(),
	contractEntries: array(contractEntry).optional(),
	expenses: array(expense).optional(),
	insurancePolicies: array(policy).optional(),
	insuranceMembers: array(member).optional()
}).passthrough().refine((v) => TELLTALE_KEYS.some((k) => k in v), { message: "内容不像台账（缺少全部台账字段），已拒绝写入以免清空数据" });
function validateLedgerPayload(body) {
	const r = ledgerPayloadSchema.safeParse(body);
	if (r.success) return null;
	const first = r.error.issues[0];
	return `台账数据格式不对：${first?.path.join(".") || "(根)"} ${first?.message || ""}`.trim();
}
function ledgerPayloadSummary(body) {
	if (!body || typeof body !== "object") return { type: typeof body };
	const o = body;
	const count = (v) => Array.isArray(v) ? v.length : "-";
	return {
		schemaVersion: o.schemaVersion ?? "(无)",
		year: o.year ?? "-",
		people: count(o.people),
		teams: count(o.teams),
		attendance: count(o.attendance),
		payments: count(o.payments),
		contracts: count(o.contracts),
		contractEntries: count(o.contractEntries),
		expenses: count(o.expenses),
		insurancePolicies: count(o.insurancePolicies)
	};
}
var CORRUPT_MSG = "服务器上的台账文件读取失败，已拒绝读写。请从 data/backups 恢复或联系管理员（不要手动清空 data）。";
function jsonResponse(body, init) {
	const bytes = Buffer.from(JSON.stringify(body), "utf8");
	const headers = new Headers({
		"content-type": "application/json; charset=utf-8",
		vary: "Accept-Encoding",
		"cache-control": "no-store"
	});
	const status = init.status ?? 200;
	if (ledgerGzipEnabled() && acceptsGzip(init.acceptEncoding)) try {
		const gz = gzipSync(bytes);
		headers.set("content-encoding", "gzip");
		headers.set("content-length", String(gz.length));
		return new Response(gz, {
			status,
			headers
		});
	} catch {}
	headers.set("content-length", String(bytes.length));
	return new Response(bytes, {
		status,
		headers
	});
}
const Route$23 = createFileRoute("/api/ledger")({ server: { handlers: {
	GET: async ({ request }) => {
		if (!persistOn()) return Response.json({
			persist: false,
			empty: true
		});
		const acceptEncoding = request.headers.get("accept-encoding");
		return withTenant(request, async () => {
			const { data, revision } = await readLedgerWithRevision();
			if (ledgerUnreadable(data)) return Response.json({
				error: CORRUPT_MSG,
				corrupt: true
			}, { status: 503 });
			const response = jsonResponse({
				persist: true,
				...data
			}, { acceptEncoding });
			response.headers.set("X-Ledger-Revision", revision);
			return response;
		}, "people.view");
	},
	PUT: async ({ request }) => {
		if (!persistOn()) return Response.json({ persist: false }, { status: 400 });
		return withTenant(request, async () => {
			const encoding = request.headers.get("content-encoding");
			const unknown$1 = [...new Set(encodingTokens(encoding).filter((t) => !GZIP_ENCODINGS.has(t)))];
			if (unknown$1.length) {
				await logServer("warn", "台账写入被拒：不支持的 content-encoding", { encoding });
				return Response.json({
					error: `不支持的请求压缩格式（content-encoding: ${unknown$1.join(", ")}），请用 gzip 或不压缩`,
					invalid: true
				}, { status: 400 });
			}
			let buf;
			const maxBytes = ledgerMaxBytes();
			const declared = Number(request.headers.get("content-length") || 0);
			if (Number.isFinite(declared) && declared > maxBytes) {
				await logServer("warn", "台账写入被拒：content-length 超过上限", {
					contentLength: declared,
					maxMb: Math.floor(maxBytes / 1024 / 1024)
				});
				return Response.json({
					error: `请求体超过服务器上限（${Math.floor(maxBytes / 1024 / 1024)}MB），已拒绝保存`,
					invalid: true
				}, { status: 413 });
			}
			try {
				buf = Buffer.from(await request.arrayBuffer());
			} catch {
				return Response.json({
					error: "读取请求体失败",
					invalid: true
				}, { status: 400 });
			}
			const decoded = decodeRequestBody(buf, encoding, maxBytes);
			if (!decoded.ok) {
				await logServer("warn", `台账写入被拒：${decoded.reason === "too-large" ? "解压/解析后超过上限" : "请求体解压失败"}`, {
					encoding,
					status: decoded.status,
					maxMb: Math.floor(maxBytes / 1024 / 1024),
					receivedBytes: buf.length
				});
				return Response.json({
					error: decoded.error,
					invalid: true,
					tooLarge: decoded.reason === "too-large"
				}, { status: decoded.status });
			}
			const text = decoded.text;
			let body;
			try {
				body = JSON.parse(text);
			} catch {
				return Response.json({
					error: "请求体不是合法 JSON",
					invalid: true
				}, { status: 400 });
			}
			const bad = validateLedgerPayload(body);
			if (bad) {
				await logServer("error", "台账写入被拒：结构不合法", {
					reason: bad,
					payload: ledgerPayloadSummary(body)
				});
				return Response.json({
					error: bad,
					invalid: true
				}, { status: 400 });
			}
			const expected = request.headers.get("if-match");
			const { result, revision } = await writeLedgerEx(body, expected === null ? void 0 : expected);
			if (result === "unreadable") {
				await logServer("error", "拒绝覆盖损坏的台账文件", {});
				return Response.json({
					error: CORRUPT_MSG,
					corrupt: true
				}, { status: 503 });
			}
			if (result === "conflict") {
				await logServer("warn", "台账保存冲突", { payload: ledgerPayloadSummary(body) });
				return Response.json({
					error: "台账已被其他设备修改，请重新加载后再保存",
					conflict: true
				}, { status: 409 });
			}
			const response = Response.json({ ok: true });
			if (revision) response.headers.set("X-Ledger-Revision", revision);
			return response;
		}, "ledger.manage");
	}
} } });
function kindOf$1(v) {
	if (v === "id" || v === "idFront" || v === "idBack" || v === "bank" || v === "ic") return v === "idFront" ? "id" : v;
	return null;
}
var PHOTO_CN = {
	id: "身份证正面",
	idBack: "身份证反面",
	bank: "银行卡",
	ic: "IC卡"
};
const Route$24 = createFileRoute("/api/photo")({ server: { handlers: {
	GET: async ({ request }) => {
		if (!persistOn()) return Response.json({ url: null });
		const url = new URL(request.url);
		const name = url.searchParams.get("name") || "";
		const kind = kindOf$1(url.searchParams.get("kind"));
		if (!name || !kind) return Response.json({ url: null });
		return withTenant(request, async (t) => {
			const hit = await findPhotoPath(name, kind);
			if (!hit) return Response.json({
				url: null,
				file: null
			});
			return Response.json({
				url: bookResourceUrl(`/api/photo-file?name=${encodeURIComponent(name)}&kind=${kind}&v=${encodeURIComponent(hit.file)}`, {
					bookId: t.bookId,
					userId: t.user.id
				}),
				file: hit.file
			}, { headers: { "cache-control": "no-store" } });
		}, "people.view");
	},
	PUT: async ({ request }) => {
		if (!persistOn()) return Response.json({ ok: false }, { status: 400 });
		const t = await gateTenant(request);
		if (t instanceof Response) return t;
		if (Number(request.headers.get("content-length") || 0) > 20 * 1024 * 1024) return Response.json({ error: "照片太大，最大 20MB" }, { status: 413 });
		let body;
		try {
			body = await request.json();
		} catch {
			return Response.json({ error: "请求体不是合法 JSON" }, { status: 400 });
		}
		const kind = kindOf$1(body.kind || null);
		if (!body.name || !kind || !body.dataUrl) return Response.json({ ok: false }, { status: 400 });
		if (Buffer.byteLength(String(body.name), "utf8") > 120) return Response.json({ error: "文件名太长（最多 120 字节），请改短一点" }, { status: 400 });
		if (body.dataUrl.length > 20 * 1024 * 1024) return Response.json({ error: "照片太大，最大 20MB" }, { status: 413 });
		if (!photoNameWritable(body.name)) return Response.json({ error: "文件名去掉非法字符后为空，请换一个名字" }, { status: 400 });
		if (!isWritablePhotoDataUrl(body.dataUrl)) return Response.json({ error: "照片数据格式不对（需要 data:image/…;base64,… 的图片数据）" }, { status: 400 });
		const denied = await needDenied(request, t, "photos.edit");
		if (denied) return denied;
		return runInTenant(t, async () => {
			await savePhoto(body.name, kind, body.dataUrl);
			return Response.json({ ok: true });
		});
	},
	DELETE: async ({ request }) => {
		if (!persistOn()) return Response.json({ ok: false }, { status: 400 });
		const url = new URL(request.url);
		const name = url.searchParams.get("name") || "";
		const kind = kindOf$1(url.searchParams.get("kind"));
		if (!name || !kind) return Response.json({ ok: false }, { status: 400 });
		if (!photoNameWritable(name)) return Response.json({ error: "文件名去掉非法字符后为空，没有可删除的照片" }, { status: 400 });
		return withTenant(request, async (t) => {
			await removePhoto(name, kind);
			await auditTenantDelete(t, {
				action: "删除照片",
				module: "照片",
				detail: `${name} ${PHOTO_CN[kind] || kind}（服务端记录）`
			});
			return Response.json({ ok: true });
		}, "photos.edit");
	}
} } });
const Route$25 = createFileRoute("/api/photo-adopt")({ server: { handlers: { POST: async ({ request }) => {
	if (!persistOn()) return Response.json({ error: "未开持久化" }, { status: 400 });
	return withTenant(request, async () => {
		const led = await readLedger();
		if (ledgerUnreadable(led)) return Response.json({ error: "台账不可读" }, { status: 500 });
		return Response.json({
			ok: true,
			...await adoptLegacyAssets(led)
		});
	}, ["photos.edit", "files.edit"]);
} } } });
function kindOf(v) {
	if (v === "id" || v === "idFront" || v === "idBack" || v === "bank" || v === "ic") return v === "idFront" ? "id" : v;
	return null;
}
const Route$26 = createFileRoute("/api/photo-file")({ server: { handlers: { GET: async ({ request }) => {
	if (!persistOn()) return new Response("no", { status: 404 });
	const url = new URL(request.url);
	const name = url.searchParams.get("name") || "";
	const kind = kindOf(url.searchParams.get("kind"));
	if (!name || !kind) return new Response("no", { status: 404 });
	return withTenant(request, async () => {
		const hit = await findPhotoPath(name, kind);
		if (!hit) return new Response("no", { status: 404 });
		const buf = await readFile(hit.path);
		return new Response(buf, { headers: {
			"content-type": hit.mime,
			"x-content-type-options": "nosniff",
			"cache-control": "private, no-store",
			"content-disposition": `inline; filename*=UTF-8''${encodeURIComponent(hit.file)}`
		} });
	}, "people.view");
} } } });
async function namesFrom(request) {
	const q = (new URL(request.url).searchParams.get("names") || "").split("\n").filter(Boolean);
	if (request.method === "GET") return q;
	const body = await request.json().catch(() => ({}));
	if (Array.isArray(body.names) && body.names.length) return body.names.map(String).filter(Boolean);
	return q;
}
const Route$27 = createFileRoute("/api/photo-flags")({ server: { handlers: {
	GET: async ({ request }) => {
		if (!persistOn()) return Response.json({ flags: {} });
		const names = await namesFrom(request);
		return withTenant(request, async () => Response.json({ flags: await photoFlags(names) }), "people.view");
	},
	POST: async ({ request }) => {
		if (!persistOn()) return Response.json({ flags: {} });
		const names = await namesFrom(request);
		return withTenant(request, async () => Response.json({ flags: await photoFlags(names) }), "people.view");
	}
} } });
var MAX_NAMES = 500;
const Route$28 = createFileRoute("/api/photo-scan")({ server: { handlers: { POST: async ({ request }) => {
	if (!persistOn()) return Response.json({ error: "未开持久化" }, { status: 400 });
	const body = await request.json().catch(() => ({}));
	const given = Array.isArray(body.names) ? body.names.map(String).filter(Boolean).slice(0, MAX_NAMES) : [];
	return withTenant(request, async () => {
		let names = given;
		if (!names.length) {
			const led = await readLedger();
			if (ledgerUnreadable(led)) return Response.json({ error: "台账文件读取失败" }, { status: 503 });
			names = (Array.isArray(led.people) ? led.people : []).map((p) => String(p.name || "").trim()).filter(Boolean).slice(0, MAX_NAMES);
		}
		return Response.json(await scanPhotoFolder(names));
	}, given.length ? "photos.view" : ["photos.view", "people.view"]);
} } } });
var access$1 = [
	"people.view",
	"photos.view",
	"attendance.view"
];
const Route$29 = createFileRoute("/api/self-service")({ server: { handlers: {
	GET: async ({ request }) => withTenant(request, (tenant) => readLookupSettings(tenant).catch(() => reply({ error: "无法读取查询设置" }, 503)), access$1),
	PUT: async ({ request }) => withTenant(request, (tenant) => {
		if (!validSource(request)) return Response.json({ error: "请从设置页面操作" }, { status: 403 });
		return writeLookupSettings(request, tenant).catch(() => reply({ error: "未能确认设置结果，请刷新核对" }, 503));
	}, access$1)
} } });
const Route$30 = createFileRoute("/api/update")({ server: { handlers: {
	GET: async ({ request }) => {
		try {
			const t = await resolveTenant(request);
			if (persistOn() && !t.user) return Response.json({
				portable: false,
				error: "请先登录"
			}, { status: 401 });
			const url = new URL(request.url);
			if (url.searchParams.has("status")) return Response.json({ status: updateJobStatus() });
			const info = await checkUpdate(url.searchParams.has("fresh"));
			return Response.json({
				...info,
				portable: isPortable(),
				status: updateJobStatus()
			});
		} catch (e) {
			return Response.json({
				portable: false,
				error: e instanceof Error ? e.message : "检查失败"
			}, { status: 200 });
		}
	},
	POST: async ({ request }) => {
		try {
			try {
				await request.json();
			} catch {}
			if (!checkSameOrigin(request.headers)) {
				await logServer("warn", "更新请求被同源校验拒绝", {
					origin: request.headers.get("origin") || request.headers.get("referer") || "",
					host: request.headers.get("host") || "",
					forwardedHost: request.headers.get("x-forwarded-host") || ""
				});
				return Response.json({ error: "来源不一致，已拒绝。若通过反向代理访问，请让代理透传 Host（或设置 X-Forwarded-Host）。" }, { status: 403 });
			}
			const t = await resolveTenant(request);
			if (!t.user) return Response.json({ error: "请先登录" }, { status: 401 });
			if (t.user.role !== "admin") return Response.json({ error: "只有管理员能更新" }, { status: 403 });
			const status = startUpdateJob();
			return Response.json({
				ok: true,
				started: true,
				accepted: true,
				status
			});
		} catch (e) {
			const msg = e instanceof Error && e.message ? e.message : "更新过程出错（详情见 data/logs/ 或 data/.gongdi-update-error.txt）";
			await logServer("error", "一键更新异常", { error: msg });
			return Response.json({ error: msg }, { status: 500 });
		}
	}
} } });
const Route$31 = createFileRoute("/api/update-log")({ server: { handlers: { GET: async ({ request }) => {
	const t = await resolveTenant(request);
	if (persistOn() && !t.user) return Response.json({ error: "请先登录" }, { status: 401 });
	if (persistOn() && t.user?.role !== "admin") return Response.json({ error: "只有管理员能看更新日志" }, { status: 403 });
	return Response.json({
		ok: true,
		...await readUpdateLog()
	});
} } } });
const Route$32 = createFileRoute("/api/version")({ server: { handlers: { GET: async () => {
	const text = await readVersionText();
	return Response.json(parseChangelog(text || "1.0.2\n\n[1.0.2]\n左下角点版本号查看更新记录"));
} } } });
async function addYearAndRedirect(request, year) {
	const referer = request.headers.get("referer");
	let back = "/";
	try {
		if (referer) back = new URL(referer).pathname || "/";
	} catch {
		back = "/";
	}
	if (!isValidYear(year)) return Response.redirect(new URL(back, request.url), 303);
	if (!persistOn()) {
		const url = new URL(back, request.url);
		url.searchParams.set("addYear", String(year));
		return Response.redirect(url, 303);
	}
	const data = await readStoredLedger();
	if (ledgerUnreadable(data)) return Response.json({ error: "台账文件读取失败，已拒绝写入" }, { status: 503 });
	const rec = !("empty" in data && data.empty) ? data : {
		year: 2026,
		years: [2026],
		people: [],
		attendance: [],
		payments: [],
		accessHash: ""
	};
	const years = Array.isArray(rec.years) ? [...rec.years] : [2026];
	if (!years.includes(year)) years.push(year);
	years.sort((a, b) => a - b);
	const result = await writeLedger({
		...rec,
		years,
		year
	}, ledgerRevisionValue(data));
	if (result !== "ok") {
		await logServer("warn", "新增年份写入被拒", {
			year,
			result
		});
		return Response.json({ error: "台账已被其他设备修改，请重新打开页面后再试" }, { status: 409 });
	}
	return Response.redirect(new URL(back, request.url), 303);
}
const Route$33 = createFileRoute("/api/year")({ server: { handlers: {
	GET: async () => Response.json({ error: "请在月度考勤里新增年份" }, { status: 405 }),
	POST: async ({ request }) => withTenant(request, async () => {
		let form;
		try {
			form = await request.formData();
		} catch {
			return Response.json({ error: "请求体不是表单数据" }, { status: 400 });
		}
		return addYearAndRedirect(request, Number(form.get("year") || form.get("add") || 0));
	}, "settings.year")
} } });
function ymKey(y, m) {
	return y * 12 + m;
}
function ymdParts(value) {
	const t = parseDateYmd(value);
	if (!t) return null;
	const m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
	if (!m) return null;
	return {
		year: Number(m[1]),
		month: Number(m[2])
	};
}
function parseExportRange(url, fallbackYear) {
	const sp = url.searchParams;
	const scopeRaw = (sp.get("scope") || "").trim();
	const yearRaw = sp.get("year");
	const yearNum = Number(yearRaw || fallbackYear || 2026);
	const year = yearNum >= 2e3 && yearNum <= 2100 ? yearNum : fallbackYear || 2026;
	const yearMode = () => ({
		scope: "year",
		year,
		fromY: year,
		fromM: 1,
		toY: year,
		toM: 12,
		lo: ymKey(year, 1),
		hi: ymKey(year, 12),
		stamp: `${year}年`
	});
	const allMode = () => ({
		scope: "all",
		year,
		fromY: 2e3,
		fromM: 1,
		toY: 2100,
		toM: 12,
		lo: 0,
		hi: 99999,
		stamp: "全部"
	});
	if (scopeRaw === "range") {
		let fromY = Number(sp.get("fromY") || year);
		let fromM = Number(sp.get("fromM") || 1);
		let toY = Number(sp.get("toY") || year);
		let toM = Number(sp.get("toM") || 12);
		if (!(fromY >= 2e3 && fromY <= 2100)) fromY = year;
		if (!(toY >= 2e3 && toY <= 2100)) toY = year;
		if (!(fromM >= 1 && fromM <= 12)) fromM = 1;
		if (!(toM >= 1 && toM <= 12)) toM = 12;
		let lo = ymKey(fromY, fromM);
		let hi = ymKey(toY, toM);
		if (lo > hi) {
			[lo, hi] = [hi, lo];
			[fromY, fromM, toY, toM] = [
				toY,
				toM,
				fromY,
				fromM
			];
		}
		const stamp = fromY === toY && fromM === toM ? `${fromY}年${fromM}月` : `${fromY}年${fromM}月至${toY}年${toM}月`;
		return {
			scope: "range",
			year: fromY,
			fromY,
			fromM,
			toY,
			toM,
			lo,
			hi,
			stamp
		};
	}
	if (scopeRaw === "all") return allMode();
	if (scopeRaw === "year") return yearMode();
	if (yearRaw != null && yearRaw !== "") return yearMode();
	return allMode();
}
function monthsOfRange(range) {
	if (range.scope === "year") return Array.from({ length: 12 }, (_, i) => ({
		year: range.year,
		month: i + 1
	}));
	const out = [];
	for (let k = range.lo; k <= range.hi; k++) {
		const year = Math.floor((k - 1) / 12);
		const month = (k - 1) % 12 + 1;
		out.push({
			year,
			month
		});
	}
	return out;
}
function monthsFromAttendance(attendance$1) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const a of attendance$1 || []) {
		if (!hasContent(a)) continue;
		const y = a.year;
		const m = a.month;
		if (!(y >= 2e3 && y <= 2100) || !(m >= 1 && m <= 12)) continue;
		const k = ymKey(y, m);
		if (seen.has(k)) continue;
		seen.add(k);
		out.push({
			year: y,
			month: m,
			k
		});
	}
	out.sort((a, b) => a.k - b.k);
	return out.map(({ year, month }) => ({
		year,
		month
	}));
}
function inExportRange(y, m, range) {
	if (range.scope === "all") return true;
	const k = ymKey(y, m);
	return k >= range.lo && k <= range.hi;
}
function filterAttendanceExport(attendance$1, range) {
	if (range.scope === "all") return attendance$1 || [];
	return (attendance$1 || []).filter((a) => inExportRange(a.year, a.month, range));
}
function filterPaymentsExport(payments, range) {
	if (range.scope === "all") return payments || [];
	return (payments || []).filter((p) => {
		if (!p.date) return true;
		const parts = ymdParts(p.date);
		if (!parts) {
			const y = dateYear(p.date);
			if (y == null) return true;
			return y >= range.fromY && y <= range.toY;
		}
		return inExportRange(parts.year, parts.month, range);
	});
}
function filterExpensesExport(expenses, range) {
	if (range.scope === "all") return expenses || [];
	return (expenses || []).filter((e) => {
		const parts = ymdParts(e.date) || ymdParts(e.period) || ymdParts(e.payoutDate);
		if (parts) return inExportRange(parts.year, parts.month, range);
		const y = Number(e.year) || dateYear(e.date) || dateYear(e.period) || 0;
		if (y >= 2e3) return y >= range.fromY && y <= range.toY;
		return true;
	});
}
function filterContractsExport(contracts, entries, range) {
	if (range.scope === "all") return {
		contracts: contracts || [],
		entries: entries || []
	};
	const filtered = (contracts || []).filter((c) => {
		const y = Number(c.year);
		if (!(y >= 2e3)) return true;
		return y >= range.fromY && y <= range.toY;
	});
	const ids = new Set(filtered.map((c) => c.id));
	return {
		contracts: filtered,
		entries: (entries || []).filter((e) => ids.has(e.contractId))
	};
}
function fileStamp(range, kind) {
	const label = {
		full: "总台账",
		att: "考勤",
		pay: "发放记录",
		exp: "报销单",
		con: "合同明细",
		people: "人员名单"
	}[kind] || "导出";
	if (kind === "people") return "人员名单.xlsx";
	if (range.scope === "all") return `${label}.xlsx`;
	return `${range.stamp}${label}.xlsx`;
}
async function xlsxFile(wb, filename) {
	const data = await writeCenteredXlsx(wb);
	const ascii = filename.replace(/[^\x20-\x7e]/g, "_");
	return new Response(data, { headers: {
		"Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		"Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
		"Cache-Control": "no-store"
	} });
}
var KIND_ALIAS = { "ledger-export": "export" };
const Route$34 = createFileRoute("/api/file/$kind")({ server: { handlers: { GET: async ({ params, request }) => {
	const url = new URL(request.url);
	const year = Number(url.searchParams.get("year") || String((/* @__PURE__ */ new Date()).getFullYear())) || (/* @__PURE__ */ new Date()).getFullYear();
	const kind = KIND_ALIAS[String(params.kind || "")] || params.kind;
	const need = filePermissions(kind);
	const auditExport = async (tenant, action, filename) => {
		if (!tenant?.user) return;
		try {
			await appendAudit({
				userId: tenant.user.id,
				userName: tenant.user.name || tenant.user.username,
				action,
				detail: filename,
				module: "导出"
			});
		} catch (err) {
			await logServer("error", "导出操作记录写入失败", {
				action,
				filename,
				error: String(err)
			});
		}
	};
	const handle = async (tenant) => {
		const saveXlsx = async (wb, filename, action) => {
			const resp = await xlsxFile(wb, filename);
			await auditExport(tenant, action, filename);
			return resp;
		};
		if (kind === "people-template") return xlsxFile(peopleTemplateWb(), "人员导入模板.xlsx");
		if (kind === "attendance-template") return xlsxFile(attendanceTemplateWb(year), `${year}年考勤导入模板.xlsx`);
		if (kind === "payment-template") return xlsxFile(paymentTemplateWb(), "发放记录导入模板.xlsx");
		if (kind === "expense-template") return xlsxFile(expenseTemplateWb(), "报销单导入模板.xlsx");
		if (kind === "contract-template") return xlsxFile(contractTemplateWb(), "合同导入模板.xlsx");
		if (kind === "insurance-member-template") return xlsxFile(insuranceMemberTemplateWb(), "保险人员导入模板.xlsx");
		if (kind === "contract-export" || kind === "export" || kind === "payment-export" || kind === "expense-export" || kind === "people-export" || kind === "attendance-export") {
			const range = parseExportRange(url, year);
			const data = persistOn() ? await readLedger() : { empty: true };
			if (ledgerUnreadable(data)) return Response.json({ error: "服务器上的台账文件损坏，已拒绝导出。请从 data/backups 恢复。" }, { status: 503 });
			const rec = "empty" in data && data.empty ? {} : data;
			if (kind === "contract-export") {
				const { contracts, entries } = filterContractsExport(rec.contracts || [], rec.contractEntries || [], range);
				return saveXlsx(buildContractWorkbook({
					contracts,
					entries
				}), fileStamp(range, "con"), "导出合同明细");
			}
			if (kind === "people-export") return saveXlsx(buildPeopleWorkbook(rec.people || []), fileStamp(range, "people"), "导出人员名单");
			const people = rec.people || [];
			const attendance$1 = filterAttendanceExport(rec.attendance || [], range);
			const payments = filterPaymentsExport(rec.payments || [], range);
			const expenses = filterExpensesExport(rec.expenses || [], range);
			if (kind === "payment-export") return saveXlsx(buildPaymentWorkbook(payments), fileStamp(range, "pay"), "导出发放记录");
			if (kind === "expense-export") return saveXlsx(buildExpenseWorkbook(expenses), fileStamp(range, "exp"), "导出报销单");
			let months = range.scope === "all" ? monthsFromAttendance(attendance$1) : monthsOfRange(range);
			if (!months.length) months = Array.from({ length: 12 }, (_, i) => ({
				year: range.year,
				month: i + 1
			}));
			const skip = kind === "attendance-export";
			const contractData = skip ? void 0 : filterContractsExport(rec.contracts || [], rec.contractEntries || [], range);
			return saveXlsx(buildFullWorkbook({
				year: range.year,
				teams: rec.teams || [],
				people,
				attendance: attendance$1,
				payments,
				expenses,
				insurancePolicies: skip ? [] : rec.insurancePolicies || [],
				insuranceMembers: skip ? [] : rec.insuranceMembers || [],
				contracts: contractData?.contracts,
				contractEntries: contractData?.entries,
				months,
				skipPeople: skip,
				skipPay: skip,
				skipExp: skip
			}), fileStamp(range, skip ? "att" : "full"), skip ? "导出考勤" : "导出总台账");
		}
		return new Response("not found", { status: 404 });
	};
	if (persistOn()) return withTenant(request, handle, need);
	return handle();
} } } });
var rootRouteChildren = {
	IndexRoute: Route$1.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route
	}),
	AttendanceRoute: Route$2.update({
		id: "/attendance",
		path: "/attendance",
		getParentRoute: () => Route
	}),
	AuditRoute: Route$3.update({
		id: "/audit",
		path: "/audit",
		getParentRoute: () => Route
	}),
	ContractsRoute: Route$4.update({
		id: "/contracts",
		path: "/contracts",
		getParentRoute: () => Route
	}),
	ExpensesRoute: Route$5.update({
		id: "/expenses",
		path: "/expenses",
		getParentRoute: () => Route
	}),
	ExportRoute: Route$6.update({
		id: "/export",
		path: "/export",
		getParentRoute: () => Route
	}),
	FilesRoute: Route$7.update({
		id: "/files",
		path: "/files",
		getParentRoute: () => Route
	}),
	IcRoute: Route$8.update({
		id: "/ic",
		path: "/ic",
		getParentRoute: () => Route
	}),
	ImportRoute: Route$9.update({
		id: "/import",
		path: "/import",
		getParentRoute: () => Route
	}),
	InsuranceRoute: Route$10.update({
		id: "/insurance",
		path: "/insurance",
		getParentRoute: () => Route
	}),
	KqRoute: Route$11.update({
		id: "/kq",
		path: "/kq",
		getParentRoute: () => Route
	}),
	PaymentsRoute: Route$12.update({
		id: "/payments",
		path: "/payments",
		getParentRoute: () => Route
	}),
	PeopleRoute: Route$13.update({
		id: "/people",
		path: "/people",
		getParentRoute: () => Route
	}),
	PhotosRoute: Route$14.update({
		id: "/photos",
		path: "/photos",
		getParentRoute: () => Route
	}),
	QueryRoute: Route$15.update({
		id: "/query",
		path: "/query",
		getParentRoute: () => Route
	}),
	SettingsRoute: Route$16.update({
		id: "/settings",
		path: "/settings",
		getParentRoute: () => Route
	}),
	ApiAuditRoute: Route$17.update({
		id: "/api/audit",
		path: "/api/audit",
		getParentRoute: () => Route
	}),
	ApiAuthRoute: Route$18.update({
		id: "/api/auth",
		path: "/api/auth",
		getParentRoute: () => Route
	}),
	ApiBackupRoute: Route$19.update({
		id: "/api/backup",
		path: "/api/backup",
		getParentRoute: () => Route
	}),
	ApiDocRoute: Route$20.update({
		id: "/api/doc",
		path: "/api/doc",
		getParentRoute: () => Route
	}),
	ApiHealthRoute: Route$21.update({
		id: "/api/health",
		path: "/api/health",
		getParentRoute: () => Route
	}),
	ApiImagesRoute: Route$22.update({
		id: "/api/images",
		path: "/api/images",
		getParentRoute: () => Route
	}),
	ApiLedgerRoute: Route$23.update({
		id: "/api/ledger",
		path: "/api/ledger",
		getParentRoute: () => Route
	}),
	ApiPhotoRoute: Route$24.update({
		id: "/api/photo",
		path: "/api/photo",
		getParentRoute: () => Route
	}),
	ApiPhotoAdoptRoute: Route$25.update({
		id: "/api/photo-adopt",
		path: "/api/photo-adopt",
		getParentRoute: () => Route
	}),
	ApiPhotoFileRoute: Route$26.update({
		id: "/api/photo-file",
		path: "/api/photo-file",
		getParentRoute: () => Route
	}),
	ApiPhotoFlagsRoute: Route$27.update({
		id: "/api/photo-flags",
		path: "/api/photo-flags",
		getParentRoute: () => Route
	}),
	ApiPhotoScanRoute: Route$28.update({
		id: "/api/photo-scan",
		path: "/api/photo-scan",
		getParentRoute: () => Route
	}),
	ApiSelfServiceRoute: Route$29.update({
		id: "/api/self-service",
		path: "/api/self-service",
		getParentRoute: () => Route
	}),
	ApiUpdateRoute: Route$30.update({
		id: "/api/update",
		path: "/api/update",
		getParentRoute: () => Route
	}),
	ApiUpdateLogRoute: Route$31.update({
		id: "/api/update-log",
		path: "/api/update-log",
		getParentRoute: () => Route
	}),
	ApiVersionRoute: Route$32.update({
		id: "/api/version",
		path: "/api/version",
		getParentRoute: () => Route
	}),
	ApiYearRoute: Route$33.update({
		id: "/api/year",
		path: "/api/year",
		getParentRoute: () => Route
	}),
	ApiFileKindRoute: Route$34.update({
		id: "/api/file/$kind",
		path: "/api/file/$kind",
		getParentRoute: () => Route
	})
};
const routeTree = Route._addFileChildren(rootRouteChildren)._addFileTypes();
function getRouter() {
	return createRouter({
		routeTree,
		scrollRestoration: true
	});
}
export { getRouter };
