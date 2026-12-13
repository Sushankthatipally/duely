"use client";
import { useState } from "react";
import { CalendarPlus, ExternalLink, FileCheck2, Link2, MapPin, TriangleAlert, Wallet } from "lucide-react";
import { checkEligibility } from "@/lib/eligibility";
import { formatWhen, itemInstant } from "@/lib/dates";
import { googleCalendarUrl } from "@/lib/calendar";
import type { Notice, Profile } from "@/lib/types";
import { VerdictPill } from "./verdict";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{title}</h4>
    {children}
  </section>
);

/** The body shared by the preview (before saving) and the detail view (after). */
export function NoticeBody({ n, profile, onToggleStep }: { n: Notice; profile: Profile | null; onToggleStep?: (i: number) => void }) {
  const elig = checkEligibility(n.eligibility, profile);
  const [now] = useState(() => Date.now());
  return (
    <div className="space-y-6">
      {n.summary && <p className="text-[15px] leading-relaxed">{n.summary}</p>}

      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
        {n.compensation && <span className="inline-flex items-center gap-1.5"><Wallet className="size-4" />{n.compensation}</span>}
        {n.location && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{n.location}</span>}
      </div>

      {n.timeline.length > 0 && (
        <Section title="Dates">
          <ol className="relative space-y-3 border-l pl-4">
            {n.timeline.map((t, i) => {
              const at = itemInstant(t);
              const past = at ? at.getTime() < now : false;
              const gcal = googleCalendarUrl(n, t);
              return (
                <li key={i} className={past ? "opacity-50" : ""}>
                  <span className={`absolute -left-[5px] mt-1.5 size-2.5 rounded-full border-2 border-card ${t.kind === "deadline" ? "bg-overdue" : "bg-primary"}`} />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-medium">{t.label}</span>
                    {gcal && !past && (
                      <a href={gcal} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline">
                        <CalendarPlus className="size-3" /> Google Calendar
                      </a>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">{formatWhen(t)}</div>
                </li>
              );
            })}
          </ol>
        </Section>
      )}

      {elig.verdict !== "unknown" && (
        <Section title="Eligibility">
          <div className="space-y-2 rounded-2xl border bg-background/50 p-3.5">
            <VerdictPill verdict={elig.verdict} />
            <ul className="space-y-1 text-sm">
              {elig.reasons.map((r, i) => <li key={i} className="text-foreground/85">{r}</li>)}
            </ul>
          </div>
        </Section>
      )}

      {n.checklist.length > 0 && (
        <Section title="To do">
          <ul className="space-y-1.5">
            {n.checklist.map((c, i) => (
              <li key={i}>
                <label className={`flex cursor-pointer items-start gap-2.5 rounded-xl px-2 py-1.5 text-sm hover:bg-muted ${onToggleStep ? "" : "pointer-events-none"}`}>
                  <input type="checkbox" checked={c.done} onChange={() => onToggleStep?.(i)} disabled={!onToggleStep} className="mt-0.5 size-4 accent-[var(--primary)]" />
                  <span className={c.done ? "text-muted-foreground line-through" : ""}>{c.text}</span>
                </label>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {n.documents.length > 0 && (
        <Section title="Keep ready">
          <ul className="flex flex-wrap gap-1.5">
            {n.documents.map((d, i) => (
              <li key={i} className="inline-flex items-center gap-1 rounded-full border bg-background/60 px-2.5 py-1 text-xs"><FileCheck2 className="size-3 text-primary" />{d}</li>
            ))}
          </ul>
        </Section>
      )}

      {n.links.length > 0 && (
        <Section title="Links">
          <ul className="space-y-1">
            {n.links.map((l, i) => (
              <li key={i}>
                <a href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
                  <Link2 className="size-3.5" />{l.label || l.url}<ExternalLink className="size-3" />
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {n.notes.length > 0 && (
        <Section title="Double check">
          <ul className="space-y-1.5">
            {n.notes.map((x, i) => <li key={i} className="flex gap-2 text-sm text-amber-800 dark:text-soon"><TriangleAlert className="mt-0.5 size-4 shrink-0" />{x}</li>)}
          </ul>
        </Section>
      )}
    </div>
  );
}
