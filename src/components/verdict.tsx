import { CircleCheck, CircleHelp, CircleX } from "lucide-react";
import type { Verdict } from "@/lib/eligibility";

const META: Record<Verdict, { label: string; cls: string; icon: typeof CircleCheck } | null> = {
  eligible: { label: "You're eligible", cls: "bg-good/15 text-emerald-700 dark:text-good", icon: CircleCheck },
  not_eligible: { label: "Not eligible", cls: "bg-overdue/10 text-red-700 dark:text-overdue", icon: CircleX },
  check: { label: "Check eligibility", cls: "bg-soon/15 text-amber-700 dark:text-soon", icon: CircleHelp },
  unknown: null,
};

export function VerdictPill({ verdict, compact = false }: { verdict: Verdict; compact?: boolean }) {
  const m = META[verdict];
  if (!m) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${m.cls}`}>
      <m.icon className="size-3" /> {compact ? m.label.replace("You're ", "") : m.label}
    </span>
  );
}
