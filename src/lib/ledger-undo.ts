import { toast } from "sonner";
import { logOp } from "./audit";
import { flushPendingLedger, ledgerIdentitySnapshot, subscribeLedgerContext } from "./nas-sync";
import { permLabel } from "./perms";
import { blockedWrite } from "./readonly";
import { useApp } from "./store";
import type { LedgerState } from "./types";

type UndoKey = "expenses" | "payments" | "attendance" | "years" | "year";
type UndoFields = Pick<LedgerState, UndoKey>;
type UndoEntry = { label: string; scope: string; keys: readonly UndoKey[]; before: UndoFields; after: UndoFields; permission: string; module: string };
let last: UndoEntry | null = null;
const listeners = new Set<() => void>();

function emit() { listeners.forEach((listener) => listener()); }

export function subscribeLedgerUndo(listener: () => void): () => void {
  listeners.add(listener);
  const cleanup = subscribeLedgerContext(listener);
  return () => { listeners.delete(listener); cleanup(); };
}

export function ledgerUndoLabel(): string {
  return last && last.scope === ledgerIdentitySnapshot() ? last.label : "";
}

function fields(state: LedgerState): UndoFields {
  return { expenses: state.expenses, payments: state.payments, attendance: state.attendance, years: state.years, year: state.year };
}

/** 本页记录上一步，保留撤销涉及的集合。原集合后来被另一次写入时拒绝覆盖。 */
export function withLedgerUndo<T>(label: string, keys: readonly UndoKey[], apply: () => T, permission: string, module: string): T {
  const scope = ledgerIdentitySnapshot();
  const before = fields(useApp.getState());
  const result = apply();
  const after = fields(useApp.getState());
  const changed = keys.filter((key) => after[key] !== before[key]);
  if (changed.length && scope !== null && scope === ledgerIdentitySnapshot()) {
    last = { label, scope, keys: changed, before, after, permission, module };
    emit();
  }
  return result;
}

export async function undoLastLedgerOperation(): Promise<void> {
  const entry = last;
  if (!entry || entry.scope !== ledgerIdentitySnapshot()) return;
  if (blockedWrite(entry.permission, permLabel(entry.permission))) return;
  const state = useApp.getState();
  // 切换工作年度只是界面选择。撤销时保留它，除非界面仍停留在删除后的年度。
  if (entry.keys.some((key) => {
    if (key === "year") return false;
    // 查看别的年份会重建等值数组。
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
  void logOp(`撤销${entry.label}`, "已恢复本次操作前的记录", entry.module);
  const result = await flushPendingLedger();
  if (result.status === "failed") toast.error(`已在本页撤销，服务器尚未保存。${result.reason}`);
  else if (ledgerIdentitySnapshot() === entry.scope) toast.success(`已撤销${entry.label}`);
}
