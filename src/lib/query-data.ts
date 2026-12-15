import { daysInMonth, isValidYear, parseDateYmd, ymKey, ymd } from "./dates";
import { inBucket } from "./buckets";
import { isPaid, isPaidSelf, nameKey, ownerKey, receiverOf } from "./payments-stats";
import { getWageAt, monthPay, round2, type MonthPayResult } from "./wage";
import { hasContent } from "./work";
import { numOr, sumQuantity } from "./num";
import { buildQueryWageCalculation, type QueryWageCalculation } from "./query-wage";
import type { AttendanceRow, Payment, Person } from "./types";

export type QueryContent = "attendance" | "wage";
export interface QueryDate { year: number; month: number; day: number }
export interface QueryMonthRef { year: number; month: number }
export interface QueryRange {
  span: QueryMonthRef[];
  startDate: string;
  endDate: string;
  swapped: boolean;
}

export interface QueryDateBounds { from: QueryDate; to: QueryDate }

/** 由当前可关联记录确定起止月份，再覆盖首月1日至末月最后一天。 */
export function queryAvailableDates(args: {
  people: Person[]; attendance: AttendanceRow[]; payments: Payment[];
  scope: "person" | "team"; content: QueryContent;
  name?: string; personId?: string; team?: string;
}): QueryDateBounds | null {
  const counts = new Map<string, number>();
  for (const person of args.people) counts.set(nameKey(person.name), (counts.get(nameKey(person.name)) || 0) + 1);
  const selectedName = nameKey(args.name);
  const explicit = args.people.find((person) => person.id === args.personId && (!selectedName || nameKey(person.name) === selectedName));
  const people = args.people.filter((person) => args.scope === "team" ? inBucket(person.team, args.team || "")
    : explicit ? person.id === explicit.id : !selectedName || nameKey(person.name) === selectedName);
  const names = new Set(people.map((person) => nameKey(person.name)).filter((name) => name && counts.get(name) === 1));
  let first = "", last = "";
  const include = (from: string, to = from) => {
    if (!from || !to) return;
    if (!first || from < first) first = from;
    if (!last || to > last) last = to;
  };
  for (const row of args.attendance) {
    if (names.has(nameKey(row.name)) && hasAttendanceRecord(row)) include(ymd(row.year, row.month, 1), ymd(row.year, row.month, daysInMonth(row.year, row.month)));
  }
  if (args.content === "wage") for (const row of args.payments) {
    if (!isPaid(row) || (!names.has(ownerKey(row)) && !names.has(receiverOf(row)))) continue;
    const date = parseDateYmd(row.date);
    if (date) include(date);
  }
  if (!first || !last) return null;
  const parts = (date: string): QueryDate => {
    const [year, month, day] = date.split("-").map(Number);
    return { year, month, day };
  };
  const from = parts(first), to = parts(last);
  return { from: { ...from, day: 1 }, to: { ...to, day: daysInMonth(to.year, to.month) } };
}

/** 考勤取整月；发放取规范化后的闭区间，连同日一起对调反向范围。 */
export function queryRange(from: QueryDate, to: QueryDate): QueryRange {
  const dateOf = (v: QueryDate) => ymd(v.year, v.month, Math.min(v.day, daysInMonth(v.year, v.month)));
  const a = dateOf(from);
  const b = dateOf(to);
  if (!a || !b) return { span: [], startDate: "", endDate: "", swapped: false };
  const swapped = a > b;
  const startDate = swapped ? b : a;
  const endDate = swapped ? a : b;
  const lo = swapped ? to : from;
  const hi = swapped ? from : to;
  const span: QueryMonthRef[] = [];
  for (let key = ymKey(lo.year, lo.month); key <= ymKey(hi.year, hi.month); key++) {
    span.push({ year: Math.floor((key - 1) / 12), month: ((key - 1) % 12) + 1 });
  }
  return { span, startDate, endDate, swapped };
}

/** 查询页面按整月核对，反选月份时也完整包含较早月与较晚月。 */
export function queryMonthRange(from: QueryMonthRef, to: QueryMonthRef): QueryRange {
  const reversed = ymKey(from.year, from.month) > ymKey(to.year, to.month);
  return queryRange(
    { ...from, day: reversed ? daysInMonth(from.year, from.month) : 1 },
    { ...to, day: reversed ? 1 : daysInMonth(to.year, to.month) },
  );
}

export type QueryTotals = Pick<MonthPayResult, "days" | "otHours" | "base" | "ot" | "meal" | "allowance" | "deduction" | "pay">;
export interface QueryMonth extends QueryTotals, QueryMonthRef {
  remark: string;
  hasContent: boolean;
  /** 该月确有考勤内容；空白占位行不算，历史负工时仍保留。仅用于查询展示。 */
  hasRecord: boolean;
  calculation?: QueryWageCalculation;
}
export interface QueryPersonResult {
  person: Person;
  /** 同名人员的历史姓名关联不能可靠区分，保留人员行但不猜测分摊。 */
  ambiguous: boolean;
  months: QueryMonth[];
  /** 真实来源有内容的月份；同名时只用于提示歧义，不分配其工时或工资。 */
  recordMonths: QueryMonthRef[];
  totals: QueryTotals;
  pays: Payment[];
  paidAsOwner: number;
  difference: number;
  paidSelf: number;
  collected: number;
  proxyOut: number;
  remark: string;
}

