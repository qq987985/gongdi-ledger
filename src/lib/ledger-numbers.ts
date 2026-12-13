import { parseNum } from "./num";
import type { LedgerState } from "./types";

// 旧账只接受明确的十进制数和正确的千分位。不能把“6,7”猜成 67。
export function parseLedgerNumber(value: string): number | null {
  const text = value.trim().replace(/[０-９，．＋－]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return null;
  return parseNum(text);
}

function numeric(value: number): number {
  return typeof value === "string" ? parseLedgerNumber(value) ?? value : value;
}

/** 没有转换时保留原数组和行引用，避免使正在编辑的快照失效。 */
function normalizeRows<T extends object>(rows: T[], fields: (keyof T)[], nested?: (row: T) => T): T[] {
  let normalized = rows;
  rows.forEach((row, index) => {
    if (!row || typeof row !== "object") return;
    let result = nested ? nested(row) : row;
    for (const field of fields) {
      const value = row[field];
      if (typeof value !== "string") continue;
      const parsed = parseLedgerNumber(value);
      if (parsed === null) continue;
      if (result === row) result = { ...row };
      Object.assign(result, { [field]: parsed });
    }
    if (result !== row) {
      if (normalized === rows) normalized = rows.slice();
      normalized[index] = result;
    }
  });
  return normalized;
}

/** 服务端读取、同册同步和浏览器缓存恢复共用。读取本身不会改写原台账。 */
export function normalizeLedgerNumbers<T extends Partial<LedgerState>>(raw: T): T {
  const data = { ...raw };
  if (typeof raw.year === "string") data.year = numeric(raw.year);
  if (Array.isArray(raw.years) && raw.years.some((y) => typeof y === "string")) data.years = raw.years.map(numeric);
  if (Array.isArray(raw.payments)) data.payments = normalizeRows(raw.payments, ["amount"]);
  if (Array.isArray(raw.expenses)) data.expenses = normalizeRows(raw.expenses, ["year", "qty", "price", "amount"]);
  if (Array.isArray(raw.attendance)) data.attendance = normalizeRows(raw.attendance, ["year", "month", "days", "otHours", "allowance", "deduction"]);
  if (Array.isArray(raw.attendanceDocs)) data.attendanceDocs = normalizeRows(raw.attendanceDocs, ["year", "month"]);
  if (Array.isArray(raw.contracts)) data.contracts = normalizeRows(raw.contracts, [
    "year", "contractAmount", "taxRate", "payRatio", "depositAmount", "prelimAmount", "settleReceivable",
  ]);
  if (Array.isArray(raw.contractEntries)) data.contractEntries = normalizeRows(raw.contractEntries, ["amount", "amountExcl", "taxRate", "workerPay"]);
  if (Array.isArray(raw.insurancePolicies)) data.insurancePolicies = normalizeRows(raw.insurancePolicies, ["premiumPerPerson", "headcount", "coverage"]);
  if (Array.isArray(raw.people)) {
    data.people = normalizeRows(raw.people, ["age", "dailyWage", "monthWage", "mealAllowance"], (person) => {
      if (!Array.isArray(person.wageHistory)) return person;
      const history = normalizeRows(person.wageHistory, ["dailyWage", "monthWage", "mealAllowance"]);
      return history === person.wageHistory ? person : { ...person, wageHistory: history };
    });
  }
  return data;
}
