import * as React from "react";
import { toast } from "sonner";
import { ledgerContextSnapshot, subscribeLedgerContext } from "~/lib/nas-sync";

/** 慢文件、切册和重新选择都可能使已发起的读取作废。 */
export function useImportPreview<T>() {
  const context = React.useSyncExternalStore(subscribeLedgerContext, ledgerContextSnapshot, () => null);
  const [entry, setEntry] = React.useState<{ value: T; context: string; request: number } | null>(null);
  const selection = React.useRef(0);
  React.useEffect(() => () => { selection.current++; }, []);
  function cancel() {
    selection.current++;
    setEntry(null);
  }
  async function read(file: File, parse: (bytes: ArrayBuffer) => T) {
    cancel();
    const request = selection.current;
    const origin = ledgerContextSnapshot();
    if (origin === null) { toast.error("台账正在加载，请稍后再导入"); return; }
    const current = () => selection.current === request && origin === ledgerContextSnapshot();
    try {
      const bytes = await file.arrayBuffer();
      if (current()) setEntry({ value: parse(bytes), context: origin, request });
    } catch (error) {
      if (current()) toast.error(error instanceof Error ? error.message : "无法读取文件，请检查 Excel 格式。");
    }
  }
  function isCurrent() {
    return !!entry && entry.request === selection.current && entry.context === ledgerContextSnapshot();
  }
  function update(value: T) {
    if (entry && isCurrent()) setEntry({ ...entry, value });
  }
  return { preview: entry?.context === context ? entry.value : null, key: entry?.request, read, update, isCurrent, cancel };
}