const emptyTotals = (): QueryTotals => ({ days: 0, otHours: 0, base: 0, ot: 0, meal: 0, allowance: 0, deduction: 0, pay: 0 });

function sumTotals(rows: QueryTotals[]): QueryTotals {
  const out = rows.reduce((sum, row) => {
    for (const field of Object.keys(sum) as (keyof QueryTotals)[]) sum[field] += row[field];
    return sum;
  }, emptyTotals());
  out.days = sumQuantity(rows.map((row) => row.days));
  out.otHours = sumQuantity(rows.map((row) => row.otHours));
  for (const field of ["base", "ot", "meal", "allowance", "deduction", "pay"] as const) out[field] = round2(out[field]);
  return out;
}

const sumPayments = (rows: Payment[]) => round2(rows.reduce((sum, row) => sum + (row.amount || 0), 0));

/** 不把无记录月份补成考勤；负工时仅保留既有查询可见性，不改年度 hasContent 口径。 */
function hasAttendanceRecord(row: AttendanceRow): boolean {
  const normalized = {
    days: numOr(row.days), otHours: numOr(row.otHours),
    allowance: numOr(row.allowance), deduction: numOr(row.deduction), remark: row.remark,
  };
  return hasContent(normalized) || normalized.days < 0 || normalized.otHours < 0;
}

/** 自助查询只汇总工时，不加载工资标准，不带出备注或原始记录。调用方先核实姓名唯一。 */
export function workerAttendance(name: string, attendance: AttendanceRow[]) {
  const groups = new Map<number, AttendanceRow[]>();
  for (const row of attendance) {
    if (nameKey(row.name) !== name || !isValidYear(row.year) || !Number.isInteger(row.month) ||
        row.month < 1 || row.month > 12 || !hasAttendanceRecord(row)) continue;
    const key = ymKey(row.year, row.month);
    const rows = groups.get(key) ?? [];
    rows.push(row);
    groups.set(key, rows);
  }
  const months = Array.from(groups.values(), (rows) => ({
    year: rows[0].year, month: rows[0].month,
    days: sumQuantity(rows.map((row) => numOr(row.days))),
    otHours: sumQuantity(rows.map((row) => numOr(row.otHours))),
  })).sort((a, b) => b.year - a.year || b.month - a.month);
  return {
    months,
    days: sumQuantity(months.map((row) => row.days)),
    otHours: sumQuantity(months.map((row) => row.otHours)),
  };
}

/** 屏幕与工资条共用结果；同月重复行逐行 monthPay 后累加，与 personMonths 一致。 */
export function buildQueryResults(args: {
  people: Person[];
  attendance: AttendanceRow[];
  payments: Payment[];
  range: QueryRange;
  /** 仅计算正在核对的人或班组。工资条跨人选择时省略，重名始终按全册识别。 */
  target?: { name: string } | { team: string };
}): QueryPersonResult[] {
  const { people, attendance, payments, range, target } = args;
  const selectedName = target && "name" in target ? nameKey(target.name) : "";
  const selected = !target ? people : "team" in target
    ? people.filter((person) => inBucket(person.team, target.team))
    : people.filter((person) => selectedName && nameKey(person.name) === selectedName);
  if (!selected.length) return [];
  const selectedNames = target ? new Set(selected.map((person) => nameKey(person.name))) : null;
  const counts = new Map<string, number>();
  for (const person of people) counts.set(nameKey(person.name), (counts.get(nameKey(person.name)) || 0) + 1);
  const monthKeys = new Set(range.span.map(({ year, month }) => ymKey(year, month)));
  const attendanceByName = new Map<string, AttendanceRow[]>();
  for (const row of attendance) {
    if (!monthKeys.has(ymKey(row.year, row.month))) continue;
    const key = nameKey(row.name);
    if (selectedNames && !selectedNames.has(key)) continue;
    const mine = attendanceByName.get(key) || [];
    mine.push(row);
    attendanceByName.set(key, mine);
  }
  const datedPayments = payments.flatMap((row) => {
    if (selectedNames && !selectedNames.has(ownerKey(row)) && !selectedNames.has(receiverOf(row))) return [];
    const date = parseDateYmd(row.date);
    if (!isPaid(row) || !date || date < range.startDate || date > range.endDate) return [];
    return [{ ...row, date }];
  }).sort((a, b) => a.date.localeCompare(b.date));
  const paymentsByName = new Map<string, Payment[]>();
  for (const row of datedPayments) {
    for (const key of new Set([ownerKey(row), receiverOf(row)])) {
      const mine = paymentsByName.get(key) || [];
      mine.push(row);
      paymentsByName.set(key, mine);
    }
  }
  return selected.map((person) => {
    const key = nameKey(person.name);
    const ambiguous = !key || (counts.get(key) || 0) > 1;
    const source = key ? attendanceByName.get(key) || [] : [];
    const recordKeys = new Set(source.filter(hasAttendanceRecord).map((row) => ymKey(row.year, row.month)));
    const recordMonths = range.span.filter(({ year, month }) => recordKeys.has(ymKey(year, month)));
    const mine = ambiguous ? [] : source;
    const months = ambiguous ? [] : range.span.map(({ year, month }): QueryMonth => {
      const rows = mine.filter((row) => row.year === year && row.month === month);
      const wage = getWageAt(person, year, month);
      const entries = rows.map((row) => monthPay(row, wage));
      const totals = sumTotals(entries);
      const content = rows.some((a) => hasContent(a));
      // 历史负工时仍可能产生工资数值；解释其金额，不改变 hasContent 的统计口径。
      const explain = content || entries.some((entry) => Object.values(entry).some((value) => typeof value === "number" && value !== 0));
      return {
        year, month,
        ...totals,
        calculation: explain ? buildQueryWageCalculation(wage, entries, totals) : undefined,
        remark: rows.map((row) => row.remark || "").filter((remark) => remark.trim()).join("；"),
        hasContent: content,
        hasRecord: recordKeys.has(ymKey(year, month)),
      };
    });
    const pays = ambiguous ? [] : paymentsByName.get(key) || [];
    const totals = sumTotals(months);
    const ownerPays = pays.filter((row) => ownerKey(row) === key);
    const paidAsOwner = sumPayments(ownerPays);
    return {
      person, ambiguous, months, recordMonths, totals, pays, paidAsOwner,
      difference: round2(totals.pay - paidAsOwner),
      paidSelf: sumPayments(ownerPays.filter(isPaidSelf)),
      collected: sumPayments(pays.filter((row) => ownerKey(row) !== key)),
      proxyOut: sumPayments(ownerPays.filter((row) => !isPaidSelf(row))),
      remark: months.filter((row) => row.remark).map((row) => `${row.year}年${row.month}月：${row.remark}`).join("；"),
    };
  });
}

