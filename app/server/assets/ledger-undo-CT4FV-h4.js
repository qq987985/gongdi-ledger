import { u as permLabel } from "./perms-m4JGqyez.js";
import { g as logOp, v as toast } from "./audit-diff-99U35XcF.js";
import { n as useApp } from "./store-DJQ7pc4Y.js";
import { _ as subscribeLedgerContext, l as ledgerIdentitySnapshot, o as flushPendingLedger } from "./nas-sync-CjGuU_b9.js";
import { s as blockedWrite } from "./can-BPTQFaAR.js";
var last = null;
var listeners = /* @__PURE__ */ new Set();
function emit() {
	listeners.forEach((listener) => listener());
}
function subscribeLedgerUndo(listener) {
	listeners.add(listener);
	const cleanup = subscribeLedgerContext(listener);
	return () => {
		listeners.delete(listener);
		cleanup();
	};
}
function ledgerUndoLabel() {
	return last && last.scope === ledgerIdentitySnapshot() ? last.label : "";
}
function fields(state) {
	return {
		expenses: state.expenses,
		payments: state.payments,
		attendance: state.attendance,
		years: state.years,
		year: state.year
	};
}
function withLedgerUndo(label, keys, apply, permission, module) {
	const scope = ledgerIdentitySnapshot();
	const before = fields(useApp.getState());
	const result = apply();
	const after = fields(useApp.getState());
	const changed = keys.filter((key) => after[key] !== before[key]);
	if (changed.length && scope !== null && scope === ledgerIdentitySnapshot()) {
		last = {
			label,
			scope,
			keys: changed,
			before,
			after,
			permission,
			module
		};
		emit();
	}
	return result;
}
async function undoLastLedgerOperation() {
	const entry = last;
	if (!entry || entry.scope !== ledgerIdentitySnapshot()) return;
	if (blockedWrite(entry.permission, permLabel(entry.permission))) return;
	const state = useApp.getState();
	if (entry.keys.some((key) => {
		if (key === "year") return false;
		if (key === "years") return state.years.join(",") !== entry.after.years.join(",");
		return state[key] !== entry.after[key];
	})) {
		last = null;
		emit();
		toast.error("相关记录已有后续改动，不能直接撤销。");
		return;
	}
	const restore = entry.keys.filter((key) => key !== "year" || state.year === entry.after.year);
	last = null;
	emit();
	useApp.setState(Object.fromEntries(restore.map((key) => [key, entry.before[key]])));
	logOp(`撤销${entry.label}`, "已恢复本次操作前的记录", entry.module);
	const result = await flushPendingLedger();
	if (result.status === "failed") toast.error(`已在本页撤销，服务器尚未保存。${result.reason}`);
	else if (ledgerIdentitySnapshot() === entry.scope) toast.success(`已撤销${entry.label}`);
}
export { withLedgerUndo as i, subscribeLedgerUndo as n, undoLastLedgerOperation as r, ledgerUndoLabel as t };
