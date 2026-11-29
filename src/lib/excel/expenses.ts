import type * as XLSX from "xlsx";
import type { Expense } from "../types";
import { expenseReceiptDate } from "../expense-payout";
import {
  cellStr,
  isTotalRow,
  isInsuranceSheet,
  normalizeDate,
  noteSheet,
  numCell,
  numOut,
  parseNum,
  parseNumber,
  pick,
  readWb,
  sheetFromAoa,
  titledSheet,
  utils,
  type Row,
} from "./common";

const NAME_COLUMNS = ["项目名称", "名称", "name"];
const AMOUNT_COLUMNS = ["金额", "amount"];
const QTY_COLUMNS = ["数量", "qty"];
const PRICE_COLUMNS = ["单价", "price"];
const ID_COLUMN = "记录编号（勿修改）";
const ID_COLUMNS = [ID_COLUMN, "记录编号"];

function safeRecordId(id: string): boolean {
  return id.length <= 128 && id !== "." && id !== ".." && !/[\\/:*?"<>|\u0000-\u001f\u007f]/.test(id);
}

export function rowToExpense(row: Row, fallbackYear?: number): Expense | null {
  const name = pick(row, NAME_COLUMNS);
  if (isTotalRow(name) || (!name && isTotalRow(pick(row, ["序号"])))) return null;
  if (!name) throw new Error("项目名称为空");
  const amountColumn = AMOUNT_COLUMNS.some((column) => column in row);
  const qtyCell = numCell(row, QTY_COLUMNS);
  const priceCell = numCell(row, PRICE_COLUMNS);
  // 只有旧表整列缺失才按数量×单价，金额列存在时必须明确填有效数值（包括 0）。
  const qty = qtyCell.has ? qtyCell.n : 1;
  let amount = parseNum(pick(row, AMOUNT_COLUMNS));
  if (amountColumn) {
    if (amount === null) throw new Error("金额为空或不是有效数字");
  } else {
    const price = parseNum(pick(row, PRICE_COLUMNS));
    if (price === null || (qtyCell.has && parseNum(pick(row, QTY_COLUMNS)) === null)) {
      throw new Error("旧表没有金额列，需填写有效的数量和单价才能计算");
    }
    amount = qty * price;
    if (!Number.isFinite(amount)) throw new Error("数量乘单价超出有效金额范围");
  }
  const id = pick(row, ID_COLUMNS);
  if (id && !safeRecordId(id)) throw new Error("记录编号格式不正确，请保留导出的编号或将新行编号留空");
  const year = parseNumber(pick(row, ["年份"])) || fallbackYear || new Date().getFullYear();
  const price = priceCell.has ? priceCell.n : amount;
  return {
    id,
    year,
    name,
    period: pick(row, ["期间", "购买时间", "日期"]) || "",
    date: normalizeDate(pick(row, ["购买时间", "日期"])) || "",
    unit: pick(row, ["单位"]) || "项",
    qty,
    price,
    amount,
    remark: pick(row, ["备注"]),
    payMethod: pick(row, ["支付方式"]) || "现金",
    status: /已报销/.test(pick(row, ["状态"])) ? "已报销" : "未报销",
    reimbursedAt: pick(row, ["打款日期"]) || "",
    voucherId: "",
    voucherFileName: pick(row, ["凭证文件"]),
    claimant: pick(row, ["报销人"]),
    forWhom: pick(row, ["收款人"]),
    payAccount: pick(row, ["打款账户", "开户行"]),
    payBank: pick(row, ["开户行"]),
    payCardNo: pick(row, ["打款账户", "卡号"]),
    payoutId: "",
    payoutFileName: pick(row, ["打款凭证"]),
    payoutDate: pick(row, ["打款日期"]),
    payoutMethod: pick(row, ["打款方式"]) || pick(row, ["支付方式"]) || "转账",
  };
}

export function parseExpenseWorksheet(sheet: XLSX.WorkSheet | undefined, fallbackYear?: number): Expense[] {
  if (!sheet?.["!ref"]) return [];
  const firstLine = utils.decode_range(sheet["!ref"]).s.r + 1;
  const table = utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: true, blankrows: true });
  const heading = table.findIndex((row) => row.some((value) => NAME_COLUMNS.includes(String(value).trim())));
  if (heading < 0) throw new Error("报销表缺少「项目名称」列，请使用报销模板或软件导出的文件。");
  const headers = table[heading].map((value) => String(value).trim());
  const rows: Expense[] = [];
  const errors: string[] = [];
  const idLines = new Map<string, number>();
  for (let index = heading + 1; index < table.length; index++) {
    const row: Row = {};
    headers.forEach((header, column) => {
      if (header) row[header] = cellStr(table[index][column], header);
    });
    if (!Object.values(row).some(Boolean)) continue;
    const line = firstLine + index;
    try {
      const expense = rowToExpense(row, fallbackYear);
      if (!expense) continue;
      if (expense.id) {
        const previous = idLines.get(expense.id);
        if (previous !== undefined) throw new Error(`记录编号与第 ${previous} 行重复，请核对，新增明细的编号留空`);
        idLines.set(expense.id, line);
      }
      rows.push(expense);
    } catch (error) {
      errors.push(`第 ${line} 行：${error instanceof Error ? error.message : "报销数据无效"}`);
    }
  }
  if (errors.length) {
    const shown = errors.slice(0, 8);
    if (errors.length > shown.length) shown.push(`另有 ${errors.length - shown.length} 行有问题。`);
    throw new Error(`报销表有 ${errors.length} 行需要修正，整份文件未导入。\n${shown.join("\n")}`);
  }
  return rows;
}

