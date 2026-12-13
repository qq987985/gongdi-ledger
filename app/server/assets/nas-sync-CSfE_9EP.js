import { d as setLivePerms, l as livePerms, o as canManageLedger } from "./perms-W-YPSXy6.js";
import { A as setBookChanging, M as setNasEnabled, S as bookFetch, T as captureBookRequest, b as bindBookRequest, j as nasEnabled, k as rememberCachedBookOwner, v as toast, w as cachedBookOwner, x as bookChanging, y as BOOK_CHANGED_MSG } from "./audit-diff-Be8toFei.js";
import { n as authStatus, t as authOp } from "./auth-BCwuUm33.js";
import { a as syncMuted, i as runMuted, n as useApp, r as LEDGER_SCHEMA_VERSION, t as emptyState } from "./store-ChHHNVSJ.js";
var gzipOn = true;
function setLedgerGzip(v) {
	gzipOn = v !== false;
}
function ledgerGzipOn() {
	return gzipOn;
}
var keep = 30;
function setBackupKeep(v) {
	const n = Number(v);
	keep = Number.isFinite(n) && n >= 1 ? Math.min(Math.floor(n), 1e3) : 30;
}
function backupKeep() {
	return keep;
}
const LEAVE_CONFIRM_HINT = "确定＝丢弃并离开，取消＝继续编辑";
var drafts = /* @__PURE__ */ new Map();
var listeners$1 = /* @__PURE__ */ new Set();
function subscribeUnsaved(listener) {
	listeners$1.add(listener);
	return () => {
		listeners$1.delete(listener);
	};
}
function armUnsaved(token, msg) {
	const wasEmpty = !drafts.size;
	drafts.set(token, msg);
	if (wasEmpty) listeners$1.forEach((listener) => listener());
}
function clearUnsaved(token) {
	if (!drafts.size) return;
	if (token) drafts.delete(token);
	else drafts.clear();
	if (!drafts.size) listeners$1.forEach((listener) => listener());
}
function hasUnsavedChanges(token) {
	return token ? drafts.has(token) : drafts.size > 0;
}
function unsavedMessage() {
	return Array.from(new Set(drafts.values())).join("\n");
}
function leaveQuestion(extra = "") {
	return [unsavedMessage() || "有未保存的改动", extra].filter(Boolean).join("；") + `\n\n${LEAVE_CONFIRM_HINT}`;
}
function confirmLeaveUnsaved(extra = "") {
	if (!hasUnsavedChanges()) return true;
	const ask = globalThis.confirm;
	if (typeof ask !== "function") return true;
	return ask(leaveQuestion(extra));
}
var state = "idle";
var message = "";
var listeners = /* @__PURE__ */ new Set();
function emit() {
	for (const fn of listeners) fn();
}
function setSyncFailed(msg) {
	const next = msg.trim();
	if (state === "failed" && message === next) return;
	state = "failed";
	message = next;
	emit();
}
function setSyncIdle() {
	if (state === "idle" && !message) return;
	state = "idle";
	message = "";
	emit();
}
function subscribeSyncStatus(fn) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}
function syncStateSnapshot() {
	return state;
}
function syncMessageSnapshot() {
	return message;
}
var failedNotified = false;
var pushQueue = Promise.resolve();
var ledgerRevision = "";
var pullDepth = 0;
var dirty = false;
var localEdit = 0;
var savedEdit = 0;
var syncReady = false;
var syncEpoch = 0;
var subscribed = false;
var saveTimer;
var transitionDepth = 0;
var transitionGeneration = 0;
var contextListeners = /* @__PURE__ */ new Set();
function contextChanged() {
	contextListeners.forEach((fn) => fn());
}
function subscribeLedgerContext(fn) {
	contextListeners.add(fn);
	return () => {
		contextListeners.delete(fn);
	};
}
function hasPendingLedgerSave() {
	return dirty && syncReady && nasEnabled();
}
function ledgerContextSnapshot() {
	if (transitionDepth > 0 || nasEnabled() && (!syncReady || pullDepth > 0 || bookBlocked)) return null;
	return `${syncEpoch}:${transitionGeneration}:${pullGen}`;
}
function ledgerIdentitySnapshot() {
	return ledgerContextSnapshot() === null ? null : `${syncEpoch}:${transitionGeneration}`;
}
function ledgerDraftIdentitySnapshot() {
	return syncEpoch;
}
async function duringBookTransition(action) {
	if (bookChanging()) return {
		status: "failed",
		reason: "正在切换台账或退出登录，请稍后再试。"
	};
	transitionDepth++;
	setBookChanging(true);
	transitionGeneration++;
	contextChanged();
	try {
		return await action();
	} finally {
		transitionDepth--;
		setBookChanging(transitionDepth > 0);
		contextChanged();
	}
}
function pauseNasSync() {
	syncReady = false;
	syncEpoch += 1;
	window.clearTimeout(saveTimer);
	saveTimer = void 0;
	invalidateInFlightPulls();
	contextChanged();
}
function resumeNasSync() {
	syncReady = true;
	contextChanged();
}
var bookBlocked = false;
var bookChangedElsewhere = false;
var pullGen = 0;
var appliedPullGen = -1;
function currentPullApplied() {
	return appliedPullGen === pullGen;
}
var pullQueue = Promise.resolve();
var inflightPull = null;
var awaitingSeedPush = 0;
function invalidateInFlightPulls(reason = "") {
	pullGen += 1;
	contextChanged();
	const ac = inflightPull;
	inflightPull = null;
	if (ac) try {
		ac.abort();
	} catch {}
	if (reason) console.warn(`已作废在途台账拉取：${reason}`);
}
function timeoutFetch(url, ms, init, signal) {
	const c = new AbortController();
	const onAbort = () => c.abort();
	if (signal) if (signal.aborted) c.abort();
	else signal.addEventListener("abort", onAbort);
	const t = window.setTimeout(() => c.abort(), ms);
	return (url === "/api/ledger" ? bookFetch : fetch)(url, {
		...init,
		credentials: "include",
		signal: c.signal
	}).finally(() => {
		window.clearTimeout(t);
		if (signal) signal.removeEventListener("abort", onAbort);
	});
}
async function detectNas() {
	try {
		const r = await timeoutFetch("/api/health", 2500);
		if (!r.ok) return nasEnabled();
		const j = await r.json();
		if (typeof j?.persist !== "boolean") return nasEnabled();
		setNasEnabled(j.persist);
		setLedgerGzip(j.ledgerGzip);
		setBackupKeep(j.backupKeep);
	} catch {}
	return nasEnabled();
}
function sliceState(s) {
	return {
		schemaVersion: s.schemaVersion || 3,
		year: s.year,
		years: s.years,
		teams: s.teams,
		people: s.people,
		attendance: s.attendance,
		attendanceDocs: s.attendanceDocs || [],
		payments: s.payments,
		contracts: s.contracts || [],
		contractEntries: s.contractEntries || [],
		expenses: s.expenses || [],
		insurancePolicies: s.insurancePolicies || [],
		insuranceMembers: s.insuranceMembers || []
	};
}
function confirmDiscardLocal(what) {
	if (!dirty) return true;
	return window.confirm(`本机有还没保存到服务器的改动。\n\n${what}会覆盖这些改动，确定继续吗？`);
}
async function reportPullFailure(r) {
	if (r.status === 401) console.warn("pullNasLedger: 未登录");
	else if (r.status === 404) {
		const j = await r.json().catch(() => null);
		toast.error(j?.bookDenied ? "这本台账不存在或你已不是它的成员（可能已被删除/移除）。请在左上角重新选择台账；当前改动只保留在本机。" : "读取台账失败（404），请检查服务地址后重试");
	} else if (r.status === 403) toast.error("当前账号没有读取台账的权限，请联系管理员");
	else if (r.status === 503) toast.error("服务器上的台账文件读取失败，请联系管理员（不要清空 data）");
	else toast.error(`读取台账失败（${r.status}），请检查网络`);
}
function dropLocalLedger(reason) {
	syncEpoch += 1;
	invalidateInFlightPulls(reason);
	window.clearTimeout(saveTimer);
	saveTimer = void 0;
	const uiStyle = useApp.getState().uiStyle;
	const accessHash = useApp.getState().accessHash;
	applyRemote(() => useApp.getState().setAll({
		...emptyState(),
		accessHash,
		uiStyle
	}));
	dirty = false;
	contextChanged();
	failedNotified = false;
	ledgerRevision = "";
	setSyncIdle();
	console.warn(`已清空本机台账缓存：${reason}`);
}
function checkCacheOwner(userId, bookId) {
	const next = `${userId}::${bookId}`;
	let prev = "";
	try {
		prev = cachedBookOwner();
	} catch {}
	if (!prev) return "absent";
	return prev === next ? "same" : "changed";
}
function setCacheOwner(userId, bookId) {
	bindBookRequest(userId, bookId);
	try {
		rememberCachedBookOwner(`${userId}::${bookId}`);
	} catch {}
}
async function pullNasLedger(opts = {}) {
	if (!nasEnabled()) return;
	if (opts.seed && !syncReady) return;
	const gen = ++pullGen;
	contextChanged();
	if (awaitingSeedPush > 0) return pullNasLedgerOnce(gen, opts);
	const run = () => pullNasLedgerOnce(gen, opts);
	const next = pullQueue.then(run, run);
	pullQueue = next.catch(() => {});
	return next;
}
async function pullNasLedgerOnce(gen, opts) {
	if (gen !== pullGen) return;
	const stale = () => gen !== pullGen;
	const editAtStart = localEdit;
	const ac = new AbortController();
	inflightPull = ac;
	pullDepth += 1;
	contextChanged();
	try {
		const r = await timeoutFetch("/api/ledger", 4e3, void 0, ac.signal);
		if (stale()) return;
		if (!r.ok) {
			if (r.status === 412) {
				reportBookChange();
				return;
			}
			await reportPullFailure(r);
			if (stale()) return;
			if (r.status === 401 || r.status === 403 || r.status === 404) {
				bookBlocked = true;
				dropLocalLedger(`读取台账被拒（${r.status}）`);
			}
			return;
		}
		const revision = r.headers.get("x-ledger-revision") || "";
		const j = await r.json();
		if (stale()) return;
		if (j?.empty !== true && !Array.isArray(j?.people)) throw new Error("未收到有效台账");
		bookBlocked = false;
		bookChangedElsewhere = false;
		if (opts.discardLocal && localEdit !== editAtStart) {
			syncFailed("读取期间又有新的本机改动，请核对后重试同步。");
			return;
		}
		const draftYear = !transitionDepth && !opts.seed && hasUnsavedChanges() ? useApp.getState().year : void 0;
		if (j.empty === true) {
			if (opts.seed) {
				if (stale()) return;
				ledgerRevision = revision;
				awaitingSeedPush += 1;
				try {
					await enqueuePush(true);
				} finally {
					awaitingSeedPush -= 1;
				}
				return;
			}
			if (!opts.discardLocal && !confirmDiscardLocal("加载这本空台账")) return;
			if (stale()) return;
			ledgerRevision = revision;
			const empty = emptyState();
			applyRemote(() => useApp.getState().setAll({
				...empty,
				year: draftYear ?? empty.year,
				uiStyle: useApp.getState().uiStyle
			}));
			appliedPullGen = gen;
			syncOk();
			return;
		}
		if (!opts.discardLocal && !confirmDiscardLocal("重新加载服务器上的台账")) return;
		if (stale()) return;
		ledgerRevision = revision;
		applyRemote(() => useApp.getState().setAll({
			schemaVersion: j.schemaVersion || 3,
			year: draftYear ?? (j.year || 2026),
			years: j.years || [j.year || 2026],
			teams: j.teams || [],
			people: j.people,
			attendance: j.attendance || [],
			attendanceDocs: j.attendanceDocs || [],
			payments: j.payments || [],
			contracts: j.contracts || [],
			contractEntries: j.contractEntries || [],
			expenses: j.expenses || [],
			insurancePolicies: j.insurancePolicies || [],
			insuranceMembers: j.insuranceMembers || [],
			accessHash: j.accessHash || useApp.getState().accessHash,
			uiStyle: useApp.getState().uiStyle
		}));
		appliedPullGen = gen;
		syncOk();
	} catch (err) {
		if (stale() || ac.signal.aborted) return;
		toast.error("读取台账失败，请检查网络");
		console.warn("pullNasLedger failed", err);
	} finally {
		if (inflightPull === ac) inflightPull = null;
		pullDepth -= 1;
		contextChanged();
	}
}
function applyRemote(fn) {
	runMuted(fn);
}
function syncFailed(msg) {
	setSyncFailed(msg);
	if (!failedNotified) {
		failedNotified = true;
		toast.error(msg);
	}
}
function reportBookChange() {
	bookBlocked = true;
	bookChangedElsewhere = true;
	syncFailed(BOOK_CHANGED_MSG);
	contextChanged();
}
function syncOk(edit = localEdit) {
	savedEdit = edit;
	if (edit !== localEdit) return;
	failedNotified = false;
	dirty = false;
	contextChanged();
	setSyncIdle();
}
var PUT_HEADERS = (revision) => ({
	"content-type": "application/json",
	"if-match": revision
});
async function gzipJson(text) {
	if (typeof CompressionStream !== "function") return null;
	try {
		const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
		return await new Response(stream).arrayBuffer();
	} catch (err) {
		console.warn("台账压缩失败，改用未压缩上传", err);
		return null;
	}
}
async function putLedger(revision, epoch) {
	const request = captureBookRequest();
	const edit = localEdit;
	const body = sliceState(useApp.getState());
	const json = JSON.stringify(body);
	const gz = ledgerGzipOn() ? await gzipJson(json) : null;
	if (!syncReady || epoch !== syncEpoch) throw new Error("台账身份已改变，本次保存已取消");
	const headers = { ...PUT_HEADERS(revision) };
	if (gz) headers["content-encoding"] = "gzip";
	return {
		response: await request("/api/ledger", {
			method: "PUT",
			credentials: "include",
			headers,
			body: gz ?? json
		}),
		edit
	};
}
async function refreshRevision() {
	try {
		const r = await timeoutFetch("/api/ledger", 4e3);
		if (r.status === 412) {
			reportBookChange();
			return null;
		}
		if (!r.ok) return null;
		return r.headers.get("x-ledger-revision") || "";
	} catch {
		return null;
	}
}
async function pushNasLedgerNow(force = false, epoch = syncEpoch) {
	if (!nasEnabled()) return;
	if (!syncReady || epoch !== syncEpoch) return;
	if (!force && pullDepth > 0) return;
	if (!canManageLedger(livePerms())) {
		if (dirty) syncFailed("当前账号没有保存整本台账的权限，改动只保留在本机，请联系管理员");
		return;
	}
	if (bookBlocked) {
		if (dirty) syncFailed(bookChangedElsewhere ? BOOK_CHANGED_MSG : "这本台账对你已不可用（可能已被移除或删除），改动只保留在本机；请重新登录或在左上角选择台账");
		return;
	}
	try {
		let { response: r, edit } = await putLedger(ledgerRevision, epoch);
		if (!syncReady || epoch !== syncEpoch) return;
		if (!r.ok && r.status === 409) {
			const fresh = await refreshRevision();
			if (!syncReady || epoch !== syncEpoch) return;
			if (fresh === null) {
				if (!bookBlocked) syncFailed("同步冲突，且无法读取服务器版本，请检查网络后重试");
				return;
			}
			if (!window.confirm("服务器上的台账已被其他设备修改。\n\n【确定】用本机数据覆盖服务器（服务器上别处改的那份会被丢掉）\n【取消 / Esc】放弃本机这批改动（改不回本机了），改用服务器上的版本")) {
				const previous = appliedPullGen;
				const discardEdit = localEdit;
				await pullNasLedger({ discardLocal: true });
				if (epoch !== syncEpoch) return;
				if (appliedPullGen !== previous && appliedPullGen === pullGen) toast.success("已加载服务器上的版本");
				else if (!bookBlocked && localEdit === discardEdit) syncFailed("尚未加载服务器版本，本机改动还在，请检查网络后重试");
				return;
			}
			({response: r, edit} = await putLedger(fresh, epoch));
			if (!syncReady || epoch !== syncEpoch) return;
			if (r.ok) {
				ledgerRevision = r.headers.get("x-ledger-revision") || ledgerRevision;
				syncOk(edit);
				if (!dirty) toast.success("已用本机数据覆盖服务器");
				return;
			}
			if (r.status === 412) {
				reportBookChange();
				return;
			}
			syncFailed(r.status === 409 ? "覆盖失败：服务器又被改动了，请再试一次" : `覆盖失败（${r.status}）`);
			return;
		}
		if (r.ok) {
			ledgerRevision = r.headers.get("x-ledger-revision") || ledgerRevision;
			syncOk(edit);
			return;
		}
		if (r.status === 412) {
			reportBookChange();
			return;
		}
		if (r.status === 503) {
			syncFailed("服务器上的台账文件读取失败，保存已拒绝，请联系管理员（不要清空 data）");
			return;
		}
		if (r.status === 401) {
			syncFailed("登录已失效，请重新登录（改动还留在本机，先别关页面）");
			return;
		}
		if (r.status === 403) {
			syncFailed("当前账号没有保存整本台账的权限，改动只保留在本机");
			return;
		}
		if (r.status === 400) {
			syncFailed((await r.json().catch(() => null))?.error || "服务器拒绝了这次保存（数据格式不对）");
			return;
		}
		syncFailed(`保存到服务器失败（${r.status}），请检查网络后重试`);
	} catch {
		if (!syncReady || epoch !== syncEpoch) return;
		syncFailed("保存到服务器失败，请检查网络后重试");
	}
}
function enqueuePush(force = false) {
	const epoch = syncEpoch;
	const run = () => pushNasLedgerNow(force, epoch);
	pushQueue = pushQueue.then(run, run);
	return pushQueue;
}
function pushNasLedger() {
	return enqueuePush();
}
async function flushPendingLedger() {
	if (!nasEnabled()) return {
		status: "skipped",
		reason: "本机没连服务器：台账只在浏览器里"
	};
	const epoch = syncEpoch;
	while (dirty && epoch === syncEpoch) {
		const confirmed = savedEdit;
		await pushNasLedger();
		if (savedEdit === confirmed) break;
	}
	if (epoch !== syncEpoch) return {
		status: "failed",
		reason: "台账身份已切换，请重新确认保存范围"
	};
	if (dirty) return {
		status: "failed",
		reason: syncStateSnapshot() === "failed" ? syncMessageSnapshot() || "改动还没保存到服务器" : "正在读取台账，本机改动还没推上去"
	};
	return { status: "ok" };
}
function askConfirm(message$1) {
	const ask = globalThis.confirm;
	if (typeof ask !== "function") return true;
	return Boolean(ask(message$1));
}
async function flushBeforeTransition(what, ask) {
	const flushed = await flushPendingLedger();
	if (flushed.status !== "failed") return "ok";
	return ask(`本机还有改动没能保存到服务器：\n\n${flushed.reason}\n\n现在${what}的话，这批改动会丢（只留在本机的那份会被清掉）。\n【确定】放弃这批改动，继续　【取消】留在当前台账，先把改动保存成功再切`) ? "ok" : "cancelled";
}
async function logoutNasAccount() {
	if (bookChanging()) throw new Error("正在切换台账或退出登录，请稍后再试。");
	setBookChanging(true);
	try {
		if (await flushBeforeTransition("退出登录", askConfirm) === "cancelled") return false;
		await authOp("logout");
		pauseNasSync();
		return true;
	} finally {
		setBookChanging(false);
	}
}
function bookEntryFailed(reason) {
	bookBlocked = true;
	setLivePerms([]);
	if (typeof window !== "undefined") window.dispatchEvent?.(new Event("gongdi-book-unavailable"));
	return {
		status: "failed",
		reason
	};
}
async function enterBookAfterTransition(what, expectedId) {
	invalidateInFlightPulls(what);
	const s = await authStatus().catch(() => null);
	const bookId = String(s?.bookId || "");
	if (!s?.persist || !s.user?.id || !bookId || expectedId && expectedId !== bookId) {
		dropLocalLedger(what);
		return bookEntryFailed("服务器已处理台账操作，但未能确认当前台账，请重新连接。");
	}
	setLivePerms(s.perms || []);
	setCacheOwner(s.user.id, bookId);
	dropLocalLedger(what);
	bookBlocked = true;
	bookChangedElsewhere = false;
	await pullNasLedger();
	if (!currentPullApplied()) return bookEntryFailed("服务器已处理台账操作，但未能读取当前台账，请重新连接。");
	return {
		status: "ok",
		bookId
	};
}
async function switchBook(id, opts = {}) {
	return duringBookTransition(() => switchBookOnce(id, opts));
}
async function switchBookOnce(id, opts) {
	const what = opts.action || "切换台账";
	if (await flushBeforeTransition(what, opts.ask || askConfirm) === "cancelled") return { status: "cancelled" };
	try {
		await authOp("useBook", { id });
	} catch (err) {
		return {
			status: "failed",
			reason: err instanceof Error ? err.message : `${what}失败`
		};
	}
	return enterBookAfterTransition(`${what} ${id}`, id);
}
async function createBookAndEnter(name, opts = {}) {
	return duringBookTransition(() => createBookAndEnterOnce(name, opts));
}
async function createBookAndEnterOnce(name, opts) {
	const what = opts.action || "新建台账";
	if (await flushBeforeTransition(what, opts.ask || askConfirm) === "cancelled") return { status: "cancelled" };
	let createdId;
	try {
		createdId = (await authOp("createBook", { name })).bookId;
	} catch (err) {
		return {
			status: "failed",
			reason: err instanceof Error ? err.message : `${what}失败`
		};
	}
	return enterBookAfterTransition(what, createdId);
}
async function deleteBook(id, opts = {}) {
	return duringBookTransition(() => deleteBookOnce(id, opts));
}
async function deleteBookOnce(id, opts) {
	const what = opts.action || "删除台账";
	const ask = opts.ask || askConfirm;
	const before = await authStatus().catch(() => null);
	const currentBefore = String(before?.bookId || "");
	if (!currentBefore) return {
		status: "failed",
		reason: "未能确认当前台账，请重新连接后再删除。"
	};
	if (await flushBeforeTransition(currentBefore === id ? `${what}（当前这一本）` : what, ask) === "cancelled") return { status: "cancelled" };
	try {
		await authOp("deleteBook", { id });
	} catch (err) {
		return {
			status: "failed",
			reason: err instanceof Error ? err.message : `${what}失败`
		};
	}
	const after = await authStatus().catch(() => null);
	const currentAfter = String(after?.bookId || "");
	if (currentAfter && currentBefore && currentAfter === currentBefore) {
		invalidateInFlightPulls(what);
		return {
			status: "ok",
			bookId: currentAfter
		};
	}
	return enterBookAfterTransition(what, currentAfter);
}
async function pushNasBackup() {
	const request = captureBookRequest();
	const s = useApp.getState();
	const input = {
		year: s.year,
		years: s.years,
		teams: s.teams,
		people: s.people,
		attendance: s.attendance,
		payments: s.payments,
		expenses: s.expenses || [],
		contracts: s.contracts || [],
		contractEntries: s.contractEntries || [],
		insurancePolicies: s.insurancePolicies || [],
		insuranceMembers: s.insuranceMembers || []
	};
	const { backupCounts, backupSummaryText, buildBackupWorkbook } = await import("./backup-book-DJFh3lsr.js");
	const counts = backupCounts(input);
	if (!nasEnabled()) return {
		filename: "",
		path: "",
		counts,
		summary: ""
	};
	const wb = buildBackupWorkbook(input);
	const { writeCenteredXlsx } = await import("./xlsx-center--eMGA_n5.js");
	const r = await request("/api/backup", {
		method: "POST",
		credentials: "include",
		body: await writeCenteredXlsx(wb)
	});
	if (r.status === 412) throw new Error(BOOK_CHANGED_MSG);
	if (!r.ok) throw new Error("backup failed");
	const receipt = await r.json();
	return {
		filename: receipt.filename || "",
		path: receipt.path || "",
		counts,
		summary: backupSummaryText(counts)
	};
}
async function startNasSync() {
	if (subscribed) return nasEnabled();
	subscribed = true;
	const tick = () => {
		if (!dirty || !syncReady || !nasEnabled()) return;
		if (pullDepth > 0) {
			saveTimer = window.setTimeout(tick, 500);
			return;
		}
		pushNasLedger();
	};
	useApp.subscribe(() => {
		if (syncMuted()) return;
		if (!syncReady || !nasEnabled()) return;
		localEdit += 1;
		if (!dirty) {
			dirty = true;
			contextChanged();
		}
		window.clearTimeout(saveTimer);
		saveTimer = window.setTimeout(tick, 500);
	});
	return true;
}
export { hasUnsavedChanges as A, setSyncIdle as C, armUnsaved as D, syncStateSnapshot as E, backupKeep as M, clearUnsaved as O, switchBook as S, syncMessageSnapshot as T, pushNasLedger as _, detectNas as a, startNasSync as b, hasPendingLedgerSave as c, ledgerDraftIdentitySnapshot as d, ledgerIdentitySnapshot as f, pushNasBackup as g, pullNasLedger as h, deleteBook as i, subscribeUnsaved as j, confirmLeaveUnsaved as k, invalidateInFlightPulls as l, pauseNasSync as m, createBookAndEnter as n, dropLocalLedger as o, logoutNasAccount as p, currentPullApplied as r, flushPendingLedger as s, checkCacheOwner as t, ledgerContextSnapshot as u, resumeNasSync as v, subscribeSyncStatus as w, subscribeLedgerContext as x, setCacheOwner as y };