export function queryTeamResults(results: QueryPersonResult[], team: string, span?: QueryMonthRef[], content: QueryContent = "wage") {
  const members = results.filter((row) => inBucket(row.person.team, team) && (row.recordMonths.length > 0 || (content === "wage" && row.pays.length > 0)));
  const totals = sumTotals(members.map((row) => row.totals));
  const paidAsOwner = round2(members.reduce((sum, row) => sum + row.paidAsOwner, 0));
  const refs = span || results.find((row) => row.months.length)?.months
    || Array.from(new Map(results.flatMap((row) => row.recordMonths).map((ref) => [ymKey(ref.year, ref.month), ref])).values())
      .sort((a, b) => a.year - b.year || a.month - b.month);
  const months = refs.map(({ year, month }) => {
    const rows = members.flatMap((row) => {
      const actual = row.months.find((item) => item.year === year && item.month === month && item.hasRecord);
      if (actual) return [{ person: row.person, ambiguous: row.ambiguous, month: actual }];
      // 同名仅在存在真实来源记录的月份给出待核对行，不能把它补到整个区间。
      if (!row.ambiguous || !row.recordMonths.some((item) => item.year === year && item.month === month)) return [];
      return [{ person: row.person, ambiguous: true, month: { year, month, ...emptyTotals(), remark: "", hasContent: false, hasRecord: true, calculation: undefined } }];
    });
    return { year, month, rows, totals: sumTotals(rows.map((row) => row.month)) };
  }).filter((month) => month.rows.length > 0);
  return {
    members, months, totals, paidAsOwner,
    difference: round2(totals.pay - paidAsOwner),
    ambiguousCount: members.filter((row) => row.ambiguous).length,
  };
}
export type QueryTeamMonth = ReturnType<typeof queryTeamResults>["months"][number];

/** 打印范围每次由当前班组重新约束，不能携带前一班组的勾选。 */
export function queryPrintResults(results: QueryPersonResult[], ids: string[], team?: string): QueryPersonResult[] {
  const selected = new Set(ids);
  return results.filter((row) => selected.has(row.person.id) && !row.ambiguous && (team === undefined || inBucket(row.person.team, team)));
}

export function buildQuerySlips(results: QueryPersonResult[]) {
  return results.flatMap((row) => {
    const months = row.months.filter((month) => month.hasRecord);
    if (row.ambiguous || (!months.length && !row.pays.length)) return [];
    return [{
      person: row.person,
      hasHistory: (row.person.wageHistory || []).some((history) => (history.fromDate || "").trim() !== ""),
      months,
      totals: row.totals,
      total: row.totals.pay,
      pays: row.pays,
      paid: row.paidSelf,
      unpaidSelf: round2(row.totals.pay - row.paidSelf),
      collected: row.collected,
      proxyOut: row.proxyOut,
    }];
  });
}
export type QuerySlip = ReturnType<typeof buildQuerySlips>[number];
