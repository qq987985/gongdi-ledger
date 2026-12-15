import { t as Link } from "./link-C8A9580o.js";
import { F as require_react, V as __toESM, c as require_jsx_runtime } from "../server.js";
import { c as hasPerm, i as PRESETS, l as livePerms, o as canManageLedger, r as PERM_GROUPS } from "./perms-W-YPSXy6.js";
import { s as uid } from "./utils-ByBPGW40.js";
import { _ as nextYear, c as wageLabel, g as monthStatus, h as localToday, o as parseOtRule, p as derivedYears } from "./wage-Bs1wF8aN.js";
import "./teams-BN6TcUbE.js";
import { S as bookFetch, j as nasEnabled, v as toast } from "./audit-diff-Be8toFei.js";
import { a as lockGate, i as hashPassword, n as authStatus, o as unlockGate, t as authOp } from "./auth-BCwuUm33.js";
import { n as useApp } from "./store-ChHHNVSJ.js";
import { M as backupKeep, S as switchBook, c as hasPendingLedgerSave, f as ledgerIdentitySnapshot, g as pushNasBackup, i as deleteBook, k as confirmLeaveUnsaved, n as createBookAndEnter, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
import { n as createLucideIcon, t as Button } from "./button-7B3wu_xv.js";
import { t as Copy } from "./copy-Bw_YoTuC.js";
import { n as Label, t as Input } from "./input-DszvlyM8.js";
import { a as useCanSave, c as readonlyHint, i as useCan, t as Can } from "./can-yO0vqn52.js";
import "./ledger-undo-6sI8cuPL.js";
import { i as removeAttendanceYear, n as WinUpdate, t as VersionLog } from "./version-log-HzJ8yX5V.js";
import { t as clearAllPhotos } from "./photos-oy2xrcMy.js";
import { n as PayTypePick, t as OtRulePick } from "./pay-fields-BJtcFX8q.js";
var ExternalLink = createLucideIcon("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]);
var Smartphone = createLucideIcon("smartphone", [["rect", {
	width: "14",
	height: "20",
	x: "5",
	y: "2",
	rx: "2",
	ry: "2",
	key: "1yt0o3"
}], ["path", {
	d: "M12 18h.01",
	key: "mhygvu"
}]]);
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = /* @__PURE__ */ __toESM(require_jsx_runtime());
function UiStyleCard() {
	const uiStyle = useApp((s) => s.uiStyle);
	const setUiStyle = useApp((s) => s.setUiStyle);
	const current = uiStyle === "v2" || uiStyle === "apple" || uiStyle === "movie" ? uiStyle : "classic";
	const [val, setVal] = import_react.useState(current);
	import_react.useEffect(() => setVal(current), [current]);
	const NAMES = {
		classic: "原版界面",
		v2: "新版界面",
		apple: "苹果 Mac 风格",
		movie: "MOVIEPILOT 风格"
	};
	function save() {
		setUiStyle(val);
		toast.success(`已切换到${NAMES[val]}`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-line bg-surface p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "界面风格"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "选好后点「保存」才生效；只影响显示，不动数据。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "field-select h-9 w-64 min-w-0 text-sm",
						value: val,
						onChange: (e) => setVal(e.target.value),
						"aria-label": "界面风格",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "classic",
								children: "原版界面（默认）"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "v2",
								children: "新版界面"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "apple",
								children: "苹果 Mac 风格"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "movie",
								children: "MOVIEPILOT 风格"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: save,
						disabled: val === current,
						children: "保存"
					}),
					val !== current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-subtle",
						children: "有未保存的更改"
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-subtle",
				children: "原版：左侧完整菜单；新版：图标导航 + 仪表盘；苹果风：毛玻璃 + 系统蓝；MOVIEPILOT：白色底 + 粉紫蓝彩色渐变卡片。"
			})
		]
	});
}
function PasswordCard() {
	const accessHash = useApp((s) => s.accessHash);
	const setAccessHash = useApp((s) => s.setAccessHash);
	const [current, setCurrent] = import_react.useState("");
	const [next, setNext] = import_react.useState("");
	const [again, setAgain] = import_react.useState("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-line bg-surface p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "访问密码"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: ["第一次到「设置」里设密码。设好后打开页面要登录；勾了「本机记住」就不用每次输。以后要换密码：先填当前密码，再填新密码两次，点「修改密码」。", accessHash ? " 当前已开启。" : " 当前未设，任何人打开链接都能进。"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-3",
				children: [
					accessHash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "gate-current",
						children: "当前密码"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "gate-current",
						className: "mt-1",
						type: "password",
						value: current,
						onChange: (e) => setCurrent(e.target.value)
					})] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "gate-next",
						children: accessHash ? "新密码" : "设置密码"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "gate-next",
						className: "mt-1",
						type: "password",
						value: next,
						onChange: (e) => setNext(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "gate-again",
						children: "再输一次"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "gate-again",
						className: "mt-1",
						type: "password",
						value: again,
						onChange: (e) => setAgain(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							onClick: async () => {
								if (accessHash) {
									if (await hashPassword(current) !== accessHash) {
										toast.error("当前密码不对");
										return;
									}
								}
								if (next.trim().length < 8) {
									toast.error("密码至少 8 位");
									return;
								}
								if (next !== again) {
									toast.error("两次输入不一致");
									return;
								}
								const hash = await hashPassword(next);
								setAccessHash(hash);
								unlockGate(hash, true);
								toast.success("访问密码已保存");
								setCurrent("");
								setNext("");
								setAgain("");
							},
							children: accessHash ? "修改密码" : "开启密码"
						}), accessHash ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: async () => {
								if (await hashPassword(current) !== accessHash) {
									toast.error("关闭前请输入当前密码");
									return;
								}
								setAccessHash("");
								lockGate();
								toast.success("已关闭访问密码");
								setCurrent("");
							},
							children: "关闭密码"
						}) : null]
					})
				]
			})
		]
	});
}
var titles = {
	kq: "考勤查询",
	ic: "证件查询"
};
function SelfServiceCard() {
	const identity = import_react.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
	return identity ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { identity }, identity) : null;
}
function Settings({ identity }) {
	const [status, setStatus] = import_react.useState();
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState("");
	const [reload, setReload] = import_react.useState(0);
	import_react.useEffect(() => {
		const controller = new AbortController();
		setError("");
		bookFetch("/api/self-service", {
			cache: "no-store",
			signal: controller.signal
		}).then(async (response) => {
			const data = await response.json();
			if (!response.ok) throw new Error(data.error || "无法读取查询设置");
			if (!controller.signal.aborted) setStatus(data);
		}).catch((err) => {
			if (!controller.signal.aborted) setError(err.message || "读取失败");
		});
		return () => controller.abort();
	}, [reload]);
	async function change(kind, enabled) {
		if (!status || busy || ledgerIdentitySnapshot() !== identity) return;
		if (enabled && hasPendingLedgerSave()) return toast.error("请等台账保存完成后再刷新名单。");
		const current = status[kind];
		const confirmText = enabled ? "确认已核对「" + status.book + "」的 " + status.eligible + " 人及历史" + (kind === "ic" ? "照片" : "考勤") + "归属？\n\n开启后，知道姓名和身份证后四位的人就能查看" + (kind === "ic" ? "完整的 IC 卡和身份证正反面照片。请确认允许向本人提供这些照片。" : "各月出勤天数与加班小时。") : "关闭「" + current?.book + "」的" + titles[kind] + "？原链接将停止提供查询。";
		if (!window.confirm(confirmText)) return;
		setBusy(true);
		try {
			const response = await bookFetch("/api/self-service", {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
					"X-Self-Service": "1"
				},
				body: JSON.stringify({
					kind,
					enabled,
					stamp: status.stamp,
					revision: status.revision
				})
			});
			const data = await response.json();
			if (ledgerIdentitySnapshot() !== identity) return;
			if (!response.ok) throw new Error(data.error || "无法确认设置，请刷新核对");
			setStatus(data);
			toast.success(titles[kind] + (enabled ? current ? "名单已更新" : "已开启" : "已关闭"));
		} catch (e) {
			if (ledgerIdentitySnapshot() === identity) {
				toast.error(e instanceof Error ? e.message : "设置失败");
				setStatus(void 0);
				setReload((v) => v + 1);
			}
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "手机自助查询",
		className: "min-w-0 rounded-xl border border-line bg-surface p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { size: 18 }), "手机自助查询"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "每个入口只关联一本台账。知道姓名和身份证后四位即可查询，请按需开放。"
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "alert",
				className: "mt-3 text-sm text-warn",
				children: [
					error,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "underline",
						onClick: () => setReload((v) => v + 1),
						children: "重试"
					})
				]
			}) : !status ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm",
				children: "正在读取…"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap items-center justify-between gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "break-all",
						children: [
							status.book,
							" · ",
							status.stamp ? "可授权 " + status.eligible + " / " + status.total + " 人" : "无法读取名单"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-accent underline",
						disabled: busy,
						onClick: () => {
							setStatus(void 0);
							setReload((v) => v + 1);
						},
						children: "刷新名单"
					})]
				}),
				["kq", "ic"].map((kind) => {
					const info = status[kind];
					const url = new URL("/" + kind, window.location.origin).href;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-2 border-t border-line pt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold",
									children: titles[kind]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: info ? "break-all text-xs text-accent" : "text-xs text-muted",
									children: info ? "已开启 · " + info.book : "未开启"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: kind === "ic" ? "仅显示 IC 卡与身份证正反面，限本册专属照片目录。" : "仅显示各月出勤天数、加班小时和合计。"
							}),
							info && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: url,
								className: "inline-flex max-w-full items-center gap-1 break-all text-sm text-accent underline",
								target: "_blank",
								rel: "noopener noreferrer",
								children: [url, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
									size: 14,
									className: "shrink-0"
								})]
							}),
							info?.changed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-warn",
								children: "人员身份有变化，请核对历史归属后更新授权。"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									info && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										type: "button",
										onClick: async () => {
											try {
												await navigator.clipboard.writeText(url);
												toast.success("已复制" + titles[kind] + "网址");
											} catch {
												toast.message("请长按上方网址复制");
											}
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { size: 14 }), "复制网址"]
									}),
									(!info || info.current && info.changed) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										type: "button",
										disabled: busy || !status.eligible,
										onClick: () => void change(kind, true),
										children: info ? "更新授权" : "开启" + titles[kind]
									}),
									info?.otherBook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "self-center text-xs text-muted",
										children: "请切换到该台账管理入口"
									}),
									info && !info.otherBook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										type: "button",
										disabled: busy,
										onClick: () => void change(kind, false),
										children: ["关闭", titles[kind]]
									})
								]
							})
						]
					}, kind);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-xs text-muted",
					children: "重名、缺少完整身份证号的人员无法查询。新增人员、更名或换证后，请刷新名单并更新授权。"
				})
			] })
		]
	});
}
function MembersCard() {
	const [ready, setReady] = import_react.useState(false);
	const [members, setMembers] = import_react.useState([]);
	const [users, setUsers] = import_react.useState([]);
	const [me, setMe] = import_react.useState(null);
	const [bookId, setBookId] = import_react.useState("");
	const [pick, setPick] = import_react.useState("");
	const [preset, setPreset] = import_react.useState("read");
	const [editId, setEditId] = import_react.useState("");
	const [checks, setChecks] = import_react.useState([]);
	const managePerm = useCan("members.manage");
	async function load() {
		const s = await authStatus();
		setMe(s.user);
		setBookId(s.bookId);
		setMembers(s.members || []);
		setUsers(s.users || []);
		setReady(true);
	}
	import_react.useEffect(() => {
		load();
	}, []);
	if (!ready || !me) return null;
	if (!(me.role === "admin" || members.some((m) => m.isOwner && m.userId === me.id) || managePerm)) return null;
	const others = users.filter((u) => !members.some((m) => m.userId === u.id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-line bg-surface p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "这套台账的成员"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "管理员和创建人可以把别人加进来一起管。权限尽量勾细：只能看、能改、能删分开。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2",
				children: members.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-md border border-line px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							m.name || m.username,
							" · ",
							m.username,
							m.isOwner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 text-xs text-muted",
								children: "创建人"
							}) : null
						] }), !m.isOwner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								type: "button",
								onClick: () => {
									setEditId(m.userId);
									setChecks(m.perms.includes("*") ? [...PERM_GROUPS.flatMap((g) => g.items.map((i) => i.id))] : m.perms);
								},
								children: "编辑权限"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								type: "button",
								onClick: async () => {
									if (!confirm(`把 ${m.name} 移出这套台账？`)) return;
									try {
										await authOp("removeMember", {
											id: bookId,
											userId: m.userId
										});
									} catch (err) {
										toast.error(err instanceof Error ? err.message : "移出失败，请重试");
										return;
									}
									await load();
									toast.success("已移除");
								},
								children: "删除"
							})]
						}) : null]
					}), editId === m.userId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemberChecks, {
						checks,
						setChecks,
						onSave: async () => {
							try {
								await authOp("setMember", {
									id: bookId,
									userId: m.userId,
									perms: checks.join(",")
								});
							} catch (err) {
								toast.error(err instanceof Error ? err.message : "权限保存失败，请重试");
								return;
							}
							setEditId("");
							await load();
							toast.success("权限已保存");
						},
						onCancel: () => setEditId("")
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 text-xs text-muted",
						children: m.isOwner || m.perms.includes("*") ? "全部权限" : m.perms.length ? m.perms.join("、") : "无"
					})]
				}, m.userId))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "field-select h-10",
						value: pick,
						onChange: (e) => setPick(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "选择用户加入"
						}), others.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: u.id,
							children: [
								u.name,
								" · ",
								u.username
							]
						}, u.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "field-select h-10",
						value: preset,
						onChange: (e) => setPreset(e.target.value),
						children: PRESETS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: p.id,
							children: [
								p.label,
								"（",
								p.hint,
								"）"
							]
						}, p.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: async () => {
							if (!pick) return;
							try {
								await authOp("addMember", {
									id: bookId,
									userId: pick,
									preset
								});
							} catch (err) {
								toast.error(err instanceof Error ? err.message : "加入失败，请重试");
								return;
							}
							setPick("");
							await load();
							toast.success("已加入这套台账");
						},
						children: "加入"
					})
				]
			})
		]
	});
}
function MemberChecks({ checks, setChecks, onSave, onCancel }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 space-y-3",
		children: [PERM_GROUPS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs font-medium text-muted",
			children: g.label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1 flex flex-wrap gap-3",
			children: g.items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "inline-flex items-center gap-1 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: checks.includes(i.id),
					onChange: (e) => {
						setChecks(e.target.checked ? [...checks, i.id] : checks.filter((x) => x !== i.id));
					}
				}), i.label]
			}, i.id))
		})] }, g.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				type: "button",
				onClick: onSave,
				children: "保存权限"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "ghost",
				type: "button",
				onClick: onCancel,
				children: "取消"
			})]
		})]
	});
}
function AccountsCard() {
	const [ready, setReady] = import_react.useState(false);
	const [persist, setPersist] = import_react.useState(false);
	const [me, setMe] = import_react.useState(null);
	const [books, setBooks] = import_react.useState([]);
	const [users, setUsers] = import_react.useState([]);
	const [bookName, setBookName] = import_react.useState("");
	const [renaming, setRenaming] = import_react.useState("");
	const [renameTo, setRenameTo] = import_react.useState("");
	const [uName, setUName] = import_react.useState("");
	const [uUser, setUUser] = import_react.useState("");
	const [uPwd, setUPwd] = import_react.useState("");
	const [joinCur, setJoinCur] = import_react.useState(true);
	const [joinPreset, setJoinPreset] = import_react.useState("read");
	const [resets, setResets] = import_react.useState({});
	const [edits, setEdits] = import_react.useState({});
	const [oldPwd, setOldPwd] = import_react.useState("");
	const [newPwd, setNewPwd] = import_react.useState("");
	const [creating, setCreating] = import_react.useState(false);
	async function load() {
		const s = await authStatus();
		setPersist(s.persist);
		setMe(s.user);
		setBooks(s.books);
		setUsers(s.users || []);
		setEdits(Object.fromEntries((s.users || []).map((u) => [u.id, {
			name: u.name,
			username: u.username
		}])));
		setReady(true);
	}
	import_react.useEffect(() => {
		load();
	}, []);
	if (!ready || !persist || !me) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-line bg-surface p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: me.role === "admin" ? "全部台账" : "我的台账"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							me.role === "admin" ? "管理员能看见并进入任何一套，改数据、改名都可以。" : "一套台账一套数据。",
							"当前登录：",
							me.name,
							"（",
							me.username,
							"）"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-2 text-sm",
						children: books.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-line px-3 py-2",
							children: renaming === b.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 flex-1 flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										className: "h-9 max-w-xs",
										value: renameTo,
										onChange: (e) => setRenameTo(e.target.value)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										type: "button",
										onClick: async () => {
											try {
												const name = renameTo.trim();
												if (!name) return;
												await authOp("renameBook", {
													id: b.id,
													name
												});
												setRenaming("");
												await load();
												window.dispatchEvent(new CustomEvent("gongdi-book", { detail: name }));
												window.dispatchEvent(new Event("gongdi-books"));
												toast.success(`已改成「${name}」`);
											} catch (err) {
												toast.error(err instanceof Error ? err.message : "改名失败");
											}
										},
										children: "保存"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										type: "button",
										onClick: () => setRenaming(""),
										children: "取消"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								b.name,
								b.id === "default" ? " · 原数据" : "",
								me.role === "admin" && b.ownerId && b.ownerId !== me.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-1 text-xs text-muted",
									children: ["· ", users.find((u) => u.id === b.ownerId)?.name || "他人"]
								}) : null
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "sm",
										type: "button",
										onClick: async () => {
											const r = await switchBook(b.id, { action: `进入「${b.name}」` });
											if (r.status === "cancelled") return;
											if (r.status === "failed") {
												toast.error(r.reason);
												return;
											}
											window.dispatchEvent(new CustomEvent("gongdi-book", { detail: b.name }));
											window.dispatchEvent(new Event("gongdi-books"));
											await load();
											toast.success(`已进入「${b.name}」`);
										},
										children: "进入"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "sm",
										type: "button",
										onClick: () => {
											setRenaming(b.id);
											setRenameTo(b.name);
										},
										children: "改名"
									}),
									b.id !== "default" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "sm",
										type: "button",
										onClick: async () => {
											if (!confirm(`删除台账「${b.name}」？\n\n该套数据会删掉，该台账的影像资料（证件照、银行卡、合同扫描件、考勤影像等）也会一起删除。\n\n删除后无法恢复，确定继续？`)) return;
											try {
												const r = await deleteBook(b.id, { action: `删除台账「${b.name}」` });
												if (r.status === "cancelled") return;
												if (r.status === "failed") {
													toast.error(r.reason);
													return;
												}
												await load();
												window.dispatchEvent(new Event("gongdi-books"));
												toast.success("已删除这套台账");
											} catch (err) {
												toast.error(err instanceof Error ? err.message : "删除失败");
											}
										},
										children: "删除"
									}) : null
								]
							})] })
						}, b.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "max-w-xs",
							value: bookName,
							onChange: (e) => setBookName(e.target.value),
							placeholder: "新台账名称，如 二工地"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							disabled: creating,
							onClick: async () => {
								if (!bookName.trim() || creating) return;
								setCreating(true);
								try {
									const r = await createBookAndEnter(bookName.trim(), { action: "新建台账" });
									if (r.status === "cancelled") return;
									if (r.status === "failed") {
										toast.error(r.reason);
										return;
									}
									setBookName("");
									await load();
									window.dispatchEvent(new Event("gongdi-books"));
									toast.success("已新建空台账，可在左侧切换");
								} finally {
									setCreating(false);
								}
							},
							children: creating ? "新建中…" : "新建台账"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-line bg-surface p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "修改我的密码"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "当前密码" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1",
							type: "password",
							value: oldPwd,
							onChange: (e) => setOldPwd(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "新密码" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1",
							type: "password",
							value: newPwd,
							onChange: (e) => setNewPwd(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-3",
						type: "button",
						onClick: async () => {
							try {
								await authOp("changePassword", {
									old: oldPwd,
									password: newPwd
								});
							} catch (err) {
								toast.error(err instanceof Error ? err.message : "改密码失败");
								return;
							}
							setOldPwd("");
							setNewPwd("");
							toast.success("密码已改");
						},
						children: "保存新密码"
					})
				]
			}),
			me.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-line bg-surface p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "账户"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "新建账户默认不给自己的空台账。勾选后加入你当前这套，也可以之后在「成员」里加。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "显示名" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1",
								value: uName,
								onChange: (e) => setUName(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "登录名" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1",
								value: uUser,
								onChange: (e) => setUUser(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "初始密码" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1",
								type: "password",
								value: uPwd,
								onChange: (e) => setUPwd(e.target.value)
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-3 flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: joinCur,
							onChange: (e) => setJoinCur(e.target.checked)
						}), " 同时加入当前这套台账"]
					}),
					joinCur ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "field-select mt-2 h-10 max-w-xs",
						value: joinPreset,
						onChange: (e) => setJoinPreset(e.target.value),
						children: PRESETS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: p.id,
							children: [
								p.label,
								"（",
								p.hint,
								"）"
							]
						}, p.id))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-3",
						type: "button",
						disabled: creating,
						onClick: async () => {
							try {
								if (!uUser.trim() || uPwd.trim().length < 8) {
									toast.error("登录名必填，密码至少 8 位");
									return;
								}
								if (creating) return;
								setCreating(true);
								setUsers((await authOp("createUser", {
									name: uName || uUser,
									username: uUser,
									password: uPwd,
									joinCurrent: joinCur ? "1" : "0",
									preset: joinPreset
								})).users || []);
								setUName("");
								setUUser("");
								setUPwd("");
								toast.success(joinCur ? "账户已建，并加入当前台账" : "账户已建，还没有台账，需要在成员里加");
							} catch (err) {
								toast.error(err instanceof Error ? err.message : "新建失败");
							} finally {
								setCreating(false);
							}
						},
						children: creating ? "新建中…" : "新建账户"
					}),
					users.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-3",
						children: users.map((u) => {
							const ed = edits[u.id] || {
								name: u.name,
								username: u.username
							};
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "space-y-2 rounded-md border border-line px-3 py-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted",
											children: u.role === "admin" ? "管理员" : "用户"
										}), u.disabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted",
											children: "已停用"
										}) : null]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-2 sm:grid-cols-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "显示名" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											className: "mt-1 h-9",
											value: ed.name,
											onChange: (e) => setEdits((s) => ({
												...s,
												[u.id]: {
													...ed,
													name: e.target.value
												}
											}))
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "登录名" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											className: "mt-1 h-9",
											value: ed.username,
											onChange: (e) => setEdits((s) => ({
												...s,
												[u.id]: {
													...ed,
													username: e.target.value
												}
											}))
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											type: "button",
											onClick: async () => {
												try {
													await authOp("updateUser", {
														id: u.id,
														name: ed.name,
														username: ed.username
													});
													await load();
													toast.success("资料已保存");
												} catch (err) {
													toast.error(err instanceof Error ? err.message : "保存失败");
												}
											},
											children: "保存资料"
										}), u.id !== me.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												className: "h-9 max-w-36",
												type: "password",
												placeholder: "新密码",
												value: resets[u.id] || "",
												onChange: (e) => setResets((s) => ({
													...s,
													[u.id]: e.target.value
												}))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "outline",
												size: "sm",
												type: "button",
												onClick: async () => {
													const password = (resets[u.id] || "").trim();
													if (password.length < 8) {
														toast.error("新密码至少 8 位");
														return;
													}
													try {
														await authOp("resetPassword", {
															id: u.id,
															password
														});
														setResets((s) => ({
															...s,
															[u.id]: ""
														}));
														toast.success(`已重置 ${ed.name || u.name} 的密码`);
													} catch (err) {
														toast.error(err instanceof Error ? err.message : "失败");
													}
												},
												children: "重置密码"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "outline",
												size: "sm",
												type: "button",
												onClick: async () => {
													try {
														await authOp("setDisabled", {
															id: u.id,
															disabled: u.disabled ? "0" : "1"
														});
														await load();
														toast.success(u.disabled ? "已启用" : "已停用");
													} catch (err) {
														toast.error(err instanceof Error ? err.message : "失败");
													}
												},
												children: u.disabled ? "启用" : "停用"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "ghost",
												size: "sm",
												type: "button",
												onClick: async () => {
													if (!confirm(`删除账户「${u.name}」？他名下自建的台账也会删（默认台账保留）。`)) return;
													try {
														await authOp("deleteUser", { id: u.id });
														await load();
														toast.success("账户已删除");
													} catch (err) {
														toast.error(err instanceof Error ? err.message : "删除失败");
													}
												},
												children: "删除"
											})
										] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-subtle",
											children: "自己的密码在上面改"
										})]
									})
								]
							}, u.id);
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: "还没有列出其他账户。新建后会出现在这里。"
					})
				]
			}) : null
		]
	});
}
function BatchRules({ people, replacePeople, wage, setWage, monthWage, setMonthWage, payType, setPayType, rule, setRule }) {
	const teams = import_react.useMemo(() => ["全部", ...new Set(people.map((p) => p.team).filter(Boolean))], [people]);
	const [team, setTeam] = import_react.useState("全部");
	const [q, setQ] = import_react.useState("");
	const [ids, setIds] = import_react.useState([]);
	const visible = people.filter((p) => {
		if (team !== "全部" && p.team !== team) return false;
		if (q.trim() && !p.name.includes(q.trim()) && !p.team.includes(q.trim())) return false;
		return true;
	});
	const visibleIds = visible.map((p) => p.id);
	const selectedVisible = ids.filter((id) => visibleIds.includes(id));
	const [asHistory, setAsHistory] = import_react.useState(true);
	function withHistory(prev, next, nextPayType) {
		const today = localToday();
		const entry = {
			id: uid(),
			fromDate: today,
			payType: nextPayType,
			dailyWage: nextPayType === "month" ? prev.dailyWage : wage,
			monthWage: nextPayType === "month" ? monthWage : 0,
			otRule: rule,
			mealAllowance: prev.mealAllowance || 0,
			remark: "批量设置"
		};
		const rest = (prev.wageHistory || []).filter((h) => h.fromDate !== today);
		const baseline = rest.some((h) => (h.fromDate || "").trim() !== "" && h.fromDate < today) ? [] : [{
			id: uid(),
			fromDate: "2000-01-01",
			payType: prev.payType,
			dailyWage: prev.dailyWage,
			monthWage: prev.monthWage,
			otRule: prev.otRule,
			mealAllowance: prev.mealAllowance || 0,
			remark: "调薪前基准（批量设置自动补录）"
		}];
		return {
			...next,
			wageHistory: [
				...baseline,
				...rest,
				entry
			]
		};
	}
	function apply(idsToUse, onlyBlank) {
		if (!idsToUse.length) {
			toast.error("请先勾选人员");
			return;
		}
		const scope = idsToUse.length >= people.length ? `全部 ${people.length} 人` : `所选 ${idsToUse.length} 人`;
		const desc = payType === "month" ? `按月 · 月薪 ${monthWage || 0}${rule ? ` · ${rule}` : ""}` : `按工天 · 日薪 ${wage || 0}${rule ? ` · ${rule}` : ""}`;
		const warn = onlyBlank ? `只填「${scope}」的空白工资（已填过的不动）。${asHistory ? "且会为本次填写的人记一条今天生效的工资历史（过去月份保持原工资，不追溯重算）。" : ""}\n\n确定？` : `将把「${scope}」的计薪方式/工资/加班规则改成：${desc}\n\n${asHistory ? "勾选了「记为工资历史（今天生效）」：过去月份保持原工资，不会追溯重算。" : "未记工资历史：没有调薪记录的人员，历史月份会按新工资重算（旧工资条、查询会变）。"}\n\n确定？`;
		if (!confirm(warn)) return;
		const set = new Set(idsToUse);
		const nextPayType = payType === "month" ? "month" : "day";
		let n = 0;
		replacePeople(people.map((p) => {
			if (!set.has(p.id)) return p;
			if (onlyBlank) {
				if (payType === "month" ? p.monthWage : p.dailyWage) return p;
				n += 1;
				const blanked = nextPayType === "month" ? {
					...p,
					monthWage
				} : {
					...p,
					dailyWage: wage
				};
				return asHistory ? withHistory(p, blanked, nextPayType) : blanked;
			}
			n += 1;
			const next = nextPayType === "month" ? {
				...p,
				payType: "month",
				monthWage,
				otRule: rule
			} : {
				...p,
				payType: "day",
				dailyWage: wage,
				otRule: rule
			};
			return asHistory ? withHistory(p, next, nextPayType) : next;
		}));
		toast.success(`已更新 ${n} 人`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "计薪方式" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayTypePick, {
							value: payType,
							onChange: setPayType
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: payType === "month" ? "月工资" : "日工资" }), payType === "month" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "mt-1",
						type: "number",
						value: monthWage,
						onChange: (e) => setMonthWage(Number(e.target.value) || 0)
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "mt-1",
						type: "number",
						value: wage,
						onChange: (e) => setWage(Number(e.target.value) || 0)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "加班规则" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OtRulePick, {
								value: rule,
								onChange: setRule
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "max-w-xs",
						placeholder: "搜索姓名",
						value: q,
						onChange: (e) => setQ(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "field-select w-auto",
						value: team,
						onChange: (e) => setTeam(e.target.value),
						children: teams.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: () => setIds([...new Set([...ids, ...visibleIds])]),
						children: "全选当前列表"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: () => setIds(ids.filter((id) => !visibleIds.includes(id))),
						children: "取消当前列表"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-h-56 overflow-auto rounded-md border border-line",
				children: visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-3 text-sm text-muted",
					children: "没有人员。先在人员表添加或导入。"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-line text-sm",
					children: visible.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-2 px-3 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "size-4",
								checked: ids.includes(p.id),
								onChange: (e) => setIds((s) => e.target.checked ? [...s, p.id] : s.filter((id) => id !== p.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted",
								children: p.team || "无班组"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-auto tabular-nums text-xs text-muted",
								children: [
									wageLabel(p),
									" · ",
									parseOtRule(p.otRule).label
								]
							})
						]
					}, p.id))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted",
				children: [
					"已选 ",
					ids.length,
					" 人（当前列表中 ",
					selectedVisible.length,
					" 人）"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-start gap-2 rounded-lg bg-bg-elevated px-3 py-2 text-xs text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					className: "mt-0.5 size-4",
					checked: asHistory,
					onChange: (e) => setAsHistory(e.target.checked)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "同时记为工资历史（今天生效）——过去月份保持原工资，不会追溯重算；不勾选则只改当前工资， 有调薪记录的人员历史月份会按新工资算。" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => apply(ids, false),
						children: "应用到所选"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => apply(ids, true),
						children: "只填所选里的空白"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => apply(people.map((p) => p.id), false),
						children: "应用到所有人"
					})
				]
			})
		]
	});
}
const RESTORE_PATH = "/import";
function restoreGate(perms = livePerms()) {
	if (!hasPerm(perms, "import.use")) return {
		ok: false,
		reason: readonlyHint("导入 / 导出 导入")
	};
	if (!canManageLedger(perms)) return {
		ok: false,
		reason: readonlyHint("整本台账写入")
	};
	return {
		ok: true,
		reason: ""
	};
}
const RESTORE_COVERED = [
	"班组列表（含尚未安排人员的班组）",
	"人员档案（含工资标准与调薪历史）",
	"考勤（备份里包含的各年各月，跨年也在）",
	"发放记录（含待发放 / 代发）",
	"报销单",
	"合同 + 报量 / 开票 / 收款明细",
	"保险保单 + 参保人（含组合险互挂）"
];
const RESTORE_NOT_COVERED = [
	"照片与影像原文件（人员证件照、合同扫描件、报销凭证、打款凭证）—— Excel 里只有文件名，恢复后文件不跟着回来",
	"报销收款批次和影像关联编号。需要准确恢复关联时，使用本册原始台账及对应影像备份。",
	"账号、成员与权限（在 data/accounts.json 里，不在台账 Excel 内）",
	"操作记录（data/audit.json）与年度/界面偏好（如界面风格）"
];
const RESTORE_BEFORE = ["先点同一张卡片上的「立即备份 Excel」留一份当前状态（万一恢复方向错了还能回去）", "核对备份所属台账及时间。data/backups/ 下每册有独立目录，册内「考勤表.xlsx」为最新备份。升级前散放在 data/backups/ 的旧文件仍可手工选取。"];
const RESTORE_AFTER_CHECK = [
	"班组列表与尚未安排人员的班组",
	"人员条数与工资标准（含调薪历史）",
	"最近一个月的考勤，以及跨年的那几年考勤在不在",
	"发放 / 报销的金额与条数，待发放那几笔还是「待发放」",
	"合同的报量 / 开票 / 收款明细（合同管理表上的合计要对得上）",
	"保单与参保人；证件照、合同扫描件这些影像文件能不能打开（影像不在 Excel 里）"
];
const RESTORE_MERGE_NOTE = "恢复是「补齐」不是「抹掉重来」：同名班组、同名人员、同保单号、重复的发放 / 报销 / 合同（年份+项目号+项目名称）会被跳过，现有数据保留；同一人同一月的考勤会被备份里的那一行覆盖（等于把这个月回滚成备份时的数值）。如需完整还原原册，请先备份现有数据，再使用事故前的原始台账和配套影像备份。";
function SettingsPage() {
	const store = useApp();
	const { year, setYear, addYear, people, replacePeople, clearAll, attendance } = store;
	const years = derivedYears(store);
	const [custom, setCustom] = import_react.useState(nextYear(years));
	const [wage, setWage] = import_react.useState(0);
	const [monthWage, setMonthWage] = import_react.useState(0);
	const [payType, setPayType] = import_react.useState("day");
	const [rule, setRule] = import_react.useState("");
	const [clearPwd, setClearPwd] = import_react.useState("");
	const [showClearConfirm, setShowClearConfirm] = import_react.useState(false);
	const [isAdmin, setIsAdmin] = import_react.useState(false);
	const [backingUp, setBackingUp] = import_react.useState(false);
	const [backupInfo, setBackupInfo] = import_react.useState("");
	const [adopting, setAdopting] = import_react.useState(false);
	const canRestore = useCanSave("import.use");
	const restoreReason = restoreGate().reason;
	import_react.useEffect(() => {
		authStatus().then((s) => setIsAdmin(s.user?.role === "admin"));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-semibold",
				children: "设置"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "年度、访问密码、批量工资。反代到公网请先设密码。"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 gap-5 lg:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountsCard, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UiStyleCard, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MembersCard, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordCard, {}),
					isAdmin && nasEnabled() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelfServiceCard, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Can, {
						perm: "settings.year",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-xl border border-line bg-surface p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold",
									children: "已展开的年度"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted",
									children: [
										"当前工作年 ",
										year,
										"。新增年份不会改人员。删除年份只去掉该年考勤，人员、照片、发放记录保留。至少留一年。"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-4 space-y-2",
									children: years.map((y) => {
										const filled = Array.from({ length: 12 }, (_, i) => monthStatus(attendance, y, i + 1).filled > 0).filter(Boolean).length;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-line px-3 py-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "text-left text-sm",
												onClick: () => {
													if (!confirmLeaveUnsaved("换年份后这张月表会重新填")) return;
													setYear(y);
												},
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-medium",
													children: [y, " 年"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "ml-2 text-xs text-muted",
													children: [
														filled,
														"/12 月已录",
														y === year ? " · 当前" : ""
													]
												})]
											}), years.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "ghost",
												size: "sm",
												onClick: () => void removeAttendanceYear(y),
												children: "删除"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-subtle",
												children: "至少留一年"
											})]
										}, y);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											className: "w-28",
											value: custom,
											onChange: (e) => setCustom(Number(e.target.value)),
											"aria-label": "要新增的年份"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											onClick: () => {
												if (custom < 2e3 || custom > 2100) {
													toast.error("请输入 2000–2100 的年份");
													return;
												}
												const created = addYear(custom);
												toast.success(`${created} 年已展开`);
												setCustom(created + 1);
											},
											children: "展开该年"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											onClick: () => {
												const created = addYear();
												toast.success(`${created} 年已展开`);
												setCustom(created + 1);
											},
											children: "新增下一年"
										})
									]
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Can, {
						perm: "settings.rules",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-xl border border-line bg-surface p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold",
									children: "批量工资 / 加班规则"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: "勾选人再应用。计薪选按工天或按月。加班选按小时或按折算。"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BatchRules, {
									people,
									replacePeople,
									wage,
									setWage,
									monthWage,
									setMonthWage,
									payType,
									setPayType,
									rule,
									setRule
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Can, {
						perm: "settings.data",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-xl border border-line bg-surface p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold",
									children: "数据"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted",
									children: [isAdmin ? "清空全部数据后可用模板导入。示例数据请在「导入」页面下载模板查看。" : "示例数据请在「导入」页面下载模板查看。", nasEnabled() ? " 全部个人数据只在 NAS 的 data 目录：accounts、books、photos、backups、templates。软件删了重装，只要 data 还在就能恢复。" : ""]
								}),
								nasEnabled() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-subtle",
									children: [
										"备份保留策略。当前台账的备份保存在 data/backups 下的本册目录，带时间戳的备份保留最近 ",
										backupKeep(),
										" 份。 「考勤表.xlsx」为本册最新备份。份数可用环境变量 BACKUP_KEEP 调整。"
									]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex flex-wrap gap-2",
									children: [nasEnabled() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										disabled: backingUp,
										onClick: async () => {
											if (backingUp) return;
											setBackingUp(true);
											try {
												const r = await pushNasBackup();
												const path = r.path || `data/backups/${r.filename}`;
												toast.success(`已备份到 ${path}`);
												setBackupInfo(`${path} · ${r.summary}`);
											} catch (error) {
												toast.error(error instanceof Error && error.message !== "backup failed" ? error.message : "备份失败");
											} finally {
												setBackingUp(false);
											}
										},
										children: backingUp ? "备份中…" : "立即备份 Excel"
									}) : null, isAdmin && (!showClearConfirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "danger",
										type: "button",
										onClick: () => setShowClearConfirm(true),
										children: "清空全部数据"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm text-red-700",
												children: "此操作不可恢复，请输入访问密码确认："
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "password",
												value: clearPwd,
												onChange: (e) => setClearPwd(e.target.value),
												placeholder: "输入访问密码",
												className: "w-40"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "danger",
												size: "sm",
												type: "button",
												onClick: async () => {
													try {
														const { user } = await authOp("verify", { password: clearPwd });
														if (!user) {
															toast.error("密码错误");
															return;
														}
														if (user.role !== "admin") {
															toast.error("只有管理员才能清空全部数据");
															setShowClearConfirm(false);
															setClearPwd("");
															return;
														}
														if (!confirm("确定清空全部人员、考勤、发放和照片？此操作不可恢复！")) return;
														clearAll();
														await clearAllPhotos();
														toast.success("已清空全部数据");
														setShowClearConfirm(false);
														setClearPwd("");
													} catch (e) {
														toast.error(e.message || "验证失败");
													}
												},
												children: "确认清空"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "outline",
												size: "sm",
												type: "button",
												onClick: () => {
													setShowClearConfirm(false);
													setClearPwd("");
												},
												children: "取消"
											})
										]
									}))]
								}),
								backupInfo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted",
									"data-testid": "backup-info",
									children: backupInfo
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-muted",
									children: "要恢复（误删 / 换机）：见下一节「从备份恢复」—— 用这份备份文件走「导入 → 导入整本台账」， 影像附件不在 Excel 口径内。"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-line bg-surface p-5 lg:col-span-2",
						"data-testid": "restore-entry",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: "从备份恢复"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-muted",
								children: [
									"从 ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "data/backups/" }),
									" 找到对应台账的 Excel，再到",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "导入 → 导入整本台账" }),
									"选择该文件。",
									RESTORE_MERGE_NOTE
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 grid gap-3 md:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-line bg-bg-elevated p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: "备份里有、会恢复"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-1 list-disc space-y-0.5 pl-4 text-xs text-muted",
										children: RESTORE_COVERED.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: x }, x))
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-warn bg-warn-bg p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: "不在 Excel 口径内、不会恢复"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-1 list-disc space-y-0.5 pl-4 text-xs text-muted",
										children: RESTORE_NOT_COVERED.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: x }, x))
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 rounded-lg border border-line bg-bg-elevated p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: "恢复前"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
										className: "mt-1 list-decimal space-y-0.5 pl-4 text-xs text-muted",
										children: RESTORE_BEFORE.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: x }, x))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm font-medium",
										children: "恢复后人工核对"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-1 list-disc space-y-0.5 pl-4 text-xs text-muted",
										children: RESTORE_AFTER_CHECK.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: x }, x))
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex flex-wrap items-center gap-2",
								children: canRestore ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: RESTORE_PATH,
									className: "btn inline-flex items-center rounded-sm border border-line text-xs hover:bg-accent-soft",
									children: "从备份恢复…"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-subtle",
									children: "直达「导入 → 导入整本台账」，选 data/backups 里那份备份"
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									disabled: true,
									title: restoreReason,
									children: "从备份恢复…"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-warn",
									children: restoreReason
								})] })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Can, {
						perm: "photos.edit",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-xl border border-line bg-surface p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold",
									children: "影像归入本台账"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-muted",
									children: [
										"现在的照片和合同扫描件按台账分开存放。早期版本存在公共目录里的影像，可以在这里按",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "本台账的人员姓名与合同/报销" }),
										"一次性归入本台账。 只复制、不删除、不覆盖；原文件保持不动，随时可回退。归入后旧位置仍然能读到，可以先做一次再核对。"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "mt-3",
									variant: "outline",
									size: "sm",
									type: "button",
									disabled: adopting,
									onClick: async () => {
										if (adopting) return;
										if (!confirm("把历史公共目录里的影像按姓名/合同归入本台账？\n\n不会删除、不会覆盖已有文件。")) return;
										setAdopting(true);
										try {
											const r = await bookFetch("/api/photo-adopt", {
												method: "POST",
												credentials: "include"
											});
											const j = await r.json();
											if (!r.ok) throw new Error(j?.error || "归入失败");
											toast.success(`已归入照片 ${j.photos || 0} 个、文档 ${j.docs || 0} 个${j.skipped ? `，跳过已存在 ${j.skipped} 个` : ""}`);
										} catch (e) {
											toast.error(e instanceof Error ? e.message : "归入失败");
										} finally {
											setAdopting(false);
										}
									},
									children: adopting ? "归入中…" : "开始归入"
								})
							]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WinUpdate, { compact: true }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted",
						children: "当前版本："
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VersionLog, {})
				]
			})
		]
	});
}
export { SettingsPage as component };
