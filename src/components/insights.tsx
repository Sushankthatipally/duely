"use client";
import { CalendarClock, CheckCircle2, Flame, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { checkEligibility } from "@/lib/eligibility";
import { allEvents } from "@/lib/events";
import type { Notice, Profile } from "@/lib/types";
import { KIND_META } from "./kind";

const WEEK = 7 * 86400e3;

function Ring({ value }: { value: number }) {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 80 80" className="size-24 -rotate-90" role="img" aria-label={`${Math.round(value * 100)}% of steps done`}>
      <circle cx="40" cy="40" r={r} fill="none" strokeWidth="8" className="stroke-muted" />
      <circle cx="40" cy="40" r={r} fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-primary transition-all duration-700"
        strokeDasharray={c} strokeDashoffset={c * (1 - value)} />
    </svg>
  );
}

export function Insights({ notices, profile, onOpen }: { notices: Notice[]; profile: Profile | null; onOpen: (id: number) => void }) {
  const [now] = useState(() => Date.now());
  const data = useMemo(() => {
    const live = notices.filter((n) => n.status !== "skipped");
    const steps = live.flatMap((n) => n.checklist);
    const doneSteps = steps.filter((c) => c.done).length;
    const ev = allEvents(live).filter((e) => e.notice.status !== "done");
    // Monday of this week, local time.
    const d = new Date(now); const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime();
    const weeks = Array.from({ length: 6 }, (_, i) => {
      const from = monday + i * WEEK, to = from + WEEK;
      const items = ev.filter((e) => e.at.getTime() >= from && e.at.getTime() < to);
      return { label: i === 0 ? "This wk" : i === 1 ? "Next wk" : new Date(from).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), total: items.length, deadlines: items.filter((e) => e.item.kind === "deadline").length };
    });
    const kinds = Object.entries(live.reduce<Record<string, number>>((m, n) => ({ ...m, [n.kind]: (m[n.kind] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
    const verdicts = { eligible: 0, check: 0, not_eligible: 0 };
    for (const n of live.filter((x) => x.kind === "placement" || x.kind === "internship" || x.kind === "scholarship")) {
      const v = checkEligibility(n.eligibility, profile).verdict;
      if (v in verdicts) verdicts[v as keyof typeof verdicts]++;
    }
    const byDay = new Map<string, typeof ev>();
    for (const e of ev.filter((x) => x.at.getTime() >= now)) byDay.set(e.day, [...(byDay.get(e.day) ?? []), e]);
    const busiest = [...byDay.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))[0];
    const missed = ev.filter((e) => e.item.kind === "deadline" && e.at.getTime() < now).length;
    return { steps: steps.length, doneSteps, weeks, kinds, verdicts, busiest, missed, done: notices.filter((n) => n.status === "done").length };
  }, [notices, profile, now]);

  const pct = data.steps ? data.doneSteps / data.steps : 0;
  const maxWeek = Math.max(1, ...data.weeks.map((w) => w.total));
  const maxKind = Math.max(1, ...data.kinds.map(([, v]) => v));

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card title="Progress" icon={<CheckCircle2 className="size-4 text-primary" />}>
        <div className="flex items-center gap-5">
          <div className="relative grid place-items-center">
            <Ring value={pct} />
            <span className="absolute font-heading text-xl font-extrabold">{Math.round(pct * 100)}%</span>
          </div>
          <dl className="space-y-1.5 text-sm">
            <div><dt className="inline text-muted-foreground">Steps done: </dt><dd className="inline font-semibold">{data.doneSteps} of {data.steps}</dd></div>
            <div><dt className="inline text-muted-foreground">Notices finished: </dt><dd className="inline font-semibold">{data.done}</dd></div>
            <div><dt className="inline text-muted-foreground">Deadlines missed: </dt><dd className={`inline font-semibold ${data.missed ? "text-red-600 dark:text-overdue" : ""}`}>{data.missed}</dd></div>
          </dl>
        </div>
      </Card>

      <Card title="Busiest day ahead" icon={<Flame className="size-4 text-soon" />}>
        {data.busiest ? (
          <div>
            <p className="font-heading text-2xl font-extrabold">{new Date(data.busiest[0] + "T12:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}</p>
            <p className="mb-2 text-sm text-muted-foreground">{data.busiest[1].length} {data.busiest[1].length === 1 ? "thing" : "things"} on this day. Plan around it.</p>
            <ul className="space-y-1">
              {data.busiest[1].slice(0, 3).map((e) => (
                <li key={e.key}><button type="button" onClick={() => onOpen(e.notice.id)} className="block w-full truncate text-left text-sm hover:text-primary">· {e.item.label} <span className="text-muted-foreground">({e.notice.title})</span></button></li>
              ))}
            </ul>
          </div>
        ) : <p className="text-sm text-muted-foreground">Nothing coming up.</p>}
      </Card>

      <Card title="Load over the next 6 weeks" icon={<CalendarClock className="size-4 text-primary" />}>
        <div className="flex h-40 items-end gap-2 border-b pb-0">
          {data.weeks.map((w) => (
            <div key={w.label} className="group relative flex h-full flex-1 flex-col items-center justify-end" title={`${w.label}: ${w.total} dates, ${w.deadlines} deadlines`}>
              {w.total > 0 && <span className="mb-1 text-xs font-semibold">{w.total}</span>}
              <div className="w-full max-w-10 rounded-t-[4px] bg-primary/85 transition-all group-hover:bg-primary" style={{ height: `${(w.total / maxWeek) * 100}%`, minHeight: w.total ? 4 : 0 }} />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-2">{data.weeks.map((w) => <span key={w.label} className="flex-1 text-center text-[10.5px] text-muted-foreground">{w.label}</span>)}</div>
      </Card>

      <Card title="Eligibility for drives and scholarships" icon={<ShieldCheck className="size-4 text-good" />}>
        {data.verdicts.eligible + data.verdicts.check + data.verdicts.not_eligible === 0 ? (
          <p className="text-sm text-muted-foreground">Add a placement or scholarship notice to see this.</p>
        ) : (
          <div className="space-y-2.5">
            {([["eligible", "You're eligible", "bg-good"], ["check", "Check yourself", "bg-soon"], ["not_eligible", "Not eligible", "bg-overdue"]] as const).map(([k, label, color]) => {
              const v = data.verdicts[k]; const total = data.verdicts.eligible + data.verdicts.check + data.verdicts.not_eligible;
              return (
                <div key={k}>
                  <div className="mb-1 flex justify-between text-sm"><span>{label}</span><span className="font-semibold">{v}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${color}`} style={{ width: `${(v / total) * 100}%` }} /></div>
                </div>
              );
            })}
            {!profile?.cgpa && <p className="text-xs text-muted-foreground">Fill your profile so duely can check CGPA, branch and batch for you.</p>}
          </div>
        )}
      </Card>

      <Card title="What's on your board" className="md:col-span-2">
        <div className="grid gap-2 sm:grid-cols-2">
          {data.kinds.map(([k, v]) => {
            const M = KIND_META[k as keyof typeof KIND_META];
            return (
              <div key={k} className="flex items-center gap-3">
                <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${M.tone}`}><M.icon className="size-3.5" /></span>
                <span className="w-24 shrink-0 text-sm">{M.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary/80" style={{ width: `${(v / maxKind) * 100}%` }} /></div>
                <span className="w-5 text-right text-sm font-semibold">{v}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function Card({ title, icon, children, className = "" }: { title: string; icon?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 rounded-3xl border bg-card p-5 ${className}`}>
      <h3 className="mb-4 flex items-center gap-2 font-heading text-sm font-bold">{icon}{title}</h3>
      {children}
    </div>
  );
}
