import { itemInstant } from "./dates";
import type { Notice, TimelineItem } from "./types";

export interface CalEvent { key: string; at: Date; day: string; item: TimelineItem; notice: Notice }

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/** Every dated item across all notices that are still open (skipped ones are left out). */
export function allEvents(notices: Notice[]): CalEvent[] {
  const out: CalEvent[] = [];
  for (const n of notices) {
    if (n.status === "skipped") continue;
    n.timeline.forEach((t, i) => {
      const at = itemInstant(t);
      if (at) out.push({ key: `${n.id}-${i}`, at, day: dayKey(at), item: t, notice: n });
    });
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}

export { dayKey };

/** What the bell shows: overdue deadlines on open notices, then anything in the next 48 hours. */
export function alerts(notices: Notice[]) {
  const now = Date.now();
  const ev = allEvents(notices.filter((n) => n.status !== "done"));
  const overdue = ev.filter((e) => e.item.kind === "deadline" && e.at.getTime() < now && now - e.at.getTime() < 7 * 86400e3);
  const soon = ev.filter((e) => e.at.getTime() >= now && e.at.getTime() - now < 48 * 3600e3);
  return { overdue, soon, count: overdue.length + soon.length };
}
