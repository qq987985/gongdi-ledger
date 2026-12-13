import { ExportLink } from "~/components/export-link";
import * as React from "react";
import { CalendarDays, History } from "lucide-react";
import { toast } from "sonner";
import { createFileRoute, deepEqual } from "@tanstack/react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/input";
import { Badge } from "~/components/ui/badge";
import { WideTable, usePager } from "~/components/wide-table";
import { Can, Need, ReadonlyNotice, useCanSave } from "~/components/can";
import { TeamEditor } from "~/components/team-editor";
import { PeopleImport, TplLink } from "~/components/excel-import";
import { PhotoSlot, ScanPhotosButton, usePhotoFlags } from "~/components/photo-slot";
// B16（1.8.15）打印入口：人员名单（打印件唯一实现在 components/ledger-print-sheets.tsx）
import { PeopleRosterSheet } from "~/components/ledger-print-sheets";
import { PayTypePick, OtRulePick } from "~/components/pay-fields";
import { parseIdCard, validateIdCard, normalizeIdDate, overAgeLabel } from "~/lib/idcard";
import { parseDateYmd } from "~/lib/dates";
import { wageLabel, parseOtRule } from "~/lib/wage";
import { permLabel } from "~/lib/perms";
import { blockedWrite } from "~/lib/readonly";
import { nameKey } from "~/lib/receiver";
import { confirmBatchDelete, uid } from "~/lib/utils";
import { useGuardedClose } from "~/lib/confirm-close";
import { ALL_BUCKETS, bucketRaw, groupBuckets, inBucket } from "~/lib/buckets";
import { useApp } from "~/lib/store";
import { availableTeamNames } from "~/lib/teams";
import { ledgerDraftIdentitySnapshot, ledgerIdentitySnapshot, subscribeLedgerContext } from "~/lib/nas-sync";
import type { Person, WageHistory } from "~/lib/types";

function emptyWageHistory(): WageHistory {
  return {
    id: uid(),
    fromDate: "",
    payType: "day",
    dailyWage: 0,
    monthWage: 0,
    otRule: "",
    mealAllowance: 0,
    remark: "",
  };
}

function emptyPerson(): Person {
  return {
    id: uid(),
    name: "",
    team: "",
    personNo: "",
    idCard: "",
    gender: "",
    age: null,
    birthday: "",
    phone: "",
    dailyWage: 0,
    monthWage: 0,
    payType: "day",
    otRule: "",
    mealAllowance: 0,
    wageHistory: [],
    bank: "",
    cardNo: "",
    address: "",
    idIssuer: "",
    idValidFrom: "",
    idValidTo: "",
    remark: "",
  };
}

function personEditConflict(people: Person[], original: Person): string {
  const latest = people.find((p) => p.id === original.id);
  if (!latest) return "这份人员档案已删除。可复制草稿中的内容后关闭。";
  if (!deepEqual(latest, original)) return "这份人员档案已修改。可复制草稿中的内容，关闭后重新打开最新档案。";
  return "";
}

