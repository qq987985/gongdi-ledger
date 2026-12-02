import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

const PREFIX = "ledger-colw:";
const MIN_W = 48;
const PAGE_SIZES = [10, 20, 30, 40, 50];
const PAGE_KEY = "ledger-pagesize:";

function readPageSize(id: string): number {
  try {
    const n = Number(localStorage.getItem(PAGE_KEY + id));
    return PAGE_SIZES.includes(n) ? n : 20;
  } catch {
    return 20;
  }
}

export interface Pager<T> {
  size: number;
  setSize: (n: number) => void;
  page: number;
  setPage: (n: number) => void;
  pages: number;
  rows: T[];
  total: number;
}

export function usePager<T>(id: string, list: T[], resetKey?: unknown): Pager<T> {
  const [size, setSize] = React.useState(() => readPageSize(id));
  const [page, setPage] = React.useState(1);
  const key = resetKey == null ? String(list.length) : String(resetKey);
  React.useEffect(() => {
    setPage(1);
  }, [key, size]);
  function changeSize(n: number) {
    setSize(n);
    try {
      localStorage.setItem(PAGE_KEY + id, String(n));
    } catch {}
  }
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / size) || 1);
  const p = Math.min(Math.max(1, page), pages);
  // 尾页被删后记住实际页码，后续新增记录时不跳回旧尾页。
  React.useEffect(() => {
    if (page > pages) setPage((current) => Math.min(current, pages));
  }, [page, pages]);
  return { size, setSize: changeSize, page: p, setPage, pages, rows: list.slice((p - 1) * size, p * size), total };
}

export function PageBar({
  size,
  onSize,
  page,
  onPage,
  pages,
  total,
}: {
  size: number;
  onSize: (n: number) => void;
  page: number;
  onPage: (n: number) => void;
  pages: number;
  total: number;
}) {
  const [target, setTarget] = React.useState(String(page));
  React.useEffect(() => setTarget(String(page)), [page, pages, size]);
  const first = (page - 1) * size + 1;
  const last = Math.min(page * size, total);
  function jump(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const n = Number(target);
    if (Number.isInteger(n) && n >= 1 && n <= pages) onPage(n);
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-line bg-surface px-3 py-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <select
          className="field-select w-auto"
          value={size}
          onChange={(e) => onSize(Number(e.target.value))}
          aria-label="每页条数"
        >
          {PAGE_SIZES.map((n) => (
            <option value={n} key={n}>{`${n} 条/页`}</option>
          ))}
        </select>
        <span className="text-xs tabular-nums text-muted">
          {pages > 1 ? `第 ${first}–${last} 条，共 ${total} 条` : `共 ${total} 条`}
        </span>
      </div>
      {pages > 1 ? (
        <form onSubmit={jump} className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="icon" aria-label="上一页" title="上一页" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <input type="number" inputMode="numeric" aria-label="跳转页码" min={1} max={pages} step={1} required value={target}
            onChange={(e) => setTarget(e.target.value)} onFocus={(e) => e.currentTarget.select()}
            className="h-10 w-16 rounded-md border border-line bg-surface text-center text-sm tabular-nums focus-visible:outline-accent" />
          <span className="text-xs tabular-nums text-muted">/ {pages} 页</span>
          <Button type="submit" variant="ghost" size="sm">跳转</Button>
          <Button type="button" variant="outline" size="icon" aria-label="下一页" title="下一页" disabled={page >= pages} onClick={() => onPage(page + 1)}>
            <ChevronRight className="size-4" />
          </Button>
        </form>
      ) : null}
    </div>
  );
}

function readWidths(id: string): number[] {
  try {
    const raw = localStorage.getItem(PREFIX + id);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.map((n) => Number(n) || 0) : [];
  } catch {
    return [];
  }
}

function writeWidths(id: string, host: HTMLElement) {
  const ths = [...host.querySelectorAll("thead th")] as HTMLElement[];
  if (!ths.length) return;
  try {
    localStorage.setItem(
      PREFIX + id,
      JSON.stringify(ths.map((th) => Math.round(th.getBoundingClientRect().width))),
    );
  } catch {
    // 禁用存储/配额已满只影响记忆列宽，不影响本次拖动与事件清理。
  }
}

