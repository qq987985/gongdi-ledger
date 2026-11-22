import { useSyncExternalStore } from "react";
import { Button } from "~/components/ui/button";
import { ledgerUndoLabel, subscribeLedgerUndo, undoLastLedgerOperation } from "~/lib/ledger-undo";

export function LedgerUndoBar() {
  const label = useSyncExternalStore(subscribeLedgerUndo, ledgerUndoLabel, () => "");
  if (!label) return null;
  return (
    <div className="no-print flex flex-wrap items-center justify-end gap-2 border-b border-line px-3 py-2 md:px-8">
      <Button type="button" variant="outline" size="sm" onClick={() => void undoLastLedgerOperation()}>撤销{label}</Button>
    </div>
  );
}
