import { hasWork, hasContent } from "./work";

/**
 * 年×12 月 的排序键（唯一实现）。
 *
 * 原本在 `src/components/ym-pick.tsx` 里，纯函数逻辑下沉到 lib（§12）：
 * `ym-pick.tsx` 仍然 re-export 这个名字，页面导入路径不变。
 */
export function ymKey(y: number, m: number): number {
  return y * 12 + m;
}

/**
 * 年份是否合法（2000–2100 的整数，与「新增年份」入口的口径一致）。
 *
 * 为什么要单独抽出来：以前各处的守卫写法是 `y < 2000 || y > 2100`，
 * 而 `NaN` 与任何数比较都是 false → `Number("abc")` 的 NaN 一路写进台账，
 * JSON 序列化成 null（台账 `year` 变 null、`years` 里冒出 null）。
 */
export function isValidYear(y: unknown): y is number {
  return typeof y === "number" && Number.isInteger(y) && y >= 2000 && y <= 2100;
}

/** 该年该月有多少天（含闰年 2 月）。月越界返回 0。 */
export function daysInMonth(y: number, m: number): number {
  if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) return 0;
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/**
 * 数字年月日 → `YYYY-MM-DD`；不是真实存在的日期一律判空。
 *
 * 为什么要校验当月天数：以前只查「日 ≤ 31」，`2026-02-31` 会被当成合法日期入库，
 * 之后 `daysBetween` 走 `new Date()` 自动进位成 3/3，出勤天数被凭空放大。
 */