function applyWidths(host: HTMLElement, widths: number[]) {
  const ths = [...host.querySelectorAll("thead th")] as HTMLElement[];
  if (!widths.length || widths.length !== ths.length) return;
  ths.forEach((th, i) => {
    if (th.dataset.colLock) return;
    const w = widths[i];
    if (w >= MIN_W) {
      th.style.width = `${w}px`;
      th.style.minWidth = `${w}px`;
      th.style.maxWidth = `${w}px`;
    }
  });
}

function setThWidth(th: HTMLElement, w: number) {
  if (th.dataset.colLock) return;
  const n = Math.max(MIN_W, w);
  th.style.width = `${n}px`;
  th.style.minWidth = `${n}px`;
  th.style.maxWidth = `${n}px`;
}

function onResizer(e: MouseEvent, host: HTMLElement): HTMLElement | null {
  const th = (e.target as HTMLElement).closest("th") as HTMLElement | null;
  if (!th || !host.contains(th)) return null;
  if (th.dataset.colLock) return null;
  if (th.getBoundingClientRect().right - e.clientX > 10) return null;
  return th;
}

export function ThHint({
  children,
  hint,
  className,
}: {
  children: React.ReactNode;
  hint?: React.ReactNode;
  className?: string;
}) {
  return (
    <th className={cn("p-3 text-center", className)}>
      <div className="th-title w-full text-center">{children}</div>
      {hint ? <div className="th-hint w-full text-center">{hint}</div> : null}
    </th>
  );
}

export function WideTable({
  id,
  children,
  className,
  pager,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
  pager?: Pager<unknown>;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const top = React.useRef<HTMLDivElement>(null);
  function returnToTop() {
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView({ block: "start" });
    });
  }
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const host = node;
    applyWidths(host, readWidths(id));
    let stopDrag: (() => void) | undefined;
    function down(e: MouseEvent) {
      const th = onResizer(e, host);
      if (!th) return;
      e.preventDefault();
      e.stopPropagation();
      stopDrag?.();
      const startX = e.clientX;
      const startW = th.getBoundingClientRect().width;
      const previousCursor = document.body.style.cursor;
      const previousSelect = document.body.style.userSelect;
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      const move = (ev: MouseEvent) => setThWidth(th, startW + ev.clientX - startX);
      const cleanup = () => {
        document.body.style.cursor = previousCursor;
        document.body.style.userSelect = previousSelect;
        window.removeEventListener("mousemove", move);
        window.removeEventListener("mouseup", up);
        window.removeEventListener("blur", up);
        stopDrag = undefined;
      };
      const up = () => {
        cleanup();
        writeWidths(id, host);
      };
      stopDrag = cleanup;
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
      window.addEventListener("blur", up);
    }
    function dbl(e: MouseEvent) {
      const th = onResizer(e, host);
      if (!th) return;
      e.preventDefault();
      e.stopPropagation();
      setThWidth(th, MIN_W);
      writeWidths(id, host);
    }
    host.addEventListener("mousedown", down);
    host.addEventListener("dblclick", dbl);
    return () => {
      stopDrag?.();
      host.removeEventListener("mousedown", down);
      host.removeEventListener("dblclick", dbl);
    };
  }, [id]);
  return (
    <div className="space-y-2">
      {pager ? (
        <div ref={top} tabIndex={-1} className="scroll-mt-20 focus:outline-none" role="group" aria-label="表格上方分页">
          <PageBar size={pager.size} onSize={pager.setSize} page={pager.page} onPage={pager.setPage} pages={pager.pages} total={pager.total} />
        </div>
      ) : null}
      <p className="mb-1 hidden text-[11px] text-muted md:block">
        底部左右滑动；拖表头右边线调列宽，双击收至最窄。调完会记住。
      </p>
      <p className="mb-1 text-[11px] text-muted md:hidden">
        宽表请左右滑动。有勾选框的表：点一行是勾选，「编辑」在勾选框右边。
      </p>
      <div ref={ref} tabIndex={0} role="region" aria-label="数据表格，可左右滚动" className={cn("wide-scroll overflow-x-scroll rounded-xl border border-line bg-surface focus-visible:outline-2 focus-visible:outline-accent", className)}>
        {children}
      </div>
      {pager && pager.pages > 1 ? (
        <div role="group" aria-label="表格下方分页">
          <PageBar size={pager.size} onSize={(n) => { pager.setSize(n); returnToTop(); }}
            page={pager.page} onPage={(n) => { pager.setPage(n); returnToTop(); }} pages={pager.pages} total={pager.total} />
        </div>
      ) : null}
    </div>
  );
}
