import type { PermId } from "./perms";

/** 考勤工作簿的年度汇总含工资和实发金额，总台账包含所有业务模块。 */
const viewPermissions: Record<string, readonly PermId[]> = {
  export: ["people.view", "attendance.view", "payments.view", "expenses.view", "contracts.view", "insurance.view"],
  "people-export": ["people.view"],
  "attendance-export": ["people.view", "attendance.view", "payments.view"],
  "payment-export": ["people.view", "payments.view"],
  "contract-export": ["contracts.view"],
  "expense-export": ["expenses.view"],
};

export function filePermissions(kind: string): PermId[] {
  if (kind.endsWith("-template")) return ["import.use"];
  return ["export.use", ...(viewPermissions[kind] || [])];
}
