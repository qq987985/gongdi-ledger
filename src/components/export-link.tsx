import { useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";
import { downloadBlob } from "~/lib/download";
import { captureResourceRead } from "~/lib/book-request";
import { useBookResourceHref } from "./use-book-resource-href";
import { filePermissions } from "~/lib/export-permissions";
import { hasPerm, livePerms, permLabel, subscribePerms } from "~/lib/perms";

export function ExportLink({ kind, query = "", children, className }: {
  kind: string;
  query?: string;
  children: ReactNode;
  className: string;
}) {
  const perms = useSyncExternalStore(subscribePerms, livePerms, livePerms);
  const href = useBookResourceHref(`/api/file/${kind}${query}`);
  const missing = filePermissions(kind).filter((id) => !hasPerm(perms, id));
  if (missing.length) {
    return <span className="self-center text-xs text-muted">需开通{missing.map(permLabel).join("、")}</span>;
  }
  if (!href) return <span className="self-center text-xs text-muted">台账加载中</span>;
  return (
    <a className={className} href={href} onClick={async (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      try {
        const check = captureResourceRead();
        const response = await fetch(href, { credentials: "include" });
        if (!response.ok) {
          const details = await response.json().catch(() => null);
          toast.error(details?.error || `导出失败（${response.status}）`);
          return;
        }
        const disposition = response.headers.get("content-disposition") || "";
        const name = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1];
        if (!name) throw new Error("服务器未返回 Excel 文件，请重新打开台账后再试。");
        const blob = await response.blob();
        check();
        downloadBlob(blob, decodeURIComponent(name));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "导出失败，请检查网络后重试。");
      }
    }}>{children}</a>
  );
}
