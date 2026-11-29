import type * as XLSX from "xlsx";
import { uid } from "../utils";
import { datePart } from "../insurance";
import { nameKey } from "../receiver";
import type { InsuranceMember, InsurancePolicy } from "../types";
import {
  isTotalRow,
  isInsuranceSheet,
  normalizeDate,
  normalizeEndDate,
  noteSheet,
  pick,
  readWb,
  sheetRecords,
  titledSheet,
  utils,
} from "./common";

export function insuranceMemberTemplateWb(): XLSX.WorkBook {
  const wb = utils.book_new();
  utils.book_append_sheet(
    wb,
    titledSheet("保险人员导入模板", [
      ["姓名", "队长", "备注"],
      ["张三", "王队长", "示例，导入前请改"],
      ["李四", "王队长", "示例，导入前请改"],
    ]),
    "保险人员",
  );
  utils.book_append_sheet(
    wb,
    noteSheet([
      "填写说明（此表不会导入）",
      "姓名必填；队长手填。",
      "不用填开始/结束日期，导入时会自动用保单的保险期起止。",
      "请把张三、李四改成自己的人再导入。",
      "仅导入当前保单。含保单号的文件应与所选保单一致。覆盖已有参保人时，文件未提供的日期列保留原保险期。",
    ]),
    "填写说明",
  );
  return wb;
}

export function parseInsuranceMembersSheet(
  buf: ArrayBuffer | Uint8Array,
  existing: InsuranceMember[] = [],
  policy?: Pick<InsurancePolicy, "periodStart" | "periodEnd" | "policyNo">,
): InsuranceMember[] {
  const wb = readWb(buf);
  const preferred = wb.SheetNames.find((n) => isInsuranceSheet(n) && /人员|成员|名单|清单|被保人/.test(n))
    ?? wb.SheetNames.find((n) => !/人员信息|人员导入|考勤|工资|发放|合同|报销|说明|保单|汇总/.test(n));
  if (!preferred) return [];
  const byName = new Map(existing.map((m) => [nameKey(m.name), m]));
  return sheetRecords(wb.Sheets[preferred])
    .map((row) => {
      const name = pick(row, ["姓名", "name"]);
      if (!name || isTotalRow(name)) return null;
      const policyNo = pick(row, ["保单号"]);
      if (policy && policyNo && policyNo !== policy.policyNo)
        throw new Error("文件含有其他保单的人员。请按保单分开导入，或在整本恢复中导入完整备份。");
      const previous = byName.get(nameKey(name));
      const start = ["开始日期", "开始时间", "日期"];
      const end = ["结束日期", "结束时间"];
      const hasColumn = (columns: string[]) => columns.some((k) => Object.hasOwn(row, k));
      return {
        id: uid(),
        policyId: "",
        name,
        leader: hasColumn(["队长", "组长"]) ? pick(row, ["队长", "组长"]) : previous?.leader || "",
        startDate: previous && !hasColumn(start) ? previous.startDate : normalizeDate(pick(row, start)) || policy?.periodStart || "",
        endDate: previous && !hasColumn(end) ? previous.endDate : hasColumn(end) ? normalizeEndDate(pick(row, end)) : policy?.periodEnd || "",
        remark: hasColumn(["备注"]) ? pick(row, ["备注"]) : previous?.remark || "",
      } as InsuranceMember;
    })
    .filter((x): x is InsuranceMember => x !== null);
}


/** Excel 的保单编号在解析时重新分配。先建完整对照，再关联组合险和参保人。 */
export function planInsuranceRestore(
  existingPolicies: InsurancePolicy[], existingMembers: InsuranceMember[],
  incomingPolicies: InsurancePolicy[], incomingMembers: InsuranceMember[],
): { policies: InsurancePolicy[]; members: InsuranceMember[] } {
  const byNo = new Map(existingPolicies.map((p) => [p.policyNo, p.id]));
  const target = new Map<string, string>();
  const fresh: InsurancePolicy[] = [];
  for (const policy of incomingPolicies) {
    if (!policy.policyNo) continue;
    if (!byNo.has(policy.policyNo)) {
      byNo.set(policy.policyNo, policy.id);
      fresh.push(policy);
    }
    target.set(policy.id, byNo.get(policy.policyNo)!);
  }
  const policies = fresh.map((p) => ({ ...p, linkedPolicyId: target.get(p.linkedPolicyId || "") || "" }));
  // 同一参保人可以离场再回来。首次导入须保留文件里的每段保险期。
  const memberKey = (m: InsuranceMember) => JSON.stringify([m.policyId, nameKey(m.name), datePart(m.startDate)]);
  const have = new Set(existingMembers.map(memberKey));
  const members = incomingMembers.flatMap((row) => {
    const policyId = target.get(row.policyId);
    if (!policyId) return [];
    const member = { ...row, policyId };
    return have.has(memberKey(member)) ? [] : [member];
  });
  return { policies, members };
}