function PeoplePage() {
  const people = useApp((s) => s.people);
  const registeredTeams = useApp((s) => s.teams);
  const identity = React.useSyncExternalStore(subscribeLedgerContext, ledgerIdentitySnapshot, () => null);
  const draftIdentity = React.useSyncExternalStore(subscribeLedgerContext, ledgerDraftIdentitySnapshot, () => 0);
  const [editorDraftIdentity, setEditorDraftIdentity] = React.useState<number | null>(null);
  const [creatingTeam, setCreatingTeam] = React.useState(false);
  const upsert = useApp((s) => s.upsertPerson);
  const addPerson = useApp((s) => s.addPerson);
  const removePeople = useApp((s) => s.removePeople);
  const [q, setQ] = React.useState("");
  const [team, setTeam] = React.useState(ALL_BUCKETS);
  const [editing, setEditing] = React.useState<Person | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [selection, setSelection] = React.useState<{ identity: string; ids: Set<string> } | null>(null);
  const [photoTick, setPhotoTick] = React.useState(0);
  // 编辑入口就按权限拦：没有 people.edit（或整本台账写不了）的账号，编辑框点不开、
  // 也不会再出现「已保存」的假象（A 组报告第 17 项）
  const canEditPeople = useCanSave("people.edit") && identity !== null;
  const teamNames = React.useMemo(() => availableTeamNames(registeredTeams, people), [registeredTeams, people]);
  if (editorDraftIdentity !== null && editorDraftIdentity !== draftIdentity) {
    setEditing(null);
    setCreating(false);
    setCreatingTeam(false);
    setEditorDraftIdentity(null);
  }
  const names = React.useMemo(() => people.map((p) => p.name), [people]);
  const flags = usePhotoFlags(names, photoTick);
  // 班组下拉：当前人员表里真实存在的桶 + 「未分班组」（班组是必填，但历史/导入数据可能为空；
  // 以前 filter(Boolean) 把这一桶删掉，这些人在「按班组筛选」里选不到）
  const teams = React.useMemo(() => groupBuckets(people.map((p) => p.team), "未分班组"), [people]);
  if (identity !== null && team !== ALL_BUCKETS && !teams.some((option) => option.value === team)) {
    setTeam(ALL_BUCKETS);
    setSelection(null);
  }
  const filtered = React.useMemo(() => people.filter((p) => {
    if (!inBucket(p.team, team)) return false;
    if (!q.trim()) return true;
    const s = q.trim();
    return [p.name, p.team, p.idCard, p.phone, p.personNo].some((x) => String(x).includes(s));
  }), [people, team, q]);
  const pager = usePager("people", filtered, [q, team].join("|"));
  const pageRows = pager.rows;
  const selected = selection?.identity === identity ? selection.ids : null;
  const picked = React.useMemo(() => selected ? filtered.filter((p) => selected.has(p.id)).map((p) => p.id) : [], [filtered, selected]);
  // 翻页保留勾选。筛出或已移除的档案退出选择，恢复原筛选时也不会再被勾上。
  React.useEffect(() => {
    if (identity !== null && selected && picked.length < selected.size) {
      setSelection({ identity, ids: new Set(picked) });
    }
  }, [identity, selected, picked]);
  function selectPeople(ids: string[], checked: boolean) {
    if (identity === null || ledgerIdentitySnapshot() !== identity) return;
    setSelection((previous) => {
      const next = new Set(previous?.identity === identity ? previous.ids : []);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return { identity, ids: next };
    });
  }
  // 打印人员名单的抬头要写清「这一份印的是哪一批人」：当前筛选条件 + 人数（与屏幕上「共 N 条」同值）。
  // 名单直接取筛选中的人员（不是当前这一页）—— 贴墙/交财务要的是整份名单，跟发放页打印全筛选结果同一口径。
  const rosterFilter = [q.trim() ? `搜索「${q.trim()}」` : "", team !== ALL_BUCKETS ? `班组：${bucketRaw(team) || "未分班组"}` : ""]
    .filter(Boolean)
    .join(" · ") || "全部人员";
  function closeEditor() {
    setEditing(null);
    setCreating(false);
    setPhotoTick((n) => n + 1);
  }
  function editorStillCurrent() {
    if (identity === null || ledgerIdentitySnapshot() !== identity || ledgerDraftIdentitySnapshot() !== editorDraftIdentity) {
      toast.error("台账正在切换或加载，请稍后重试");
      return false;
    }
    const conflict = editing && !creating ? personEditConflict(useApp.getState().people, editing) : "";
    if (conflict) toast.error(conflict);
    return !conflict;
  }
  return (
    <Need perm="people.view">
      <div className="space-y-5">
        {/* 屏幕内容整体 no-print：打印只出下面的打印件（协议见 styles.css「打印分页协议」） */}
        <div className="no-print space-y-5">
        <ReadonlyNotice perm="people.edit" />
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold">人员管理</h1>
            <p className="mt-1 text-sm text-muted">先创建班组，再新增人员并选择班组。带 * 的必须填：姓名、班组。日工资可以填 0，按月计薪须填月工资。</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Can perm="photos.edit">
              <ScanPhotosButton names={people.map((p) => p.name)} onDone={() => setPhotoTick((n) => n + 1)} />
            </Can>
            <TplLink href="/api/file/people-template" filename="人员导入模板.xlsx" />
            <ExportLink
              className="btn inline-flex items-center rounded-sm border border-line text-xs hover:bg-accent-soft"
              kind="people-export"
            >
              导出人员名单
            </ExportLink>
            {/* 打印是只读操作：入口只按 people.view（页面本身）控制，不看能不能编辑 */}
            <Button variant="outline" type="button" disabled={!filtered.length} onClick={() => window.print()}>
              打印人员名单
            </Button>
            <Can perm="import.use">
              <PeopleImport />
            </Can>
            <Can perm="people.edit">
              <Button variant="outline" disabled={!canEditPeople} onClick={() => {
                if (blockedWrite("people.edit", permLabel("people.edit")) || identity === null) return;
                closeEditor();
                setEditorDraftIdentity(draftIdentity);
                setCreatingTeam(true);
              }}>创建班组</Button>
              <Button
                disabled={!canEditPeople}
                onClick={() => {
                  if (blockedWrite("people.edit", permLabel("people.edit")) || identity === null) return;
                  setCreatingTeam(false);
                  setEditorDraftIdentity(draftIdentity);
                  setCreating(true);
                  setEditing(emptyPerson());
                }}
              >
                新增人员
              </Button>
            </Can>
          </div>
        </header>
        <section aria-label="班组列表" className="rounded-xl border border-line bg-surface p-3">
          <p className="text-sm font-medium">已有班组（{teamNames.length}）</p>
          {teamNames.length ? <div className="mt-2 flex flex-wrap gap-2">{teamNames.map((name) => (
            <span key={name} className="max-w-full break-all rounded-md bg-accent-soft px-2 py-1 text-xs">{name} · {people.filter((person) => person.team.trim() === name).length} 人</span>
          ))}</div> : <p className="mt-1 text-xs text-muted">暂无班组，请先点「创建班组」。历史人员的班组会自动保留在这里。</p>}
        </section>
        <div className="flex flex-wrap gap-2">
          <Input
            className="max-w-xs"
            placeholder="搜索姓名 / 身份证 / 电话"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select aria-label="人员班组筛选" className="field-select" value={team} onChange={(e) => setTeam(e.target.value)}>
            <option value={ALL_BUCKETS}>全部</option>
            {teams.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
          {picked.length > 0 ? (
            <Can perm="people.delete">
              <Button
                variant="danger"
                onClick={() => {
                  if (blockedWrite("people.delete", permLabel("people.delete"))) return;
                  if (identity === null || ledgerIdentitySnapshot() !== identity) return;
                  if (!confirmBatchDelete("人员", picked.length, "只删当前筛选中已勾选的人员档案。考勤、发放记录里的名字还在，照片文件仍在目录里。")) return;
                  removePeople(picked);
                  setSelection(null);
                  toast.success(`已删除 ${picked.length} 人`);
                }}
              >
                删除所选（{picked.length}）
              </Button>
            </Can>
          ) : (
            <span className="text-xs text-muted">可在当前筛选范围内跨页勾选删除</span>
          )}
        </div>
        <WideTable id="people" pager={pager as any}>
          <table className="wide-table text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                <th className="w-10 p-3">
                  <input
                    type="checkbox"
                    className="size-4"
                    checked={pageRows.length > 0 && pageRows.every((p) => selected?.has(p.id))}
                    onChange={(e) => selectPeople(pageRows.map((p) => p.id), e.currentTarget.checked)}
                    aria-label="全选本页人员"
                  />
                </th>
                <th className="p-3">操作</th>
                <th className="p-3">序号</th>
                <th className="p-3">
                  姓名 <span className="text-danger">*</span>
                </th>
                <th className="p-3">
                  班组 <span className="text-danger">*</span>
                </th>
                <th className="p-3">计薪</th>
                <th className="p-3">
                  工资 <span className="text-danger">*</span>
                </th>
                <th className="p-3">加班</th>
                <th className="p-3">餐补</th>
                <th className="p-3">年龄</th>
                <th className="p-3">电话</th>
                <th className="p-3">照片</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-8 text-center text-sm text-muted">
                    {people.length === 0 ? "还没有人员。点「新增人员」即可开始。" : "没有匹配的人员"}
                  </td>
                </tr>
              ) : null}
              {pageRows.map((p, i) => {
                const f = flags[p.name];
                const n = (f?.id ? 1 : 0) + (f?.idBack ? 1 : 0) + (f?.bank ? 1 : 0) + (f?.ic ? 1 : 0);
                return (
                  <tr
                    key={p.id}
                    className={`border-b border-line last:border-0 hover:bg-accent-soft ${selected?.has(p.id) || editing?.id === p.id ? "bg-accent-soft" : ""}`}
                    onClick={() => selectPeople([p.id], !selected?.has(p.id))}
                  >
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="size-4"
                        checked={selected?.has(p.id) ?? false}
                        onChange={(e) => selectPeople([p.id], e.currentTarget.checked)}
                      />
                    </td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        disabled={!canEditPeople}
                        title={canEditPeople ? undefined : `你是只读账号（缺「${permLabel("people.edit")}」权限），改动不会保存。`}
                        onClick={() => {
                          if (blockedWrite("people.edit", permLabel("people.edit"))) return;
                          if (identity === null) return;
                          setEditorDraftIdentity(draftIdentity);
                          setEditing(p);
                        }}
                      >
                        编辑
                      </Button>
                    </td>
                    <td className="p-3 tabular-nums text-muted">{(pager.page - 1) * pager.size + i + 1}</td>
                    <td className="p-3">
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-subtle">{p.personNo}</div>
                    </td>
                    <td className="p-3 text-muted">{p.team}</td>
                    <td className="p-3 text-muted">{p.payType === "month" ? "按月" : "按工天"}</td>
                    <td className="p-3 tabular-nums">{wageLabel(p)}</td>
                    <td className="p-3">{parseOtRule(p.otRule).label}</td>
                    <td className="p-3 tabular-nums">{p.mealAllowance ? `¥${p.mealAllowance}/天` : "—"}</td>
                    <td className="p-3">
                      <span className="tabular-nums">{p.age ?? "—"}</span>{" "}
                      {overAgeLabel(p.age, p.gender) === "超龄" ? <Badge tone="warn">超龄</Badge> : null}
                    </td>
                    <td className="p-3 tabular-nums">{p.phone || "—"}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="text-left text-xs text-accent disabled:cursor-not-allowed disabled:text-muted"
                        type="button"
                        disabled={!canEditPeople}
                        onClick={() => {
                          if (blockedWrite("people.edit", permLabel("people.edit"))) return;
                          if (identity === null) return;
                          setEditorDraftIdentity(draftIdentity);
                          setEditing(p);
                        }}
                      >
                        {n}/4 已上传
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </WideTable>
        {creatingTeam ? <TeamEditor identity={identity ?? ""} onClose={() => setCreatingTeam(false)} /> : null}
        {editing ? (
          <PersonEditor
            key={editing.id}
            person={editing}
            identity={identity ?? ""}
            conflict={creating || identity === null ? "" : personEditConflict(people, editing)}
            teamNames={teamNames}
            creating={creating}
            refresh={photoTick}
            onClose={closeEditor}
            onChanged={() => setPhotoTick((n) => n + 1)}
            onSave={(p) => {
              // 只读账号在入口就被拦（编辑按钮已禁用），这里再兜一层：
              // 宁可什么都不做 + 明确提示，也绝不弹「已保存」（A 组报告第 17 项）
              if (blockedWrite("people.edit", permLabel("people.edit"))) return false;
              if (!editorStillCurrent()) return false;
              if (creating) {
                if (useApp.getState().people.some((person) => nameKey(person.name) === nameKey(p.name))) {
                  toast.error("已有同名人员，请改名或直接编辑原记录");
                  return false;
                }
                addPerson(p);
                toast.success("已添加");
              } else {
                const saved = upsert(p);
                if (!saved.ok) { toast.error(saved.error || "人员保存失败"); return false; }
                toast.success("已保存");
              }
              closeEditor();
            }}
            onDelete={() => {
              if (blockedWrite("people.delete", permLabel("people.delete"))) return;
              if (!confirmBatchDelete("人员", 1, `将删除 ${editing.name} 的档案。考勤和发放记录里的名字还在。`)) return;
              if (!editorStillCurrent()) return;
              removePeople([editing.id]);
              selectPeople([editing.id], false);
              toast.success(`已删除 ${editing.name}`);
              closeEditor();
            }}
          />
        ) : null}
        </div>
        {/* 打印件渲染在 no-print 包裹**之外**（屏幕态隐藏，只在打印时出现）：
            名单直接来自筛选中的人员，抬头写清筛选条件与人数 */}
        <PeopleRosterSheet rows={filtered} filterText={rosterFilter} total={pager.total} />
      </div>
    </Need>
  );
}

function confirmEdits(kind: string, name: string, creating: boolean, before: any, after: any, labels: Record<string, string>) {
  if (typeof window === "undefined") return true;
  if (creating) return window.confirm(`确认新增${kind}「${name || "未命名"}」？`);
  const lines: string[] = [];
  if (JSON.stringify(before?.wageHistory || []) !== JSON.stringify(after?.wageHistory || []))
    lines.push("工资历史：已变更");
  for (const key of Object.keys(labels)) {
    let a = before?.[key],
      b = after?.[key];
    if (a === true) a = "是";
    else if (a === false) a = "否";
    if (b === true) b = "是";
    else if (b === false) b = "否";
    if (a === "day") a = "按工天";
    if (b === "day") b = "按工天";
    if (a === "month") a = "按月";
    if (b === "month") b = "按月";
    const as = a == null || a === "" ? "（空）" : String(a);
    const bs = b == null || b === "" ? "（空）" : String(b);
    if (as === bs) continue;
    lines.push(`${labels[key]}：${as} → ${bs}`);
  }
  if (!lines.length) return window.confirm(`没有改动。仍要保存${kind}「${name}」？`);
  const show = lines.slice(0, 8);
  const extra = lines.length > 8 ? `\n…另有 ${lines.length - 8} 项` : "";
  return window.confirm(`确认保存${kind}「${name}」？\n\n改了 ${lines.length} 项：\n${show.join("\n")}${extra}`);
}

/**
 * person → 本地表单初值（身份证有效期做一次归一）。
 * 「编辑张三」和「新增人员」都必须走这里：本地副本沿用上一条会把身份证/银行卡一起带过去（1.8.8 P19）。
 */
function personForm(person: Person): Person {
  return {
    ...person,
    idValidFrom: normalizeIdDate(person.idValidFrom),
    idValidTo: normalizeIdDate(person.idValidTo, true),
  };
}

function PersonEditor({
  person,
  identity,
  conflict,
  teamNames,
  creating,
  refresh = 0,
  onClose,
  onSave,
  onDelete,
  onChanged,
}: {
  person: Person;
  identity: string;
  conflict: string;
  teamNames: string[];
  creating: boolean;
  refresh?: number;
  onClose: () => void;
  /** 返回 false = 这次没存下去（只读账号被拦下 / 重名被拒）。此时**不许**复位脏标记 */
  onSave: (p: Person) => void | boolean;
  onDelete?: () => void;
  onChanged?: () => void;
}) {
  const [form, setForm] = React.useState<Person>(() => personForm(person));
  const [tried, setTried] = React.useState(false);
  const [idErr, setIdErr] = React.useState("");
  // 1.8.8 P19：随 person 重置本地副本。原来只在挂载时取一次初值，
  // 「编辑张三时点新增人员」会把张三的姓名/身份证/银行卡/电话一起带进新档案（实测）。
  // 目标记录 id 变了（新增每次 uid() 都是新的）就重新取初值，并清掉上一轮的校验状态。
  React.useEffect(() => {
    setForm(personForm(person));
    setTried(false);
    setIdErr("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person.id]);
  // 编辑框里的「保存 / 删除」也要按权限禁用：只读账号连点都不该点得动
  const current = !conflict && ledgerIdentitySnapshot() === identity;
  const canEditSelf = useCanSave("people.edit") && current;
  const canDeleteSelf = useCanSave("people.delete") && current;
  const { markDirty, resetDirty, requestClose } = useGuardedClose(onClose);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  function set<K extends keyof Person>(k: K, v: Person[K]) {
    if (form[k] !== v) markDirty();
    setForm((f) => ({ ...f, [k]: v }));
  }
  function onId(idCard: string) {
    const parsed = parseIdCard(idCard);
    setIdErr(validateIdCard(idCard));
    setForm((f) => ({ ...f, idCard, gender: parsed.gender || f.gender, age: parsed.age, birthday: parsed.birthday || f.birthday }));
  }
  const errors = {
    name: !form.name.trim() ? "请填写姓名" : "",
    team: !form.team.trim() ? "请选择班组" : !teamNames.includes(form.team.trim()) ? "请选择已有班组" : "",
    monthWage: form.payType === "month" && (!form.monthWage || form.monthWage <= 0) ? "请填写月工资" : "",
  };
  const missing = Object.values(errors).filter(Boolean);
  function save() {
    setTried(true);
    if (missing.length) {
      toast.error(
        `必填未完成：${[errors.name && "姓名", errors.team && "班组", errors.monthWage && "月工资"].filter(Boolean).join("、")}`,
      );
      return;
    }
    if (idErr) {
      toast.error(`身份证号有误：${idErr}`);
      return;
    }
    const badWage = (form.wageHistory || []).find((h) => !(h.fromDate || "").trim());
    if (badWage) {
      toast.error("工资记录的「生效日期」必填，否则历史月份会算错工资");
      return;
    }
    const next: Person = {
      ...form,
      idValidFrom: normalizeIdDate(form.idValidFrom),
      idValidTo: normalizeIdDate(form.idValidTo, true),
    };
    if (
      !confirmEdits("人员", next.name, creating, person, next, {
        name: "姓名",
        team: "班组",
        payType: "计薪",
        dailyWage: "日工资",
        monthWage: "月工资",
        otRule: "加班",
        mealAllowance: "餐补",
        idCard: "身份证号",
        idIssuer: "签发机关",
        idValidFrom: "有效期起",
        idValidTo: "有效期止",
        phone: "电话",
        personNo: "IC卡号",
        bank: "开户行",
        cardNo: "银行卡号",
        address: "户籍地址",
        remark: "备注",
      })
    )
      return;
    // 存下去了才复位脏标记（B9）：只读账号被拦、重名被拒时保持脏，关闭仍会确认一次
    if (onSave(next) !== false) resetDirty();
  }
  React.useEffect(() => {
    const opener = document.activeElement;
    dialogRef.current?.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || document.querySelector("[data-modal]")) return;
      if (e.key === "Escape") requestClose();
      if (e.key !== "Tab") return;
      const controls = [...dialog.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href], [tabindex='0']")]
        .filter((control) => !control.matches(":disabled") && control.tabIndex >= 0 && control.getClientRects().length > 0);
      const first = controls[0];
      const last = controls.at(-1);
      const active = document.activeElement;
      if (!first || !dialog.contains(active) || (e.shiftKey ? active === first || active === dialog : active === last)) {
        e.preventDefault();
        (e.shiftKey ? last ?? dialog : first ?? dialog).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [requestClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 md:items-center md:p-6" onClick={requestClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="person-editor-title"
        tabIndex={-1}
        className="max-h-[calc(100dvh-4rem)] w-full max-w-3xl overflow-y-auto rounded-t-xl bg-surface p-5 shadow-panel md:max-h-[calc(100dvh-3rem)] md:rounded-xl"
        onClick={(e) => e.stopPropagation()}
        onChange={markDirty}
      >
        <div className="flex items-center justify-between">
          <h2 id="person-editor-title" className="font-display text-lg font-semibold">{creating ? "新增人员" : form.name || "编辑人员"}</h2>
          <div className="flex items-center gap-2">
            {!creating ? (
              <Button variant="danger" size="sm" disabled={!canDeleteSelf} onClick={() => onDelete?.()}>
                删除
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={requestClose}>
              取消
            </Button>
            <Button size="sm" disabled={!canEditSelf} onClick={save}>
              保存
            </Button>
            <button
              type="button"
              className="inline-flex size-8 items-center justify-center rounded-sm text-xl leading-none text-muted hover:bg-accent-soft hover:text-ink"
              aria-label="关闭"
              title="关闭（Esc）"
              onClick={requestClose}
            >
              ×
            </button>
          </div>
        </div>
        {conflict && <p role="alert" className="mt-3 rounded-md bg-warn-bg p-2 text-sm text-warn">{conflict}</p>}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Field label="姓名" required error={tried ? errors.name : ""}>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} aria-required />
          </Field>
          <Field label="班组" required error={tried ? errors.team : ""}>
            <select aria-label="人员班组" className="field-select w-full" value={form.team.trim()} onChange={(e) => set("team", e.target.value)} aria-required>
              <option value="">请选择班组</option>
              {teamNames.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
            {!teamNames.length && <span className="text-xs text-muted">请先关闭编辑框，在人员管理中「创建班组」。</span>}
          </Field>
          <Field label="计薪方式" hint="大多数人选按工天。按月的人当月有出勤就发月工资，缺勤用扣款。">
            <PayTypePick value={form.payType === "month" ? "month" : "day"} onChange={(v) => set("payType", v)} />
          </Field>
          {form.payType === "month" ? (
            <Field label="月工资" required error={tried ? errors.monthWage : ""}>
              <Input
                type="number"
                value={form.monthWage || ""}
                onChange={(e) => set("monthWage", Number(e.target.value) || 0)}
                aria-required
              />
            </Field>
          ) : (
            <Field label="日工资" hint="可以填 0">
              <Input type="number" min={0} value={form.dailyWage} onChange={(e) => set("dailyWage", Number(e.target.value) || 0)} />
            </Field>
          )}
          <Field label="加班规则" hint="选按小时填元/小时；选按折算填几小时算一天。可不计加班。">
            <OtRulePick value={form.otRule} onChange={(s) => set("otRule", s)} />
          </Field>
          <Field label="餐补/天" hint="按正常出勤天数算，加班折算的工天不算。填0表示没有餐补。">
            <Input type="number" min={0} value={form.mealAllowance || ""} onChange={(e) => set("mealAllowance", Number(e.target.value) || 0)} />
          </Field>
          <Field label="身份证号（自动生成性别年龄生日）" error={idErr}>
            <Input value={form.idCard} onChange={(e) => onId(e.target.value)} />
          </Field>
          <Field label="身份证签发机关">
            <Input value={form.idIssuer} onChange={(e) => set("idIssuer", e.target.value)} placeholder="如 某某县公安局" />
          </Field>
          <Field label="身份证有效期开始" hint="一个框：手填或点右边日历，保存成 2007-04-29">
            <DateFill value={form.idValidFrom} onChange={(v) => set("idValidFrom", v)} />
          </Field>
          <Field label="身份证有效期结束" hint="手填、点日历，或点长期">
            <DateFill value={form.idValidTo} onChange={(v) => set("idValidTo", v)} allowLong />
          </Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="性别">
              <Input value={form.gender} readOnly />
            </Field>
            <Field label="年龄">
              <Input value={form.age ?? ""} readOnly />
            </Field>
            <Field label="生日">
              <Input value={form.birthday} readOnly />
            </Field>
          </div>
          <Field label="联系电话">
            <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </Field>
          <Field label="IC卡号">
            <Input value={form.personNo} onChange={(e) => set("personNo", e.target.value)} />
          </Field>
          <Field label="开户行">
            <Input value={form.bank} onChange={(e) => set("bank", e.target.value)} />
          </Field>
          <Field label="银行卡号">
            <Input value={form.cardNo} onChange={(e) => set("cardNo", e.target.value)} />
          </Field>
          <Field label="户籍地址" className="md:col-span-2">
            <Input value={form.address} onChange={(e) => set("address", e.target.value)} />
          </Field>
          <Field label="备注" className="md:col-span-2">
            <Input value={form.remark} onChange={(e) => set("remark", e.target.value)} />
          </Field>
        </div>
        {/* 工资历史管理 */}
        <div className="mt-6 border-t border-line pt-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              <History className="size-4" />
              工资变更历史
              <span className="text-xs font-normal text-muted">（可选，用于记录工资调整）</span>
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const history = [...(form.wageHistory || []), emptyWageHistory()];
                set("wageHistory", history);
              }}
            >
              添加工资记录
            </Button>
          </div>
          <p className="mt-1 text-xs text-muted">
            设置后，考勤会自动按生效日期匹配对应的工资。不填则一直使用当前工资。
          </p>
          {(form.wageHistory || []).length > 0 ? (
            <div className="mt-3 space-y-2">
              {(form.wageHistory || []).map((h, i) => (
                <div key={h.id} className="flex flex-wrap items-end gap-2 rounded-md border border-line bg-accent-soft/30 p-3">
                  <div className="flex-1 min-w-[120px]">
                    <Label className="text-xs">生效日期</Label>
                    <Input
                      type="date"
                      className="mt-1 h-9"
                      value={h.fromDate}
                      onChange={(e) => {
                        const history = [...(form.wageHistory || [])];
                        history[i] = { ...h, fromDate: e.target.value };
                        set("wageHistory", history);
                      }}
                    />
                  </div>
                  <div className="w-28">
                    <Label className="text-xs">计薪</Label>
                    <PayTypePick
                      value={h.payType}
                      onChange={(v) => {
                        const history = [...(form.wageHistory || [])];
                        history[i] = { ...h, payType: v };
                        set("wageHistory", history);
                      }}
                    />
                  </div>
                  <div className="w-28">
                    <Label className="text-xs">{h.payType === "month" ? "月工资" : "日工资"}</Label>
                    <Input
                      type="number"
                      className="mt-1 h-9"
                      value={h.payType === "month" ? h.monthWage || "" : h.dailyWage || ""}
                      onChange={(e) => {
                        const history = [...(form.wageHistory || [])];
                        const val = Number(e.target.value) || 0;
                        history[i] = { ...h, [h.payType === "month" ? "monthWage" : "dailyWage"]: val };
                        set("wageHistory", history);
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-[150px]">
                    <Label className="text-xs">加班规则</Label>
                    <OtRulePick
                      value={h.otRule}
                      onChange={(s) => {
                        const history = [...(form.wageHistory || [])];
                        history[i] = { ...h, otRule: s };
                        set("wageHistory", history);
                      }}
                    />
                  </div>
                  <div className="w-24">
                    <Label className="text-xs">餐补/天</Label>
                    <Input
                      type="number"
                      className="mt-1 h-9"
                      value={h.mealAllowance || ""}
                      onChange={(e) => {
                        const history = [...(form.wageHistory || [])];
                        history[i] = { ...h, mealAllowance: Number(e.target.value) || 0 };
                        set("wageHistory", history);
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-[100px]">
                    <Label className="text-xs">备注</Label>
                    <Input
                      className="mt-1 h-9"
                      value={h.remark}
                      placeholder="如：涨薪、调岗"
                      onChange={(e) => {
                        const history = [...(form.wageHistory || [])];
                        history[i] = { ...h, remark: e.target.value };
                        set("wageHistory", history);
                      }}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger hover:bg-danger/10"
                    onClick={() => {
                      const history = (form.wageHistory || []).filter((_, idx) => idx !== i);
                      set("wageHistory", history);
                    }}
                  >
                    删除
                  </Button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        {form.name && current ? (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {/* 照片挂「档案当前姓名」：编辑时用原名，未保存改名不会导致照片挂到新名 */}
            <PhotoSlot key={`id-${refresh}`} name={creating ? form.name : person?.name || form.name} kind="id" onChanged={onChanged} />
            <PhotoSlot key={`bank-${refresh}`} name={creating ? form.name : person?.name || form.name} kind="bank" onChanged={onChanged} />
            <PhotoSlot key={`ic-${refresh}`} name={creating ? form.name : person?.name || form.name} kind="ic" onChanged={onChanged} />
          </div>
        ) : !form.name ? (
          <p className="mt-4 text-xs text-muted">
            先填姓名再上传。身份证格子正面、反面各一张小图，点小图可放大查看。也可直接拷到 NAS：data/photos/id，文件名「张三-身份证-正面.jpg」「张三-身份证-反面.jpg」。编辑老档案时照片挂在档案原姓名下，改名保存后请重传。改名会同步更新考勤、发放和报销人里的姓名。参保人员在「团体保险」中单独维护。
          </p>
        ) : null}
      </div>
    </div>
  );
}

function DateFill({ value, onChange, allowLong }: { value: string; onChange: (v: string) => void; allowLong?: boolean }) {
  const shown = value === "长期" ? "长期" : normalizeIdDate(value) || value;
  const iso = parseDateYmd(value);
  return (
    <div className="flex items-center gap-2">
      <div className="relative min-w-0 flex-1">
        <Input
          className="pr-10"
          value={shown}
          placeholder={allowLong ? "2007-04-29 或 长期" : "2007-04-29"}
          onChange={(e) => {
            const v = e.target.value.trim();
            if (allowLong && /长期/.test(v)) onChange("长期");
            else onChange(v);
          }}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (!v) return;
            if (allowLong && /长期/.test(v)) {
              onChange("长期");
              return;
            }
            const n = normalizeIdDate(v);
            if (n && n !== v) onChange(n);
          }}
        />
        <label className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted hover:text-ink" title="选日期">
          <CalendarDays className="size-4" />
          <input
            type="date"
            className="absolute inset-0 cursor-pointer opacity-0"
            value={iso}
            onChange={(e) => onChange(e.target.value)}
            aria-label="选日期"
          />
        </label>
      </div>
      {allowLong ? (
        <Button type="button" variant="outline" size="sm" onClick={() => onChange("长期")}>
          长期
        </Button>
      ) : null}
    </div>
  );
}

function Field({
  label,
  children,
  className,
  required,
  error,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
  error?: string;
  hint?: string;
}) {
  return (
    <div className={className}>
      <Label>
        {label}
        {required ? <span className="ml-0.5 text-danger">*</span> : null}
      </Label>
      <div className="mt-1">{children}</div>
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export const Route = createFileRoute("/people")({
  component: PeoplePage,
});
