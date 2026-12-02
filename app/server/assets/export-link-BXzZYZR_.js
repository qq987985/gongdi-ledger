import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { c as hasPerm, f as subscribePerms, l as livePerms, u as permLabel } from "./perms-m4JGqyez.js";
import { E as captureResourceRead, v as toast } from "./audit-diff-99U35XcF.js";
import { t as filePermissions } from "./export-permissions-DOENEpeT.js";
import { t as useBookResourceHref } from "./use-book-resource-href-CWT6KF5V.js";
import { t as downloadBlob } from "./download-CjFKtoLC.js";
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function ExportLink({ kind, query = "", children, className }) {
	const perms = (0, import_react.useSyncExternalStore)(subscribePerms, livePerms, livePerms);
	const href = useBookResourceHref(`/api/file/${kind}${query}`);
	const missing = filePermissions(kind).filter((id) => !hasPerm(perms, id));
	if (missing.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "self-center text-xs text-muted",
		children: ["需开通", missing.map(permLabel).join("、")]
	});
	if (!href) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "self-center text-xs text-muted",
		children: "台账加载中"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		className,
		href,
		onClick: async (event) => {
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
		},
		children
	});
}
export { ExportLink as t };
