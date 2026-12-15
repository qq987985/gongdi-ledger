import * as React from "react";
import { toast } from "sonner";
import { Copy, ExternalLink, Smartphone } from "lucide-react";
import { bookFetch } from "~/lib/book-request";
import { ledgerIdentitySnapshot, subscribeLedgerContext, hasPendingLedgerSave } from "~/lib/nas-sync";
import { Button } from "~/components/ui/button";

const titles = { kq: "考勤查询", ic: "证件查询" };
type Kind = keyof typeof titles;
type State = Record<Kind, { current: boolean; otherBook: boolean; book: string; changed: boolean } | null> & {
  book: string; revision: string; stamp?: string; eligible?: number; total?: number;
};

export function SelfServiceCard() {
  const identity = React.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
  return identity ? <Settings key={identity} identity={identity} /> : null;
}

function Settings({ identity }: { identity: string }) {
  const [status, setStatus] = React.useState<State>();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [reload, setReload] = React.useState(0);
  React.useEffect(() => {
    const controller = new AbortController();
    setError("");
    bookFetch("/api/self-service", { cache: "no-store", signal: controller.signal }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "无法读取查询设置");
      if (!controller.signal.aborted) setStatus(data);
    }).catch(err => { if (!controller.signal.aborted) setError(err.message || "读取失败"); });
    return () => controller.abort();
  }, [reload]);

  async function change(kind: Kind, enabled: boolean) {
    if (!status || busy || ledgerIdentitySnapshot() !== identity) return;
    if (enabled && hasPendingLedgerSave()) return toast.error("请等台账保存完成后再刷新名单。");
    const current = status[kind];
    const confirmText = enabled
      ? "确认已核对「" + status.book + "」的 " + status.eligible + " 人及历史" + (kind === "ic" ? "照片" : "考勤") +
        "归属？\n\n开启后，知道姓名和身份证后四位的人就能查看" +
        (kind === "ic" ? "完整的 IC 卡和身份证正反面照片。请确认允许向本人提供这些照片。" : "各月出勤天数与加班小时。")
      : "关闭「" + current?.book + "」的" + titles[kind] + "？原链接将停止提供查询。";
    if (!window.confirm(confirmText)) return;
    setBusy(true);
    try {
      const response = await bookFetch("/api/self-service", {
        method: "PUT", headers: { "Content-Type": "application/json", "X-Self-Service": "1" },
        body: JSON.stringify({ kind, enabled, stamp: status.stamp, revision: status.revision }),
      });
      const data = await response.json();
      if (ledgerIdentitySnapshot() !== identity) return;
      if (!response.ok) throw new Error(data.error || "无法确认设置，请刷新核对");
      setStatus(data);
      toast.success(titles[kind] + (enabled ? current ? "名单已更新" : "已开启" : "已关闭"));
    } catch (e) {
      if (ledgerIdentitySnapshot() === identity) {
        toast.error(e instanceof Error ? e.message : "设置失败");
        setStatus(undefined);
        setReload(v => v + 1);
      }
    } finally { setBusy(false); }
  }

  return (
    <section aria-label="手机自助查询" className="min-w-0 rounded-xl border border-line bg-surface p-5">
      <h2 className="flex items-center gap-2 font-semibold"><Smartphone size={18} />手机自助查询</h2>
      <p className="mt-2 text-sm text-muted">每个入口只关联一本台账。知道姓名和身份证后四位即可查询，请按需开放。</p>
      {error ? <p role="alert" className="mt-3 text-sm text-warn">{error} <button className="underline" onClick={() => setReload(v => v + 1)}>重试</button></p>
        : !status ? <p className="mt-3 text-sm">正在读取…</p> : <>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="break-all">{status.book} · {status.stamp ? "可授权 " + status.eligible + " / " + status.total + " 人" : "无法读取名单"}</span>
            <button type="button" className="text-accent underline" disabled={busy} onClick={() => { setStatus(undefined); setReload(v => v + 1); }}>刷新名单</button>
          </div>
          {(["kq", "ic"] as const).map(kind => {
            const info = status[kind];
            const url = new URL("/" + kind, window.location.origin).href;
            return <div key={kind} className="mt-4 space-y-2 border-t border-line pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{titles[kind]}</h3>
                <span className={info ? "break-all text-xs text-accent" : "text-xs text-muted"}>
                  {info ? "已开启 · " + info.book : "未开启"}
                </span>
              </div>
              <p className="text-xs text-muted">{kind === "ic" ? "仅显示 IC 卡与身份证正反面，限本册专属照片目录。" : "仅显示各月出勤天数、加班小时和合计。"}</p>
              {info && <a href={url} className="inline-flex max-w-full items-center gap-1 break-all text-sm text-accent underline" target="_blank" rel="noopener noreferrer">
                {url}<ExternalLink size={14} className="shrink-0" /></a>}
              {info?.changed && <p className="text-xs text-warn">人员身份有变化，请核对历史归属后更新授权。</p>}
              <div className="flex flex-wrap gap-2">
                {info && <Button size="sm" variant="outline" type="button" onClick={async () => {
                  try { await navigator.clipboard.writeText(url); toast.success("已复制" + titles[kind] + "网址"); }
                  catch { toast.message("请长按上方网址复制"); }
                }}><Copy size={14} />复制网址</Button>}
                {(!info || info.current && info.changed) && <Button size="sm" type="button" disabled={busy || !status.eligible} onClick={() => void change(kind, true)}>
                  {info ? "更新授权" : "开启" + titles[kind]}</Button>}
                {info?.otherBook && <span className="self-center text-xs text-muted">请切换到该台账管理入口</span>}
                {info && !info.otherBook && <Button size="sm" variant="outline" type="button" disabled={busy} onClick={() => void change(kind, false)}>关闭{titles[kind]}</Button>}
              </div>
            </div>;
          })}
          <p className="mt-4 text-xs text-muted">重名、缺少完整身份证号的人员无法查询。新增人员、更名或换证后，请刷新名单并更新授权。</p>
        </>}
    </section>
  );
}
