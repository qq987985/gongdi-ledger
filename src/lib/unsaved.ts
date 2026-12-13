/**
 * 「有未保存的改动」拦截的**唯一实现**（F1 / A12）。
 *
 * 背景：考勤月表是本地编辑、「保存本月」才落盘。原来只有页面里那句「返回总览 / 切月」
 * 会问一句，**底部导航、左侧导航、浏览器返回、F5 / 关标签、换台账、换年份全都不拦** ——
 * 手机上填完一个月的出勤，随手点一下底部「总览」，整个月的输入静默消失（现场级数据丢失）。
 *
 * 这里只放**与框架无关**的部分（谁处于 dirty、怎么问、问的文案），
 * 月表和编辑弹窗分别登记，应用外壳统一处理路由与浏览器刷新。
 * 需要主动拦一下的动作（换台账 / 换年份）直接调 `confirmLeaveUnsaved()`，
 * 不要在页面里各写一份 `window.confirm`。
 */

/** 「确定 = 丢弃并离开；取消 = 继续编辑」——两句话写清楚，免得用户不敢点 */
export const LEAVE_CONFIRM_HINT = "确定＝丢弃并离开，取消＝继续编辑";

const drafts = new Map<object, string>();
const listeners = new Set<() => void>();

export function subscribeUnsaved(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** 登记「当前有未保存的改动」（页面挂载 / 变脏时调用） */
export function armUnsaved(token: object, msg: string): void {
  const wasEmpty = !drafts.size;
  drafts.set(token, msg);
  if (wasEmpty) listeners.forEach((listener) => listener());
}

/** 撤销登记（只清自己的，别人的不动）——保存成功或页面卸载时调用 */
export function clearUnsaved(token?: object): void {
  if (!drafts.size) return;
  if (token) drafts.delete(token);
  else drafts.clear();
  if (!drafts.size) listeners.forEach((listener) => listener());
}

/** 现在有没有未保存的改动 */
export function hasUnsavedChanges(token?: object): boolean {
  return token ? drafts.has(token) : drafts.size > 0;
}

/** 当前那句提示（没有 dirty 时是空串） */
export function unsavedMessage(): string {
  return Array.from(new Set(drafts.values())).join("\n");
}

/** 拼出要问的整句话：具体提示 + 「继续编辑 / 丢弃并离开」 */
export function leaveQuestion(extra = ""): string {
  const head = unsavedMessage() || "有未保存的改动";
  return [head, extra].filter(Boolean).join("；") + `\n\n${LEAVE_CONFIRM_HINT}`;
}

/**
 * 仅确认此次操作。换册或退出可能在确认后失败，草稿应由保存成功或卸载来注销。
 * 非浏览器环境（测试 / SSR）没有 confirm：不拦，返回 true。
 */
export function confirmLeaveUnsaved(extra = ""): boolean {
  if (!hasUnsavedChanges()) return true;
  const ask = globalThis.confirm;
  if (typeof ask !== "function") return true;
  return ask(leaveQuestion(extra));
}
