import { F as require_react, V as __toESM } from "../server.js";
import { C as bookResourceHref } from "./audit-diff-99U35XcF.js";
import { _ as subscribeLedgerContext, l as ledgerIdentitySnapshot } from "./nas-sync-CjGuU_b9.js";
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function useBookResourceHref(path) {
	return (0, import_react.useSyncExternalStore)(subscribeLedgerContext, ledgerIdentitySnapshot, () => null) === null ? void 0 : bookResourceHref(path);
}
export { useBookResourceHref as t };
