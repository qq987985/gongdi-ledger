import { F as require_react, V as __toESM } from "../server.js";
import { A as hasUnsavedChanges, D as armUnsaved, O as clearUnsaved } from "./nas-sync-CSfE_9EP.js";
var import_react = /* @__PURE__ */ __toESM(require_react());
function useGuardedClose(onClose) {
	const token = import_react.useMemo(() => ({}), []);
	import_react.useEffect(() => () => clearUnsaved(token), [token]);
	const requestClose = import_react.useCallback(() => {
		if (typeof document !== "undefined" && document.querySelector("[data-modal]")) return;
		if (hasUnsavedChanges(token) && typeof window !== "undefined" && !window.confirm("有未保存的更改，确定关闭吗？已填内容会丢失。")) return;
		onClose();
	}, [onClose, token]);
	return {
		markDirty: import_react.useCallback(() => {
			armUnsaved(token, "编辑窗口有未保存的更改，离开就会丢失");
		}, [token]),
		resetDirty: import_react.useCallback(() => {
			clearUnsaved(token);
		}, [token]),
		requestClose
	};
}
export { useGuardedClose as t };
