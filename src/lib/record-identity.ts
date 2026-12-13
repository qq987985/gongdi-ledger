/** 全册核对，避免同编号的另一笔被年份或搜索条件隐藏。null 表示无法唯一定位。 */
export function indexRecordsById<T extends { id: string }>(rows: readonly T[]): Map<string, T | null> {
  const index = new Map<string, T | null>();
  for (const row of rows) {
    const valid = typeof row.id === "string" && row.id.trim() && !index.has(row.id);
    index.set(row.id, valid ? row : null);
  }
  return index;
}

export function uniqueTargetIds(rows: readonly { id: string }[], ids: readonly string[]): Set<string> | null {
  const index = indexRecordsById(rows);
  const targets = new Set(ids);
  return ids.length && targets.size === ids.length && ids.every((id) => index.get(id)) ? targets : null;
}