export function ymd(y: number, m: number, d: number): string {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return "";
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1) return "";
  if (d > daysInMonth(y, m)) return "";
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** 本地时区的今天（YYYY-MM-DD），比 toISOString 安全（东八区 0–8 点不差一天） */
export function localToday(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function excelSerialYmd(n: number): string {
  if (!Number.isFinite(n)) return "";
  const whole = Math.floor(n);
  if (whole < 2e4 || whole > 8e4) return "";
  const utc = Date.UTC(1899, 11, 30) + whole * 864e5;
  const dt = new Date(utc);
  return ymd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/** 把 Excel / 手填的各种日期收成 YYYY-MM-DD */
export function parseDateYmd(value: unknown): string {
  if (value == null || value === "") return "";
  if (value instanceof Date && !Number.isNaN(value.getTime()))
    return ymd(value.getFullYear(), value.getMonth() + 1, value.getDate());
  if (typeof value === "number") return excelSerialYmd(value);
  let t = String(value).trim();
  if (!t || /^长期/.test(t)) return "";
  t = t.replace(/[T ]\d{1,2}:\d{2}(:\d{2})?.*$/, "").trim();
  if (/^\d{5}(\.\d+)?$/.test(t)) return excelSerialYmd(Number(t));
  let m = t.match(/^(20\d{2}|19\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (m) return ymd(Number(m[1]), Number(m[2]), Number(m[3]));
  m = t.match(/^(20\d{2}|19\d{2})[/.](\d{2})(\d{2})$/);
  if (m) return ymd(Number(m[1]), Number(m[2]), Number(m[3]));
  m = t.match(/^(20\d{2}|19\d{2})(\d{2})(\d{2})$/);
  if (m) return ymd(Number(m[1]), Number(m[2]), Number(m[3]));
  m = t.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2}|19\d{2}|\d{2})/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    let y = Number(m[3]);
    if (y < 100) y += y >= 70 ? 1900 : 2e3;
    if (a > 12 && b <= 12) return ymd(y, b, a);
    return ymd(y, a, b);
  }
  m = t.match(/(20\d{2}|19\d{2})\D+(\d{1,2})\D+(\d{1,2})/);
  if (m) return ymd(Number(m[1]), Number(m[2]), Number(m[3]));
  return "";
}

export function dateYearOf(value: unknown): number | null {
  const m = (parseDateYmd(value) || String(value || "")).match(/(20\d{2}|19\d{2})/);
  if (!m) return null;
  const y = Number(m[1]);
  return y >= 2e3 && y <= 2100 ? y : null;
}

export interface YearSources {
  year?: number;
  years?: number[];
  attendance?: { year: number }[];
}

export function derivedYears(s: YearSources): number[] {
  const set = new Set<number>();
  if (s.year) set.add(s.year);
  for (const y of s.years || []) if (y >= 2e3 && y <= 2100) set.add(y);
  for (const a of s.attendance || []) if (a.year >= 2e3 && a.year <= 2100) set.add(a.year);
  if (!set.size) set.add(new Date().getFullYear());
  return [...set].sort((a, b) => a - b);
}

export function dateYear(date: unknown): number | null {
  return dateYearOf(date);
}

/** 无日期的旧发放记到台账里最早的一年，避免从汇总里消失 */
export function paymentYear(
  p: { date?: string },
  fallbackYear: number | undefined,
): number | null | undefined {
  return dateYear(p.date) ?? fallbackYear;
}

export function paymentsInYear<T extends { date?: string }>(
  payments: T[],
  year: number,
  fallbackYear: number | undefined,
): T[] {
  return payments.filter((p) => paymentYear(p, fallbackYear) === year);
}

export interface MonthStatusResult {
  total: number;
  filled: number;
  days: number;
  otHours: number;
  allowance: number;
  deduction: number;
}

export function monthStatus(
  attendance: ({
    year: number;
    month: number;
  } & import("./wage").MonthAttendance)[],
  year: number,
  month: number,
): MonthStatusResult {
  const rows = attendance.filter((a) => a.year === year && a.month === month);
  // 「有内容」= 有工天/加班/补助/扣款，**或只有备注**（与 Excel 月表、年度汇总同口径，
  // 见 work.ts 的 hasContent）。金额合计仍按逐行原字段相加，纯备注行加的都是 0。
  const filled = rows.filter((r) => hasContent(r));
  return {
    total: rows.length,
    filled: filled.length,
    days: filled.reduce((s, r) => s + (r.days || 0), 0),
    otHours: filled.reduce((s, r) => s + (r.otHours || 0), 0),
    allowance: filled.reduce((s, r) => s + (r.allowance || 0), 0),
    deduction: filled.reduce((s, r) => s + (r.deduction || 0), 0),
  };
}

export function confirmRemoveYear(y: number, filledMonths: number): boolean {
  if (typeof window === "undefined") return false;
  if (
    !window.confirm(
      `删除 ${y} 年？\n\n会删除：${y} 年 1–12 月考勤（已录 ${filledMonths} 个月）\n不会删除：人员名单、照片、发放记录、其他年份\n\n至少保留一年。删除后可在页面上方撤销。`,
    )
  )
    return false;
  return window.confirm(`最后确认：确定删除 ${y} 年的考勤吗？`);
}

export function nextYear(years: number[]): number {
  return (years.length ? Math.max(...years) : new Date().getFullYear()) + 1;
}

/** 解析 YYYY-MM-DD 或 YYYY-MM-DD HH:mm；缺时间时用 defaultTime（from 用 00:00，to 用 23:59）。 */
function parseDateTime(s: string, defaultTime: string): Date | null {
  const t = String(s || "").trim();
  if (!t) return null;
  const m = t.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?/);
  if (!m) return null;
  // 日期部分必须是真实存在的一天：`new Date("2026-02-31T00:00")` 会静默进位成 3/3，
  // 于是非法日期被 daysBetween 算成 62 天，出勤天数凭空放大。
  if (!ymd(Number(m[1].slice(0, 4)), Number(m[1].slice(5, 7)), Number(m[1].slice(8, 10)))) return null;
  const d = new Date(`${m[1]}T${m[2] || defaultTime}:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** 两个时间点之间的天数（带小数，保留 2 位）。开始缺时间按 00:00，结束缺时间按 23:59。 */
export function daysBetween(from: string, to: string): number {
  const a = parseDateTime(from, "00:00");
  const b = parseDateTime(to, "23:59");
  if (!a || !b) return 0;
  const days = (b.getTime() - a.getTime()) / 864e5;
  return Math.max(0, Math.round(days * 100) / 100);
}
