import * as React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useApp } from "~/lib/store";
import { derivedYears } from "~/lib/dates";
import { fallbackPayYear, summarizeYear, teamRows } from "~/lib/attendance-summary";
import { overAgeLabel } from "~/lib/idcard";
import { contractPayable } from "~/lib/contracts-totals";
import { money, cn } from "~/lib/utils";
import { can, subscribePerms } from "~/lib/perms";
import { availableTeamNames } from "~/lib/teams";
import { Can, useCan } from "~/components/can";
import type { Person } from "~/lib/types";

function Home() {
  const store = useApp();
  const { year, people, attendance, payments, contracts, contractEntries, setYear } = store;
  const uiStyle = useApp((s) => s.uiStyle);
  const years = derivedYears(store);
  // 应发合计/已发/待发/代收/已录月份与考勤页年度汇总走同一个纯函数（见 lib/attendance-summary.ts）：
  // 以前这里各写一段循环，无日期旧发放的归属年份与「有内容」判定都和考勤页不同，数字会对不上。
  const fallbackYear = fallbackPayYear(store);
  const summary = React.useMemo(
    () => summarizeYear({ people, attendance, payments, year, fallbackYear }),
    [people, attendance, payments, year, fallbackYear],
  );
  const { should, paid, proxyAmt, pendingAmt, proxyCount: proxy, filledMonths: monthsFilled } = summary;
  const teams = React.useMemo(() => availableTeamNames(store.teams, people), [store.teams, people]);
  const rows = React.useMemo(() => teamRows(people, teams), [people, teams]);
  const overPeople = people.filter((p) => overAgeLabel(p.age, p.gender) === "超龄");
  const over = overPeople.length;
  const noWage = people.filter((p) => p.payType === "month" && !p.monthWage).length;
  const contractPay = contractPayable(
    contracts.filter((c) => c.year === year),
    contractEntries,
  );

  return uiStyle === "classic" ? (
    <ClassicHome
      year={year}
      years={years}
      peopleCount={people.length}
      teamCount={teams.length}
      monthsFilled={monthsFilled}
      should={should}
      ambiguousCount={summary.ambiguousCount}
      noWage={noWage}
      paid={paid}
      proxyAmt={proxyAmt}
      pendingAmt={pendingAmt}
      proxy={proxy}
      contractPay={contractPay}
      teamRows={rows}
      over={over}
      overPeople={overPeople}
      onYear={setYear}
    />
  ) : (
    <NewHome
      year={year}
      years={years}
      peopleCount={people.length}
      teamCount={teams.length}
      monthsFilled={monthsFilled}
      should={should}
      ambiguousCount={summary.ambiguousCount}
      noWage={noWage}
      paid={paid}
      proxyAmt={proxyAmt}
      pendingAmt={pendingAmt}
      proxy={proxy}
      contractPay={contractPay}
      maxTeam={Math.max(1, ...rows.map((r) => r.count))}
      teamRows={rows}
      over={over}
      overPeople={overPeople}
      onYear={setYear}
    />
  );
}

type HomeProps = {
  year: number;
  years: number[];
  peopleCount: number;
  teamCount: number;
  monthsFilled: number;
  should: number;
  noWage: number;
  ambiguousCount: number;
  paid: number;
  /** 其中代发（代收）金额：有发放日期但收款人非本人 —— 是 `paid` 的**子集**，不减已发（1.8.6） */
  proxyAmt: number;
  pendingAmt: number;
  proxy: number;
  contractPay: number;
  over: number;
  overPeople: Person[];
  teamRows: ReturnType<typeof teamRows>;
  maxTeam?: number;
  onYear: (y: number) => void;
};

/**
 * 「已发放」KPI 的副标题（1.8.6 纠正）：已发 = 所有填了发放日期的记录（按实际收款人，**含代发**）；
 * 代发只是它的子集，单列成「其中代发」；待发放单列、不算已发。不做减法，别让人对着差额找错账。
 */
