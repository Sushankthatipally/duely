"use client";
import { CalendarCheck2, ChevronLeft, ChevronRight, Coffee } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { allEvents, dayKey, type CalEvent } from "@/lib/events";
import type { Kind, Notice } from "@/lib/types";
import { KIND_META } from "./kind";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CHIP: Record<Kind, string> = {
  placement: "bg-primary/12 text-primary border-primary/50", internship: "bg-violet-500/12 text-violet-700 border-violet-500/50 dark:text-violet-300",
  exam: "bg-soon/18 text-amber-800 border-soon dark:text-soon", scholarship: "bg-good/15 text-emerald-700 border-good dark:text-good",
  event: "bg-sky-500/12 text-sky-700 border-sky-500/50 dark:text-sky-300", fee: "bg-overdue/10 text-red-700 border-overdue dark:text-overdue",
  admin: "bg-muted text-foreground/80 border-border", other: "bg-muted text-foreground/80 border-border",
};
const DOT: Record<Kind, string> = {
  placement: "bg-primary", internship: "bg-violet-500", exam: "bg-soon", scholarship: "bg-good", event: "bg-sky-500", fee: "bg-overdue", admin: "bg-muted-foreground", other: "bg-muted-foreground",
};
const shortTime = (e: CalEvent) => (e.item.time ? e.at.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).replace(":00", "").replace(" ", "").toLowerCase() : "");
const longTime = (e: CalEvent) => (e.item.time ? e.at.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }) : "All day");
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function Chip({ e, onOpen }: { e: CalEvent; onOpen: (id: number) => void }) {
  const t = shortTime(e);
  return (
    <button type="button" onClick={(ev) => { ev.stopPropagation(); onOpen(e.notice.id); }} title={`${e.item.label}: ${e.notice.title}`}
      className={`flex w-full items-center gap-1 rounded-md border-l-[3px] px-1.5 py-[3px] text-left text-[11px] font-medium leading-tight transition hover:brightness-95 ${CHIP[e.notice.kind]} ${e.notice.status === "done" ? "line-through opacity-55" : ""}`}>
      {t && <span className="shrink-0 font-mono text-[10px] opacity-75">{t}</span>}
      <span className="truncate">{e.item.label}</span>
    </button>
  );
}

