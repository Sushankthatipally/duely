import type { Notice, TimelineItem } from "./types";

const IST = "+05:30";

/** A timeline item as an absolute instant. A date with no time counts as the end of that day. */
export function itemInstant(t: Pick<TimelineItem, "date" | "time">): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t.date)) return null;
  const time = t.time && /^\d{1,2}:\d{2}$/.test(t.time) ? t.time.padStart(5, "0") : "23:59";
  const d = new Date(`${t.date}T${time}:00${IST}`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** The date that matters most: the first deadline still ahead, else the first item still ahead, else the last item. */
export function mainDeadline(timeline: TimelineItem[]): Date | null {
  const items = timeline.map((t) => ({ t, at: itemInstant(t) })).filter((x): x is { t: TimelineItem; at: Date } => !!x.at);
  if (!items.length) return null;
  const now = Date.now();
  const ahead = items.filter((x) => x.at.getTime() >= now).sort((a, b) => a.at.getTime() - b.at.getTime());
  return (ahead.find((x) => x.t.kind === "deadline") ?? ahead[0] ?? items.sort((a, b) => b.at.getTime() - a.at.getTime())[0]).at;
}

export type Bucket = "overdue" | "soon" | "week" | "later" | "none" | "closed";
export const BUCKETS: { id: Bucket; label: string; hint: string }[] = [
  { id: "overdue", label: "Overdue", hint: "The date has passed and it isn't done" },
  { id: "soon", label: "Next 48 hours", hint: "Do these first" },
  { id: "week", label: "This week", hint: "Within 7 days" },
  { id: "later", label: "Later", hint: "More than a week away" },
  { id: "none", label: "No date", hint: "No deadline found" },
  { id: "closed", label: "Done or skipped", hint: "" },
];

export function bucketOf(n: Pick<Notice, "deadline" | "status">): Bucket {
  if (n.status === "done" || n.status === "skipped") return "closed";
  if (!n.deadline) return "none";
  const ms = new Date(n.deadline).getTime() - Date.now();
  if (ms < 0) return "overdue";
  if (ms < 48 * 3600e3) return "soon";
  if (ms < 7 * 24 * 3600e3) return "week";
  return "later";
}

export function countdown(iso: string | null): string {
  if (!iso) return "No date";
  const ms = new Date(iso).getTime() - Date.now();
  const abs = Math.abs(ms);
  const h = Math.round(abs / 3600e3);
  const d = Math.round(abs / 86400e3);
  const span = abs < 3600e3 ? `${Math.max(1, Math.round(abs / 60e3))} min` : h < 48 ? `${h} h` : `${d} days`;
  return ms < 0 ? `${span} ago` : `in ${span}`;
}

export function formatWhen(t: Pick<TimelineItem, "date" | "time">): string {
  const at = itemInstant(t);
  if (!at) return t.date;
  const day = at.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", year: "numeric" });
  return t.time ? `${day}, ${at.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" })}` : day;
}
