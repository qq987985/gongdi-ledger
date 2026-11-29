import { nameKey } from "./receiver";

type NamedRow = { id: string; name: string };

export interface NamedImportPlan<T> {
  fresh: T[];
  matches: { existing: T; incoming: T }[];
  ambiguous: string[];
}

/** 文件或目标里有重名时，不能凭出现顺序决定要覆盖谁。 */
export function planNamedImport<T extends NamedRow>(existing: T[], incoming: T[]): NamedImportPlan<T> {
  const byName = new Map<string, T>();
  const ambiguous = new Set<string>();
  const fileNames = new Set<string>();
  for (const row of existing) {
    const name = nameKey(row.name);
    if (byName.has(name)) ambiguous.add(name);
    byName.set(name, row);
  }
  for (const row of incoming) {
    const name = nameKey(row.name);
    if (fileNames.has(name)) ambiguous.add(name);
    fileNames.add(name);
  }
  const plan: NamedImportPlan<T> = { fresh: [], matches: [], ambiguous: [...fileNames].filter((name) => ambiguous.has(name)) };
  for (const row of incoming) {
    const name = nameKey(row.name);
    if (ambiguous.has(name)) continue;
    const previous = byName.get(name);
    if (previous) plan.matches.push({ existing: previous, incoming: row });
    else plan.fresh.push(row);
  }
  return plan;
}

/** 覆盖原位保留稳定编号；传入整份集合也能保留其他保单上的同名人员。 */
export function applyNamedImport<T extends NamedRow>(all: T[], plan: NamedImportPlan<T>, selected: ReadonlySet<string>): T[] {
  const changes = new Map(plan.matches.filter((m) => selected.has(m.existing.id)).map((m) => [m.existing.id, m.incoming]));
  if (!changes.size && !plan.fresh.length) return all;
  const next = all.map((row) => {
    const incoming = changes.get(row.id);
    return incoming ? { ...row, ...incoming, id: row.id } : row;
  });
  return [...next, ...plan.fresh];
}
