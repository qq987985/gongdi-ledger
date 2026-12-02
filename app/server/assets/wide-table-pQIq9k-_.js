import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { t as cn } from "./utils-Iyq735Fd.js";
import { n as ChevronLeft, t as ChevronRight } from "./chevron-right-Z162e_xV.js";
import { t as Button } from "./button-hOHSZgXB.js";
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
var PREFIX = "ledger-colw:";
var MIN_W = 48;
var PAGE_SIZES = [
	10,
	20,
	30,
	40,
	50
];
var PAGE_KEY = "ledger-pagesize:";
function readPageSize(id) {
	try {
		const n = Number(localStorage.getItem(PAGE_KEY + id));
		return PAGE_SIZES.includes(n) ? n : 20;
	} catch {
		return 20;
	}
}
function usePager(id, list, resetKey) {
	const [size, setSize] = import_react.useState(() => readPageSize(id));
	const [page, setPage] = import_react.useState(1);
	const key = resetKey == null ? String(list.length) : String(resetKey);
	import_react.useEffect(() => {
		setPage(1);
	}, [key, size]);
	function changeSize(n) {
		setSize(n);
		try {
			localStorage.setItem(PAGE_KEY + id, String(n));
		} catch {}
	}
	const total = list.length;
	const pages = Math.max(1, Math.ceil(total / size) || 1);
	const p = Math.min(Math.max(1, page), pages);
	import_react.useEffect(() => {
		if (page > pages) setPage((current) => Math.min(current, pages));
	}, [page, pages]);
	return {
		size,
		setSize: changeSize,
		page: p,
		setPage,
		pages,
		rows: list.slice((p - 1) * size, p * size),
		total
	};
}
function PageBar({ size, onSize, page, onPage, pages, total }) {
	const [target, setTarget] = import_react.useState(String(page));
	import_react.useEffect(() => setTarget(String(page)), [
		page,
		pages,
		size
	]);
	const first = (page - 1) * size + 1;
	const last = Math.min(page * size, total);
	function jump(event) {
		event.preventDefault();
		const n = Number(target);
		if (Number.isInteger(n) && n >= 1 && n <= pages) onPage(n);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-line bg-surface px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-x-3 gap-y-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				className: "field-select w-auto",
				value: size,
				onChange: (e) => onSize(Number(e.target.value)),
				"aria-label": "每页条数",
				children: PAGE_SIZES.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: n,
					children: `${n} 条/页`
				}, n))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs tabular-nums text-muted",
				children: pages > 1 ? `第 ${first}–${last} 条，共 ${total} 条` : `共 ${total} 条`
			})]
		}), pages > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: jump,
			className: "flex flex-wrap items-center gap-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "icon",
					"aria-label": "上一页",
					title: "上一页",
					disabled: page <= 1,
					onClick: () => onPage(page - 1),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					inputMode: "numeric",
					"aria-label": "跳转页码",
					min: 1,
					max: pages,
					step: 1,
					required: true,
					value: target,
					onChange: (e) => setTarget(e.target.value),
					onFocus: (e) => e.currentTarget.select(),
					className: "h-10 w-16 rounded-md border border-line bg-surface text-center text-sm tabular-nums focus-visible:outline-accent"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs tabular-nums text-muted",
					children: [
						"/ ",
						pages,
						" 页"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					variant: "ghost",
					size: "sm",
					children: "跳转"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "icon",
					"aria-label": "下一页",
					title: "下一页",
					disabled: page >= pages,
					onClick: () => onPage(page + 1),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4" })
				})
			]
		}) : null]
	});
}
function readWidths(id) {
	try {
		const raw = localStorage.getItem(PREFIX + id);
		const arr = raw ? JSON.parse(raw) : [];
		return Array.isArray(arr) ? arr.map((n) => Number(n) || 0) : [];
	} catch {
		return [];
	}
}
function writeWidths(id, host) {
	const ths = [...host.querySelectorAll("thead th")];
	if (!ths.length) return;
	try {
		localStorage.setItem(PREFIX + id, JSON.stringify(ths.map((th) => Math.round(th.getBoundingClientRect().width))));
	} catch {}
}
function applyWidths(host, widths) {
	const ths = [...host.querySelectorAll("thead th")];
	if (!widths.length || widths.length !== ths.length) return;
	ths.forEach((th, i) => {
		if (th.dataset.colLock) return;
		const w = widths[i];
		if (w >= MIN_W) {
			th.style.width = `${w}px`;
			th.style.minWidth = `${w}px`;
			th.style.maxWidth = `${w}px`;
		}
	});
}
function setThWidth(th, w) {
	if (th.dataset.colLock) return;
	const n = Math.max(MIN_W, w);
	th.style.width = `${n}px`;
	th.style.minWidth = `${n}px`;
	th.style.maxWidth = `${n}px`;
}
function onResizer(e, host) {
	const th = e.target.closest("th");
	if (!th || !host.contains(th)) return null;
	if (th.dataset.colLock) return null;
	if (th.getBoundingClientRect().right - e.clientX > 10) return null;
	return th;
}
function ThHint({ children, hint, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
		className: cn("p-3 text-center", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "th-title w-full text-center",
			children
		}), hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "th-hint w-full text-center",
			children: hint
		}) : null]
	});
}
function WideTable({ id, children, className, pager }) {
	const ref = import_react.useRef(null);
	const top = import_react.useRef(null);
	function returnToTop() {
		requestAnimationFrame(() => {
			top.current?.focus({ preventScroll: true });
			top.current?.scrollIntoView({ block: "start" });
		});
	}
	import_react.useEffect(() => {
		const node = ref.current;
		if (!node) return;
		const host = node;
		applyWidths(host, readWidths(id));
		let stopDrag;
		function down(e) {
			const th = onResizer(e, host);
			if (!th) return;
			e.preventDefault();
			e.stopPropagation();
			stopDrag?.();
			const startX = e.clientX;
			const startW = th.getBoundingClientRect().width;
			const previousCursor = document.body.style.cursor;
			const previousSelect = document.body.style.userSelect;
			document.body.style.cursor = "col-resize";
			document.body.style.userSelect = "none";
			const move = (ev) => setThWidth(th, startW + ev.clientX - startX);
			const cleanup = () => {
				document.body.style.cursor = previousCursor;
				document.body.style.userSelect = previousSelect;
				window.removeEventListener("mousemove", move);
				window.removeEventListener("mouseup", up);
				window.removeEventListener("blur", up);
				stopDrag = void 0;
			};
			const up = () => {
				cleanup();
				writeWidths(id, host);
			};
			stopDrag = cleanup;
			window.addEventListener("mousemove", move);
			window.addEventListener("mouseup", up);
			window.addEventListener("blur", up);
		}
		function dbl(e) {
			const th = onResizer(e, host);
			if (!th) return;
			e.preventDefault();
			e.stopPropagation();
			setThWidth(th, MIN_W);
			writeWidths(id, host);
		}
		host.addEventListener("mousedown", down);
		host.addEventListener("dblclick", dbl);
		return () => {
			stopDrag?.();
			host.removeEventListener("mousedown", down);
			host.removeEventListener("dblclick", dbl);
		};
	}, [id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			pager ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: top,
				tabIndex: -1,
				className: "scroll-mt-20 focus:outline-none",
				role: "group",
				"aria-label": "表格上方分页",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBar, {
					size: pager.size,
					onSize: pager.setSize,
					page: pager.page,
					onPage: pager.setPage,
					pages: pager.pages,
					total: pager.total
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1 hidden text-[11px] text-muted md:block",
				children: "底部左右滑动；拖表头右边线调列宽，双击收至最窄。调完会记住。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1 text-[11px] text-muted md:hidden",
				children: "宽表请左右滑动。有勾选框的表：点一行是勾选，「编辑」在勾选框右边。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref,
				tabIndex: 0,
				role: "region",
				"aria-label": "数据表格，可左右滚动",
				className: cn("wide-scroll overflow-x-scroll rounded-xl border border-line bg-surface focus-visible:outline-2 focus-visible:outline-accent", className),
				children
			}),
			pager && pager.pages > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "group",
				"aria-label": "表格下方分页",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBar, {
					size: pager.size,
					onSize: (n) => {
						pager.setSize(n);
						returnToTop();
					},
					page: pager.page,
					onPage: (n) => {
						pager.setPage(n);
						returnToTop();
					},
					pages: pager.pages,
					total: pager.total
				})
			}) : null
		]
	});
}
export { WideTable as n, usePager as r, ThHint as t };
