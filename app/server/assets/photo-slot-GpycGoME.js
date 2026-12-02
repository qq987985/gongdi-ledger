import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { t as cn } from "./utils-Iyq735Fd.js";
import { v as toast } from "./audit-diff-99U35XcF.js";
import { l as ledgerIdentitySnapshot } from "./nas-sync-CjGuU_b9.js";
import { t as createLucideIcon } from "./createLucideIcon-B9Ni0wVb.js";
import { t as Camera } from "./camera-CtxmMH8h.js";
import { t as Copy } from "./copy-BLPgGKf0.js";
import { n as Download, t as X } from "./x-BidIFFzP.js";
import { t as DropSurface } from "./file-pick-BWRGr_bg.js";
import { t as Button } from "./button-hOHSZgXB.js";
import { a as fileToDataUrl, c as scanPhotoFolder, i as downloadPhoto, l as setPhoto, n as copyPhoto, o as getPhoto, r as deletePhoto, s as listPhotoFlags } from "./photos-BmeDq8_g.js";
var Check = createLucideIcon("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]);
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function photoReadFailed(error) {
	toast.error(error instanceof Error ? error.message : "照片读取失败，请重新打开后再试。");
}
async function copyWithFeedback(source, name) {
	try {
		if (await copyPhoto(source, name) === "clipboard") toast.success("图片已复制，可粘贴到微信 / WPS");
		else toast.message("当前环境不能写剪贴板，已改为下载，从下载里打开再复制");
	} catch (error) {
		photoReadFailed(error);
	}
}
function usePhotoFlags(names, nonce = 0) {
	const [flags, setFlags] = import_react.useState({});
	const key = names.join("\n");
	import_react.useEffect(() => {
		let live = true;
		const list = key ? key.split("\n") : [];
		if (!list.length) {
			setFlags({});
			return;
		}
		listPhotoFlags(list).then((v) => {
			if (live) setFlags(v);
		});
		return () => {
			live = false;
		};
	}, [key, nonce]);
	return flags;
}
function PhotoFlag({ ok }) {
	return ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1 text-xs text-ok",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }), " 已上传"]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-xs text-subtle",
		children: "待上传"
	});
}
function ScanPhotosButton({ names, onDone }) {
	const [busy, setBusy] = import_react.useState(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		type: "button",
		size: "sm",
		variant: "outline",
		disabled: busy || !names.length,
		onClick: async () => {
			setBusy(true);
			try {
				const r = await scanPhotoFolder(names);
				const n = Object.values(r.flags || {}).filter((f) => f.id || f.idBack || f.bank || f.ic).length;
				if (n) toast.success(`扫描完成：身份证 ${r.matched.id + r.matched.idBack}、银行卡 ${r.matched.bank}、IC卡 ${r.matched.ic}（人员 ${r.people}）。`);
				if (!n && r.dirs?.some((d) => d.count > 0)) toast.message("文件夹有图，但姓名对不上。请用「张三-身份证-正面.jpg」「张三-身份证-反面.jpg」。");
				if (!n && !r.dirs?.some((d) => d.count > 0)) toast.error("这几个目录是空的：data/photos/id、bank、ic");
				onDone?.();
			} catch (e) {
				toast.error(e instanceof Error ? e.message : "扫描失败");
			} finally {
				setBusy(false);
			}
		},
		children: busy ? "扫描中…" : "扫描文件夹"
	});
}
function IdCardSlot({ name, compact, readOnly = false, onChanged }) {
	const [front, setFront] = import_react.useState(null);
	const [back, setBack] = import_react.useState(null);
	const [busy, setBusy] = import_react.useState(false);
	const [open, setOpen] = import_react.useState(false);
	const [face, setFace] = import_react.useState("front");
	const frontRef = import_react.useRef(null);
	const backRef = import_react.useRef(null);
	const photoAccept = "image/jpeg,image/png,image/webp,image/bmp,.jpg,.jpeg,.png,.webp,.bmp";
	import_react.useEffect(() => {
		let live = true;
		Promise.all([getPhoto(name, "id"), getPhoto(name, "idBack")]).then(([f, b]) => {
			if (live) {
				setFront(f);
				setBack(b);
			}
		});
		return () => {
			live = false;
		};
	}, [name]);
	import_react.useEffect(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape") setOpen(false);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open]);
	async function onFile(file, kind) {
		if (readOnly || !file || !name) return;
		const scope = ledgerIdentitySnapshot();
		if (scope === null) return;
		setBusy(true);
		try {
			const url = await fileToDataUrl(file);
			if (ledgerIdentitySnapshot() !== scope) throw new Error("台账已切换，请重新选择文件。");
			await setPhoto(name, kind, url);
			if (ledgerIdentitySnapshot() !== scope) return;
			const saved = await getPhoto(name, kind) || url;
			if (kind === "idBack") setBack(saved);
			else setFront(saved);
			onChanged?.();
			toast.success(kind === "idBack" ? `反面已保存为「${name}-身份证-反面」` : `正面已保存为「${name}-身份证-正面」`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "照片保存失败，请检查网络后重试");
		} finally {
			setBusy(false);
		}
	}
	async function copyFace(which) {
		const pic = which === "back" ? back : front;
		if (!pic) return;
		await copyWithFeedback(pic, `${name}-身份证-${which === "back" ? "反面" : "正面"}.png`);
	}
	const shown = face === "back" && back ? back : front;
	const btnFill = "btn inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-sm bg-accent text-xs font-medium text-accent-fg";
	const btnGhost = "inline-flex h-9 items-center justify-center gap-1 whitespace-nowrap rounded-sm px-1 text-xs";
	const compactView = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-medium text-muted",
					children: "身份证"
				}), front ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoFlag, { ok: Boolean(front && back) }) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [front ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setFace("front");
							setOpen(true);
						},
						className: "block w-full text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: front,
							alt: "身份证正面",
							className: "mx-auto h-20 rounded border border-line object-contain hover:border-accent"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-20 items-center justify-center rounded border border-dashed border-line bg-bg-elevated",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: "正面"
						})
					}), !readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: busy,
						className: cn(btnFill, "w-full", !front && "opacity-70"),
						onClick: () => frontRef.current?.click(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "mr-0.5 size-3.5" }), front ? "换正面" : "传正面"]
					}) : null]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [back ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setFace("back");
							setOpen(true);
						},
						className: "block w-full text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: back,
							alt: "身份证反面",
							className: "mx-auto h-20 rounded border border-line object-contain hover:border-accent"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-20 items-center justify-center rounded border border-dashed border-line bg-bg-elevated",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: "反面"
						})
					}), !readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: busy,
						className: cn(btnFill, "w-full", !back && "opacity-70"),
						onClick: () => backRef.current?.click(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "mr-0.5 size-3.5" }), back ? "换反面" : "传反面"]
					}) : null]
				})]
			}),
			!readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: frontRef,
				type: "file",
				accept: photoAccept,
				className: "sr-only",
				onChange: (e) => {
					const f = e.target.files?.[0];
					e.target.value = "";
					if (f) onFile(f, "id");
				}
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: backRef,
				type: "file",
				accept: photoAccept,
				className: "sr-only",
				onChange: (e) => {
					const f = e.target.files?.[0];
					e.target.value = "";
					if (f) onFile(f, "idBack");
				}
			})] }) : null
		]
	});
	if (compact) return compactView;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [compactView, open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-modal": "photo-id",
		className: "fixed inset-0 z-50 flex items-center justify-center bg-bg/80 p-4 backdrop-blur-sm",
		onClick: (e) => {
			if (e.target === e.currentTarget) setOpen(false);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-h-full max-w-full overflow-auto rounded-xl border border-line bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm font-medium",
						children: [name, " - 身份证"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnGhost,
						onClick: () => setOpen(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 border-b border-line pb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: cn(btnGhost, face === "front" && "text-accent"),
						onClick: () => setFace("front"),
						children: "正面"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: cn(btnGhost, face === "back" && "text-accent"),
						onClick: () => setFace("back"),
						children: "反面"
					})]
				}),
				shown ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: shown,
						alt: "身份证",
						className: "max-h-[70vh] rounded border border-line"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: btnGhost,
								onClick: () => copyFace(face),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "mr-1 size-3" }), " 复制"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: btnGhost,
								onClick: () => downloadPhoto(name, face === "back" ? "idBack" : "id", shown).catch(photoReadFailed),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 size-3" }), " 下载"]
							}),
							!readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: cn(btnGhost, "text-danger hover:text-danger"),
								onClick: async () => {
									if (!confirm(`删除 ${name} 的${face === "back" ? "反面" : "正面"}？`)) return;
									try {
										await deletePhoto(name, face === "back" ? "idBack" : "id");
										if (face === "back") setBack(null);
										else setFront(null);
										onChanged?.();
										toast.success("已删除");
									} catch (e) {
										toast.error(e instanceof Error ? e.message : "删除失败，请重试");
									}
								},
								children: "删除"
							}) : null
						]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-8 text-center text-sm text-muted",
					children: "尚未上传"
				})
			]
		})
	}) : null] });
}
function SinglePhotoSlot({ name, kind, label, compact, readOnly = false, onChanged }) {
	const [url, setUrl] = import_react.useState(null);
	const [busy, setBusy] = import_react.useState(false);
	const [open, setOpen] = import_react.useState(false);
	const photoAccept = "image/jpeg,image/png,image/webp,image/bmp,.jpg,.jpeg,.png,.webp,.bmp";
	import_react.useEffect(() => {
		let live = true;
		getPhoto(name, kind).then((v) => {
			if (live) setUrl(v);
		});
		return () => {
			live = false;
		};
	}, [name, kind]);
	import_react.useEffect(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape") setOpen(false);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open]);
	async function onFile(file) {
		if (readOnly || !file || !name) return;
		const scope = ledgerIdentitySnapshot();
		if (scope === null) return;
		setBusy(true);
		try {
			const dataUrl = await fileToDataUrl(file);
			if (ledgerIdentitySnapshot() !== scope) throw new Error("台账已切换，请重新选择文件。");
			await setPhoto(name, kind, dataUrl);
			if (ledgerIdentitySnapshot() !== scope) return;
			setUrl(await getPhoto(name, kind) || dataUrl);
			onChanged?.();
			toast.success(`${label}已保存`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "照片保存失败，请检查网络后重试");
		} finally {
			setBusy(false);
		}
	}
	const btnFill = "btn inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-sm bg-accent text-xs font-medium text-accent-fg";
	const btnGhost = "inline-flex h-9 items-center justify-center gap-1 whitespace-nowrap rounded-sm px-1 text-xs";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-medium text-muted",
					children: label
				}), url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoFlag, { ok: true }) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropSurface, {
				disabled: readOnly || busy,
				accept: photoAccept,
				onFiles: (files) => onFile(files[0]),
				className: cn("rounded-lg border border-dashed border-line-strong bg-bg-elevated px-3 py-2 text-center", busy && "opacity-60"),
				children: [
					url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: url,
						alt: label,
						className: "mx-auto mb-2 h-24 cursor-pointer rounded border border-line object-contain",
						onClick: () => setOpen(true)
					}) : null,
					!readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: busy,
						className: cn(btnFill, !url && "opacity-70"),
						onClick: (e) => {
							(e.currentTarget.parentElement?.querySelector("input[type=file]"))?.click();
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "mr-0.5 size-3.5" }), url ? `换${label}` : `上传${label}`]
					}) : null,
					!readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: photoAccept,
						className: "sr-only",
						onChange: (e) => {
							const f = e.target.files?.[0];
							e.target.value = "";
							if (f) onFile(f);
						}
					}) : null,
					!readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[11px] text-muted",
						children: url ? "点击或拖新图替换" : "点击选择或拖到这里"
					}) : null
				]
			}),
			open && url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-modal": "photo-single",
				className: "fixed inset-0 z-50 flex items-center justify-center bg-bg/80 p-4 backdrop-blur-sm",
				onClick: (e) => {
					if (e.target === e.currentTarget) setOpen(false);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-h-full max-w-full overflow-auto rounded-xl border border-line bg-surface p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm font-medium",
								children: [
									name,
									" - ",
									label
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnGhost,
								onClick: () => setOpen(false),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: label,
							className: "max-h-[70vh] rounded border border-line"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: btnGhost,
									onClick: () => void copyWithFeedback(url, `${name}-${label}.png`),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "mr-1 size-3" }), " 复制"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: btnGhost,
									onClick: () => downloadPhoto(name, kind, url).catch(photoReadFailed),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 size-3" }), " 下载"]
								}),
								!readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: cn(btnGhost, "text-danger hover:text-danger"),
									onClick: async () => {
										if (!confirm(`删除 ${name} 的${label}？`)) return;
										try {
											await deletePhoto(name, kind);
											setUrl(null);
											onChanged?.();
											toast.success("已删除");
										} catch (e) {
											toast.error(e instanceof Error ? e.message : "删除失败，请重试");
										}
									},
									children: "删除"
								}) : null
							]
						})
					]
				})
			}) : null
		]
	});
}
var KIND_LABEL = {
	id: "身份证",
	idBack: "身份证-反面",
	bank: "银行卡",
	ic: "IC卡"
};
function PhotoSlot({ name, kind, compact, readOnly = false, onChanged }) {
	if (kind === "id") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdCardSlot, {
		name,
		compact,
		readOnly,
		onChanged
	});
	if (kind) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SinglePhotoSlot, {
		name,
		kind,
		label: KIND_LABEL[kind],
		compact,
		readOnly,
		onChanged
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdCardSlot, {
			name,
			compact,
			readOnly,
			onChanged
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SinglePhotoSlot, {
				name,
				kind: "bank",
				label: "银行卡",
				compact,
				readOnly,
				onChanged
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SinglePhotoSlot, {
				name,
				kind: "ic",
				label: "IC卡",
				compact,
				readOnly,
				onChanged
			})]
		})]
	});
}
export { Check as a, usePhotoFlags as i, PhotoSlot as n, ScanPhotosButton as r, PhotoFlag as t };
