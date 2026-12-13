import { Award, BadgeIndianRupee, Briefcase, CalendarDays, ClipboardList, FileText, GraduationCap, Megaphone } from "lucide-react";
import type { Kind } from "@/lib/types";

export const KIND_META: Record<Kind, { label: string; icon: typeof Briefcase; tone: string }> = {
  placement: { label: "Placement", icon: Briefcase, tone: "bg-primary/10 text-primary" },
  internship: { label: "Internship", icon: GraduationCap, tone: "bg-violet-500/10 text-violet-600 dark:text-violet-300" },
  exam: { label: "Exam", icon: ClipboardList, tone: "bg-soon/15 text-amber-700 dark:text-soon" },
  scholarship: { label: "Scholarship", icon: Award, tone: "bg-good/15 text-emerald-700 dark:text-good" },
  event: { label: "Event", icon: CalendarDays, tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  fee: { label: "Fee", icon: BadgeIndianRupee, tone: "bg-overdue/10 text-red-700 dark:text-overdue" },
  admin: { label: "Notice", icon: Megaphone, tone: "bg-muted text-foreground/70" },
  other: { label: "Other", icon: FileText, tone: "bg-muted text-foreground/70" },
};

export function KindPill({ kind }: { kind: Kind }) {
  const m = KIND_META[kind] ?? KIND_META.other;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${m.tone}`}>
      <m.icon className="size-3" /> {m.label}
    </span>
  );
}