export function CalendarView({ notices, onOpen }: { notices: Notice[]; onOpen: (id: number) => void }) {
  const today = dayKey(new Date());
  const [now] = useState(() => Date.now());
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(today);
  const events = useMemo(() => allEvents(notices), [notices]);
  const byDay = useMemo(() => {
    const m = new Map<string, CalEvent[]>();
    for (const e of events) m.set(e.day, [...(m.get(e.day) ?? []), e]);
    return m;
  }, [events]);
  const cells = useMemo(() => {
    const offset = (cursor.getDay() + 6) % 7;
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1 - offset);
    const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    // Drop a trailing week that belongs entirely to the next month.
    return days.slice(35).every((d) => d.getMonth() !== cursor.getMonth()) ? days.slice(0, 35) : days;
  }, [cursor]);

  const monthPrefix = ymd(cursor).slice(0, 7);
  const monthEvents = events.filter((e) => e.day.startsWith(monthPrefix));
  const kindsShown = [...new Set(monthEvents.map((e) => e.notice.kind))];
  const dayEvents = byDay.get(selected) ?? [];
  const upcoming = events.filter((e) => e.at.getTime() >= now && e.at.getTime() - now < 14 * 86400e3 && e.notice.status !== "done");
  const [showAll, setShowAll] = useState(false);
  const sel = new Date(selected + "T12:00:00");

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="overflow-hidden rounded-3xl border bg-card shadow-[0_18px_40px_-32px_rgba(20,20,60,0.5)]">
        <div className="flex flex-wrap items-end justify-between gap-3 px-4 pb-3 pt-4 sm:px-5 sm:pt-5">
          <div>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
              {cursor.toLocaleDateString("en-IN", { month: "long" })} <span className="text-muted-foreground/70">{cursor.getFullYear()}</span>
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {monthEvents.length} {monthEvents.length === 1 ? "date" : "dates"} · {monthEvents.filter((e) => e.item.kind === "deadline").length} deadlines this month
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-full border bg-background/60 p-1">
            <Button variant="ghost" size="icon" className="size-8 rounded-full" aria-label="Previous month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}><ChevronLeft /></Button>
            <Button variant="ghost" size="sm" className="h-8 rounded-full px-3" onClick={() => { const d = new Date(); setCursor(new Date(d.getFullYear(), d.getMonth(), 1)); setSelected(today); }}>Today</Button>
            <Button variant="ghost" size="icon" className="size-8 rounded-full" aria-label="Next month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}><ChevronRight /></Button>
          </div>
        </div>
        {kindsShown.length > 0 && (
          <div className="flex flex-wrap gap-3 px-5 pb-3 text-[11px] text-muted-foreground">
            {kindsShown.map((k) => <span key={k} className="inline-flex items-center gap-1.5"><span className={`size-2 rounded-full ${DOT[k]}`} />{KIND_META[k].label}</span>)}
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-[3px] rounded bg-overdue" />Deadline</span>
          </div>
        )}
        <div className="grid grid-cols-7 border-y bg-muted/40 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {WEEKDAYS.map((w, i) => <div key={w} className={`py-2 ${i >= 5 ? "text-muted-foreground/70" : ""}`}>{w}</div>)}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((d, i) => {
            const k = ymd(d);
            const evs = byDay.get(k) ?? [];
            const inMonth = d.getMonth() === cursor.getMonth();
            const isToday = k === today;
            const isSel = k === selected;
            const past = k < today;
            const weekend = i % 7 >= 5;
            return (
              <div key={k} role="button" tabIndex={0} onClick={() => setSelected(k)} onKeyDown={(e) => e.key === "Enter" && setSelected(k)}
                className={`group relative min-h-[64px] min-w-0 cursor-pointer border-b border-r p-1 sm:min-h-[104px] sm:p-1.5 outline-none transition-colors ${i % 7 === 6 ? "border-r-0" : ""} ${weekend ? "bg-muted/25" : ""} ${inMonth ? "" : "bg-muted/45"} ${isSel ? "bg-accent/70 shadow-[inset_0_0_0_2px_var(--primary)]" : "hover:bg-accent/35"}`}>
                <div className="mb-1 flex items-center justify-between px-0.5">
                  <span className={`mx-auto grid size-7 place-items-center rounded-full text-[13px] font-semibold sm:mx-0 ${isToday ? "bg-primary text-primary-foreground shadow-sm" : !inMonth ? "text-muted-foreground/50" : past ? "text-muted-foreground" : ""}`}>{d.getDate()}</span>
                  {evs.length > 3 && <span className="hidden rounded-full bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground sm:inline">+{evs.length - 3}</span>}
                </div>
                <div className={`hidden space-y-[3px] sm:block ${past && !isToday ? "opacity-60" : ""}`}>{evs.slice(0, 3).map((e) => <Chip key={e.key} e={e} onOpen={onOpen} />)}</div>
                <div className={`flex flex-wrap justify-center gap-1 sm:hidden ${past && !isToday ? "opacity-60" : ""}`}>{evs.slice(0, 4).map((e) => <span key={e.key} className={`size-1.5 rounded-full ${DOT[e.notice.kind]}`} />)}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-5">
        <div className="rounded-3xl border bg-card p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <div className="text-center leading-none">
                <div className="text-[10px] font-semibold uppercase opacity-80">{sel.toLocaleDateString("en-IN", { month: "short" })}</div>
                <div className="font-heading text-2xl font-extrabold">{sel.getDate()}</div>
              </div>
            </div>
            <div>
              <p className="font-heading text-lg font-bold leading-tight">{sel.toLocaleDateString("en-IN", { weekday: "long" })}</p>
              <p className="text-xs text-muted-foreground">{selected === today ? "Today" : dayEvents.length ? `${dayEvents.length} on this day` : "Nothing planned"}</p>
            </div>
          </div>
          {dayEvents.length === 0 ? (
            <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-5 text-sm text-muted-foreground"><Coffee className="size-5" /> A free day. Nothing due.</div>
          ) : (
            <ol className="space-y-2">
              {dayEvents.map((e) => (
                <li key={e.key}>
                  <button type="button" onClick={() => onOpen(e.notice.id)}
                    className={`w-full rounded-2xl border-l-4 bg-background/60 px-3.5 py-2.5 text-left transition hover:bg-muted ${CHIP[e.notice.kind].split(" ").filter((c) => c.startsWith("border-")).join(" ")}`}>
                    <span className="flex items-center justify-between gap-2 text-[11px] font-semibold text-muted-foreground"><span>{longTime(e)}</span>{e.item.kind === "deadline" && <span className="text-red-600 dark:text-overdue">Deadline</span>}</span>
                    <span className="mt-0.5 block text-sm font-semibold">{e.item.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{e.notice.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="rounded-3xl border bg-card p-5">
          <h3 className="mb-3 flex items-center gap-2 font-heading text-sm font-bold"><CalendarCheck2 className="size-4 text-primary" /> Next 14 days</h3>
          {upcoming.length === 0 ? <p className="text-sm text-muted-foreground">Nothing coming up.</p> : (
            <ul className="space-y-0.5">
              {(showAll ? upcoming : upcoming.slice(0, 6)).map((e) => (
                <li key={e.key}>
                  <button type="button" onClick={() => { setSelected(e.day); onOpen(e.notice.id); }} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-muted">
                    <span className="w-10 shrink-0 text-center leading-tight">
                      <span className="block text-[10px] font-semibold uppercase text-muted-foreground">{e.at.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short" })}</span>
                      <span className="block font-heading text-lg font-bold">{e.at.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric" })}</span>
                    </span>
                    <span className={`h-9 w-[3px] shrink-0 rounded-full ${DOT[e.notice.kind]}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{e.item.label}</span>
                      <span className="block truncate text-xs text-muted-foreground">{e.notice.title}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{longTime(e)}</span>
                  </button>
                </li>
              ))}
              {upcoming.length > 6 && (
                <li><button type="button" onClick={() => setShowAll((v) => !v)} className="mt-1 w-full rounded-xl py-2 text-xs font-semibold text-primary hover:bg-muted">{showAll ? "Show less" : `Show all ${upcoming.length}`}</button></li>
              )}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
