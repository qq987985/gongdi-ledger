import { F as require_react, V as __toESM } from "../server.js";
import { C as bookResourceHref } from "./audit-diff-Be8toFei.js";
import { f as ledgerIdentitySnapshot, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function useBookResourceHref(path) {
	return (0, import_react.useSyncExternalStore)(subscribeLedgerContext, ledgerIdentitySnapshot, () => null) === null ? void 0 : bookResourceHref(path);
}
export { useBookResourceHref as t };
