"use client";
import { CalendarClock } from "lucide-react";
import { motion } from "motion/react";
import { checkEligibility } from "@/lib/eligibility";
import { bucketOf, countdown } from "@/lib/dates";
import type { Notice, Profile } from "@/lib/types";
import { KindPill } from "./kind";
import { VerdictPill } from "./verdict";

const TONE: Record<string, string> = {
  overdue: "bg-overdue/12 text-red-700 dark:text-overdue",
  soon: "bg-soon/18 text-amber-800 dark:text-soon",
  week: "bg-primary/10 text-primary",
  later: "bg-muted text-foreground/70",
  none: "bg-muted text-muted-foreground",
  closed: "bg-muted text-muted-foreground",
};

export function NoticeCard({ n, profile, onOpen }: { n: Notice; profile: Profile | null; onOpen: () => void }) {
  const b = bucketOf(n);
  const done = n.checklist.filter((c) => c.done).length;
  const total = n.checklist.length;
  const elig = checkEligibility(n.eligibility, profile);
  return (
    <motion.button layout type="button" onClick={onOpen} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={`group w-full rounded-2xl border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_14px_30px_-22px_rgba(40,60,200,0.6)] ${b === "closed" ? "opacity-60" : ""}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <KindPill kind={n.kind} />
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONE[b]}`}>
          <CalendarClock className="size-3" />
          {n.status === "done" ? "Done" : n.status === "skipped" ? "Skipped" : countdown(n.deadline)}
        </span>
      </div>
      <h3 className="font-heading text-[16px] font-bold leading-snug tracking-tight">{n.title}</h3>
      {n.org && <p className="mt-0.5 text-xs text-muted-foreground">{n.org}</p>}
      <div className="mt-3 flex items-center justify-between gap-2">
        <VerdictPill verdict={elig.verdict} compact />
        {total > 0 && (
          <div className="ml-auto flex items-center gap-2 text-[11px] text-muted-foreground">
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(done / total) * 100}%` }} />
            </div>
            {done}/{total}
          </div>
        )}
      </div>
    </motion.button>
  );
}
