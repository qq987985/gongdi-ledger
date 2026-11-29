import * as React from "react";
import { Button } from "~/components/ui/button";
import type { NamedImportPlan } from "~/lib/named-import";

export function NamedImportPreview<T extends { id: string; name: string }>({ title, file, plan, describe, onApply, onCancel }: {
  title: string;
  file: string;
  plan: NamedImportPlan<T>;
  describe: (row: T) => string;
  onApply: (ids: ReadonlySet<string>) => void;
  onCancel: () => void;
}) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  return (
    <section className="mt-3 min-w-0 basis-full rounded-xl border border-line bg-surface p-4">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 break-all text-sm text-muted">{file} · 新增 {plan.fresh.length} 人，覆盖 {selected.size} 人</p>
      {plan.matches.length > 0 && <>
        <p className="my-2 text-sm">勾选要用文件内容覆盖的人员。其余人员保留原记录。</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setSelected(new Set(plan.matches.map((m) => m.existing.id)))}>全部覆盖</Button>
          <Button size="sm" variant="outline" onClick={() => setSelected(new Set())}>全部跳过</Button>
        </div>
        <ul className="mt-2 space-y-1">
          {plan.matches.map(({ existing, incoming }) => <li key={existing.id}>
            <label className="flex items-baseline gap-2 rounded-md border border-line px-3 py-2 text-sm">
              <input type="checkbox" checked={selected.has(existing.id)} onChange={(e) => {
                const next = new Set(selected);
                if (e.target.checked) next.add(existing.id);
                else next.delete(existing.id);
                setSelected(next);
              }} />
              <span className="break-all">{incoming.name} · {describe(existing)} → {describe(incoming)}</span>
            </label>
          </li>)}
        </ul>
      </>}
      {plan.ambiguous.length > 0 && <p role="alert" className="mt-2 break-all text-sm text-warn">
        以下姓名在文件或现有档案中有多条记录，已跳过，请单独核对：{plan.ambiguous.join("、")}
      </p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button disabled={!plan.fresh.length && !selected.size} onClick={() => onApply(selected)}>确认导入</Button>
        <Button variant="outline" onClick={onCancel}>取消</Button>
      </div>
    </section>
  );
}