export function parseExpenseSheet(buf: ArrayBuffer | Uint8Array, fallbackYear?: number): Expense[] {
  const wb = readWb(buf);
  const sheets = wb.SheetNames.filter((n) => !isInsuranceSheet(n) && !n.includes("说明"));
  const preferred = sheets.find((n) => n.includes("报销")) || sheets[0];
  if (!preferred) return [];
  return parseExpenseWorksheet(wb.Sheets[preferred], fallbackYear);
}
export function expenseTemplateWb(): XLSX.WorkBook {
  const wb = utils.book_new();
  utils.book_append_sheet(
    wb,
    titledSheet("报销单导入模板", [
      [
        "年份", "项目名称", "购买时间", "期间", "单位", "数量", "单价", "金额", "支付方式",
        "打款方式", "状态", "报销人", "收款人", "开户行", "打款账户", "打款日期", "备注", ID_COLUMN,
      ],
      [2026, "示例材料", "2026-04-01", "2026-04-01", "项", 1, 100, 100, "现金", "转账", "未报销", "张三", "张三", "", "", "", "示例，导入前请改", ""],
    ]),
    "报销单",
  );
  utils.book_append_sheet(
    wb,
    noteSheet([
      "填写说明（此表不会导入）",
      "项目名称、金额必填。状态填「未报销」或「已报销」。",
      "金额是零请填 0。首次新增明细的记录编号留空，导出的编号请保留，不要复制到新行。",
      "凭证文件名只作对照，Excel 不包含原件或收款批次关联。",
    ]),
    "填写说明",
  );
  return wb;
}
export function expenseSheetAoa(expenses: Expense[]): unknown[][] {
  const expAoa: unknown[][] = [
    ["报销单"],
    [
      "序号", "年份", "项目名称", "购买时间", "期间", "单位", "数量", "单价", "金额", "支付方式",
      "打款方式", "状态", "报销人", "收款人", "开户行", "打款账户", "打款日期", "备注", "凭证文件", "打款凭证", ID_COLUMN,
    ],
  ];
  [...expenses]
    .sort((a, b) => String(a.date || a.period || "").localeCompare(String(b.date || b.period || "")))
    .forEach((e, i) => {
      expAoa.push([
        i + 1, e.year || "", e.name || "", e.date || "", e.period || "", e.unit || "",
        numOut(e.qty), numOut(e.price), numOut(e.amount), e.payMethod || "", e.payoutMethod || "",
        e.status || "", e.claimant || "", e.forWhom || "", e.payBank || "",
        e.payCardNo || e.payAccount || "", expenseReceiptDate(e), e.remark || "",
        e.voucherFileName || "", e.payoutFileName || "", safeRecordId(e.id || "") ? e.id || "" : "",
      ]);
    });
  return expAoa;
}
export function buildExpenseWorkbook(expenses: Expense[]): XLSX.WorkBook {
  const wb = utils.book_new();
  utils.book_append_sheet(wb, sheetFromAoa(expenseSheetAoa(expenses || [])), "报销单");
  return wb;
}
