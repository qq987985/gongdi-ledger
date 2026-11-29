import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  const bytes = new Uint8Array(16);
  if (c && typeof c.getRandomValues === "function") c.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const moneyFormat = new Intl.NumberFormat("zh-CN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * 金额展示：千分位 + 两位小数。
 *
 * 1.8.8 加固：`n` 不是有效数字时按 0 显示，**不抛异常**。
 * 起因（实测）：从服务器拉回的台账里，老 data 的合同明细可能缺 `amountExcl`
 * （`pullNasLedger` 不跑 migrate/默认值），合同编辑弹窗渲染 `money(e.amountExcl)` 直接
 * `Cannot read properties of undefined (reading 'toLocaleString')` → 整页白屏。
 * 金额字段的默认值仍应由数据层给（§3 防 undefined），这里只做最后一道防线。
 */
export function money(n: number): string {
  const v = Number(n);
  return moneyFormat.format(Number.isFinite(v) ? v : 0);
}

// 银行卡号打印格式化：每 4 位一组加空格（如 9999 9999 9999 999）。
// 仅用于打印等展示场景，页面编辑/复制仍保留原始连续数字。
export function formatCardNo(value: string | null | undefined): string {
  const digits = (value || "").replace(/\s+/g, "");
  if (!/^\d+$/.test(digits)) return value || "";
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function copyText(text: unknown): boolean {
  const t = String(text ?? "").trim();
  if (!t || typeof document === "undefined") return false;
  const ta = document.createElement("textarea");
  ta.value = t;
  ta.setAttribute("readonly", "true");
  ta.setAttribute("aria-hidden", "true");
  ta.style.cssText =
    "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;z-index:-1;";
  document.body.appendChild(ta);
  const prev =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  ta.focus({ preventScroll: true });
  ta.select();
  ta.setSelectionRange(0, t.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    // 可忽略：部分浏览器/非安全上下文里 execCommand 会直接抛错，等于「没复制成功」；
    // 下面会用 navigator.clipboard 兜底，两路都失败才返回 false。
    ok = false;
  }
  document.body.removeChild(ta);
  prev?.focus({ preventScroll: true });
  if (!ok && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(t);
    return true;
  }
  return ok;
}

export function toggleSel(ids: string[], id: string, on: boolean): string[] {
  if (on) return ids.includes(id) ? ids : [...ids, id];
  return ids.filter((x) => x !== id);
}

export function confirmBatchDelete(kind: string, count: number, extra = "", undoable = false): boolean {
  if (count <= 0 || typeof window === "undefined") return false;
  const more = extra ? `\n${extra}` : "";
  const recovery = undoable ? "可在页面上方撤销本次删除。" : "删除后不能撤销。";
  return window.confirm(`确定删除选中的 ${count} 条${kind}？${more}\n${recovery}`);
}
