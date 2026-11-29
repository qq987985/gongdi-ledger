import { useSyncExternalStore } from "react";
import { bookResourceHref } from "~/lib/book-request";
import { ledgerIdentitySnapshot, subscribeLedgerContext } from "~/lib/nas-sync";

export function useBookResourceHref(path: string): string | undefined {
  const scope = useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
  return scope === null ? undefined : bookResourceHref(path);
}
