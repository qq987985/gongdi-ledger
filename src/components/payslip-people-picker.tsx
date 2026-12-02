import { useMemo, useState } from "react";
import { Button } from "~/components/ui/button";
import { ALL_BUCKETS, groupBuckets, inBucket } from "~/lib/buckets";
import type { QueryPersonResult } from "~/lib/query-data";

type Props = {
  people: QueryPersonResult[];
  scope: "person" | "team";
  selectedIds: string[];
  slipCount: number;
  onChange: (ids: string[]) => void;
};

export function PayslipPeoplePicker({ people, scope, selectedIds, slipCount, onChange }: Props) {
  const [name, setName] = useState("");
  const [team, setTeam] = useState(ALL_BUCKETS);
  const keyword = name.trim().toLocaleLowerCase();
  const selected = new Set(selectedIds);
  const teams = useMemo(() => scope === "person"
    ? groupBuckets(people.map((row) => row.person.team), "未分班组")
    : [], [people, scope]);
  const activeTeam = teams.some((bucket) => bucket.value === team) ? team : ALL_BUCKETS;
  const visible = people.filter(({ person }) => inBucket(person.team, activeTeam) && person.name.toLocaleLowerCase().includes(keyword));
  const unchecked = visible.filter((row) => !row.ambiguous && !selected.has(row.person.id));
  const filtered = keyword !== "" || activeTeam !== ALL_BUCKETS;

  return (
    <div className="mt-3 space-y-3 rounded-lg border border-line bg-bg-elevated p-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 basis-full space-y-1 text-sm sm:flex-1">
          <span className="block text-xs text-muted">查找人员</span>
          <input type="search" className="field-select w-full" value={name} placeholder="输入姓名或其中几个字" onChange={(e) => setName(e.target.value)} />
        </label>
        {scope === "person" ? <label className="min-w-0 max-w-full space-y-1 text-sm">
          <span className="block text-xs text-muted">筛选班组</span>
          <select className="field-select max-w-full" value={activeTeam} onChange={(e) => setTeam(e.target.value)}>
            <option value={ALL_BUCKETS}>全部班组</option>
            {teams.map((bucket) => <option key={bucket.value} value={bucket.value}>{bucket.label}</option>)}
          </select>
        </label> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted" role="status">找到 {visible.length} 人 · 已选 {selected.size} 人 · 本次可打印 {slipCount} 人
          {selected.size > slipCount ? `（另有 ${selected.size - slipCount} 人不符合当前月份或打印条件）` : ""}</span>
        <Button size="sm" variant="outline" type="button" disabled={!unchecked.length}
          onClick={() => onChange([...selected, ...unchecked.map((row) => row.person.id)])}>
          {filtered ? "加选筛选结果" : scope === "team" ? "全选本班组" : "全选名单"}
        </Button>
        <Button size="sm" variant="ghost" type="button" disabled={!selected.size} onClick={() => onChange([])}>清空全部已选</Button>
      </div>
      {visible.length ? <div className="grid max-h-64 gap-x-3 overflow-y-auto overscroll-contain sm:grid-cols-2 lg:grid-cols-3">
        {visible.map(({ person, ambiguous }) => <label key={person.id} className="flex min-h-9 min-w-0 items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 shrink-0" aria-label={person.name} aria-description={ambiguous ? "同名待核对" : person.team?.trim() || "未分班组"}
            checked={!ambiguous && selected.has(person.id)} disabled={ambiguous}
            onChange={(e) => onChange(e.target.checked ? [...selected, person.id] : [...selected].filter((id) => id !== person.id))} />
          <span className="min-w-0 break-all">{person.name}{ambiguous ? "（同名待核对）" : ""}</span>
          {scope === "person" ? <span className="min-w-0 break-all text-xs text-muted">{person.team?.trim() || "未分班组"}</span> : null}
        </label>)}
      </div> : <p className="text-sm text-muted">{filtered ? "没有匹配的人员，可更换姓名或筛选条件。" : "该区间没有可选的工资条人员。"}</p>}
    </div>
  );
}
