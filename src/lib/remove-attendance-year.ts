import { toast } from "sonner";
import { confirmRemoveYear, monthStatus } from "./dates";
import { withLedgerUndo } from "./ledger-undo";
import { nasEnabled } from "./nas-flag";
import { flushPendingLedger, ledgerContextSnapshot, pushNasBackup } from "./nas-sync";
import { permLabel } from "./perms";
import { blockedWrite } from "./readonly";
import { useApp } from "./store";

let running = false;

export async function removeAttendanceYear(year: number): Promise<void> {
  const permission = "settings.year";
  if (running || blockedWrite(permission, permLabel(permission))) return;
  const scope = ledgerContextSnapshot();
  if (scope === null) { toast.error("台账正在加载，请稍后再删除年度。"); return; }
  const initial = useApp.getState();
  if (!initial.years.includes(year) || initial.years.length <= 1) return;
  const filled = Array.from({ length: 12 }, (_, i) => monthStatus(initial.attendance, year, i + 1).filled > 0).filter(Boolean).length;
  if (!confirmRemoveYear(year, filled)) return;

  running = true;
  try {
    const flushed = await flushPendingLedger();
    if (flushed.status === "failed") throw new Error(flushed.reason);
    if (ledgerContextSnapshot() !== scope) throw new Error("台账已切换，请重新核对年度。");
    if (nasEnabled()) await pushNasBackup();
    const current = useApp.getState();
    if (ledgerContextSnapshot() !== scope || current.attendance !== initial.attendance || current.years !== initial.years)
      throw new Error("台账或考勤已变化，请重新核对年度。");
    if (blockedWrite(permission, permLabel(permission))) return;
    withLedgerUndo("删除年度考勤", ["years", "attendance", "year"], () => current.removeYear(year), permission, "设置");
    const result = await flushPendingLedger();
    if (result.status === "failed") toast.error(`本页已删除 ${year} 年考勤，服务器尚未保存。${result.reason}`);
    else toast.success(`已删除 ${year} 年考勤，可在页面上方撤销。`);
  } catch (error) {
    toast.error(`未删除年度。${error instanceof Error ? error.message : "备份失败，请稍后重试。"}`);
  } finally { running = false; }
}