function paidHint(p: HomeProps): string {
  const bits: string[] = [];
  if (p.proxyAmt) bits.push(`其中代发 ¥${money(p.proxyAmt)}（${p.proxy} 笔）`);
  else if (p.proxy) bits.push(`其中代发 ${p.proxy} 笔`);
  if (p.pendingAmt) bits.push(`待发 ¥${money(p.pendingAmt)}`);
  return bits.length ? `${bits.join(" · ")} · 含代发` : "含代发";
}

/* ＝＝ 新版（仪表盘）总览 ＝＝ */
function NewHome(p: HomeProps) {  const unavailable = p.monthsFilled < 12 ? `${12 - p.monthsFilled} 个月没录` : "全年录齐";
  const heroes = [
    { to: "/attendance", label: "📅 录入考勤", perm: "attendance.view" },
    { to: "/payments", label: "💰 新增发放", perm: "payments.view" },
    { to: "/export", label: "⬇️ 导出台账", perm: "export.use" },
  ] as const;
  return (
    <div className="space-y-5">
      <section className="hero-banner rounded-xl bg-gradient-to-r from-accent-strong via-accent to-violet-500 p-5 text-white shadow-panel">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-xl font-semibold">{p.year} 年 · 总览</h1>
            <p className="mt-1 text-sm text-white/85">
              {p.peopleCount
                ? `在册 ${p.peopleCount} 人 · ${p.teamCount} 个班组 · ${unavailable}${p.pendingAmt ? ` · 待发放 ¥${money(p.pendingAmt)}` : ""}`
                : "还没有人员。到「导入」下载模板导入吧。"}
            </p>
          </div>
          <div className="min-w-0 flex-1" />
          <div className="flex flex-wrap gap-2">
            {heroes.map((h) => (
              <Can key={h.to} perm={h.perm}>
              <Link
                to={h.to}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/15 px-3.5 text-sm text-white transition-colors hover:bg-white/25"
              >
                {h.label}
              </Link>
              </Can>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-2">
        {p.years.map((y) => (
          <button key={y} type="button" onClick={() => p.onYear(y)} className={cn("chip", y === p.year && "on")}>
            {y}年
          </button>
        ))}
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Kpi label="在册人员" value={String(p.peopleCount)} hint={`${p.teamCount} 个班组 · 各年共用`} icon="👥" tone="bg-pink-100 text-pink-600" />
        <Kpi label="已录月份" value={`${p.monthsFilled} / 12`} hint={`${p.year} 年`} icon="📆" tone="bg-cyan-100 text-cyan-600" />
        <Kpi label="应发合计" value={`¥${money(p.should)}`} hint={p.ambiguousCount ? `${p.ambiguousCount} 组同名待核对，应发暂未计入` : p.noWage ? `${p.noWage} 人未设工资` : "已按规则计算"} icon="¥" tone="bg-green-100 text-green-600" />
        <Kpi label="已发放" value={`¥${money(p.paid)}`} hint={paidHint(p)} icon="💸" tone="bg-orange-100 text-orange-600" />
        <Kpi label={`${p.year} 年应收`} value={`¥${money(p.contractPay)}`} hint="含税报量 × 合同比例" icon="📄" tone="bg-violet-100 text-violet-600" />
      </section>

      {p.pendingAmt ? (
        <p className="text-xs text-subtle">无日期的待发放记录按当前年份（{p.year}）显示，不计入「已发放」。</p>
      ) : null}

      {p.noWage > 0 ? (
        <section className="rounded-xl border border-warn-bg bg-warn-bg px-4 py-3 text-sm text-warn">
          还有 {p.noWage} 人没设工资，会算成 0。到「人员」填写，或在「设置」里批量设置。加班选按小时或按折算。
        </section>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5 shadow-panel">
          <h2 className="text-sm font-semibold">班组</h2>
          <ul className="mt-4 space-y-3">
            {p.teamRows.map((r) => (
              <li key={r.key}>
                <div className="flex items-center justify-between text-sm">
                  <span>{r.team}</span>
                  <span className="tabular-nums text-muted">{r.count} 人</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-bg-elevated">
                  <i className="block h-full rounded-full bg-accent" style={{ width: `${Math.round((r.count / (p.maxTeam || 1)) * 100)}%` }} />
                </div>
              </li>
            ))}
            {!p.teamRows.length ? <li className="text-sm text-muted">还没有班组。到「人员」创建班组，再新增人员。</li> : null}
          </ul>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5 shadow-panel lg:col-span-2">
          <h2 className="text-sm font-semibold">快捷入口</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Quick to="/people" title="人员管理" desc="增减人员、设工资规则、上传证件照" perm="people.view" />
            <Quick to="/attendance" title="月度考勤" desc="12 个月格子，点进去录入" perm="attendance.view" />
            <Quick to="/payments" title="发放记录" desc="实际收款人入账，收款人只是代收" perm="payments.view" />
            <Quick to="/contracts" title="合同管理" desc="报量、开票、收款分开记，保证金独立" perm="contracts.view" />
            <Quick to="/expenses" title="报销单" desc="未报销可勾选打印，现金不用传凭证" perm="expenses.view" />
            <Quick to="/export" title="导出" desc="按年导出整本 Excel，WPS 可打开" perm="export.use" />
          </div>
          <QuickHiddenNote />
          {p.over > 0 ? (
            <OverAges className="mt-4 rounded-lg bg-warn-bg px-3 py-2 text-xs text-warn" count={p.over} people={p.overPeople} />
          ) : null}
        </div>
      </section>
    </div>
  );
}

/* ＝＝ 经典（原版）总览 ＝＝ */
function ClassicHome(p: HomeProps) {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-medium tracking-widest text-muted">{p.year} 年</p>
        <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight">台账</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          {p.peopleCount
            ? `当前工作年 ${p.year}。人员共用；考勤、发放、合同都按年查看。要加新年到「月度考勤」里点新增年。`
            : "还没有人员。到各模块下载模板导入，或到「导入」导入整本。"}
        </p>
      </header>
      <section className="flex flex-wrap items-center gap-2">
        {p.years.map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => p.onYear(y)}
            className={`h-9 rounded-sm px-3 text-sm transition-colors duration-150 ${y === p.year ? "bg-accent text-accent-fg" : "border border-line bg-surface text-muted hover:text-ink"}`}
          >
            {y}年
          </button>
        ))}
      </section>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="在册人员" value={String(p.peopleCount)} hint={`${p.teamCount} 个班组 · 各年共用`} />
        <Stat label="已录月份" value={`${p.monthsFilled} / 12`} hint={`${p.year} 年`} />
        <Stat label="应发合计" value={`¥${money(p.should)}`} hint={p.ambiguousCount ? `${p.ambiguousCount} 组同名待核对，应发暂未计入` : p.noWage ? `${p.noWage} 人未设工资` : "已按规则计算"} />
        <Stat label="已发放" value={`¥${money(p.paid)}`} hint={paidHint(p)} />
      </section>
      {p.pendingAmt ? (
        <p className="text-xs text-subtle">无日期的待发放记录按当前年份（{p.year}）显示，不计入「已发放」。</p>
      ) : null}
      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Stat label={`${p.year} 年应收`} value={`¥${money(p.contractPay)}`} hint="含税报量 × 合同比例" />
      </section>
      {p.noWage > 0 ? (
        <div className="rounded-lg border border-line bg-warn-bg px-4 py-3 text-sm text-warn">
          还有 {p.noWage} 人没设工资，会算成 0。到「人员」填写，或在「设置」里批量设置。加班选按小时或按折算。
        </div>
      ) : null}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5 shadow-panel">
          <h2 className="text-sm font-semibold">班组</h2>
          <ul className="mt-4 space-y-2">
            {p.teamRows.map((r) => (
              <li key={r.key} className="flex items-center justify-between text-sm">
                <span>{r.team}</span>
                <span className="tabular-nums text-muted">{r.count} 人</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5 shadow-panel">
          <h2 className="text-sm font-semibold">快捷入口</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Quick to="/people" title="人员管理" desc="增减人员、设工资规则、上传证件照" perm="people.view" />
            <Quick to="/attendance" title="月度考勤" desc="12 个月格子，点进去录入" perm="attendance.view" />
            <Quick to="/payments" title="发放记录" desc="实际收款人入账，收款人只是代收" perm="payments.view" />
            <Quick to="/contracts" title="合同管理" desc="报量、开票、收款分开记，保证金独立" perm="contracts.view" />
            <Quick to="/expenses" title="报销单" desc="未报销可勾选打印，现金不用传凭证" perm="expenses.view" />
            <Quick to="/export" title="导出" desc="按年导出整本 Excel，WPS 可打开" perm="export.use" />
          </div>
          <QuickHiddenNote />
          {p.over > 0 ? <OverAges className="mt-4 text-xs text-warn" count={p.over} people={p.overPeople} /> : null}
        </div>
      </section>
    </div>
  );
}

function Kpi({ label, value, hint, icon, tone }: { label: string; value: string; hint: string; icon: string; tone: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-panel">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted">{label}</span>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full text-sm", tone)}>{icon}</span>
      </div>
      <div className="mt-2 font-display text-xl font-semibold tabular-nums tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-subtle">{hint}</div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold tabular-nums tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-subtle">{hint}</div>
    </div>
  );
}

/**
 * 首页快捷入口。只显示当前账号有权限进的模块 —— 以前对 u_hr / u_contract / u_min 也照渲染
 * 「人员管理 / 合同管理 / 导出」等入口，点进去只有一句「没有此项权限」（A 组报告第 29 项）。
 */
function Quick({ to, title, desc, perm }: { to: string; title: string; desc: string; perm: string }) {
  const ok = useCan(perm as any);
  if (!ok) return null;
  return (
    <Link
      to={to as any}
      className="rounded-xl border border-line bg-bg-elevated p-3 transition-colors duration-150 hover:border-accent hover:bg-accent-soft"
    >
      <div className="text-sm font-medium">{title}</div>
      <div className="mt-1 text-xs text-muted">{desc}</div>
    </Link>
  );
}

/** 有几个入口因为没权限被隐藏了：明确说一句，别让用户以为功能没了 */
function QuickHiddenNote() {
  const [, bump] = React.useState(0);
  React.useEffect(() => subscribePerms(() => bump((n) => n + 1)), []);
  const hidden = QUICK_PERMS.filter((p) => !can(p)).length;
  if (!hidden) return null;
  return <p className="mt-3 text-xs text-subtle">另有 {hidden} 个入口因为当前账号没有权限，已隐藏。</p>;
}

const QUICK_PERMS = ["people.view", "attendance.view", "payments.view", "contracts.view", "expenses.view", "export.use"];

function maskIdCard(id: string): string {
  const s = (id || "").trim();
  if (s.length <= 8) return s;
  return `${s.slice(0, 4)}********${s.slice(-4)}`;
}

function fmtBirthday(b: string): string {
  const s = (b || "").trim();
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return `${Number(m[1])}年${Number(m[2])}月${Number(m[3])}日`;
  return s || "—";
}

function OverAges({
  people,
  count,
  className,
}: {
  people: Person[];
  count: number;
  className?: string;
}) {
  const [show, setShow] = React.useState(false);
  if (!count) return null;
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-1 font-medium underline decoration-dotted underline-offset-2 hover:opacity-90"
      >
        超龄提醒：{count} 人（男≥55 / 女≥45）
        <span className="text-[10px]">{show ? "▲" : "▼"}</span>
      </button>
      {show ? (
        <div className="mt-2 border-t border-line pt-2">
          <div className="mb-1.5 text-xs font-semibold text-warn">超龄人员名单</div>
          <ul className="max-h-64 space-y-1 overflow-y-auto">
            {people.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {p.name}
                  {p.gender ? <span className="ml-1 text-muted">{p.gender}</span> : null}
                </span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono tabular-nums">
                  <span>{fmtBirthday(p.birthday)}</span>
                  <span>{p.idCard ? maskIdCard(p.idCard) : "—"}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export const Route = createFileRoute("/")({
  component: Home,
});
