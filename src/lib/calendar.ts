import { itemInstant } from "./dates";
import type { Notice, TimelineItem } from "./types";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => "\\" + m).replace(/\n/g, "\\n");

/** An .ics file with one event per dated item, each with a reminder the day before. */
export function toIcs(n: Notice | Notice[]): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//duely//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:duely"];
  for (const one of Array.isArray(n) ? n : [n]) addEvents(lines, one);
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function addEvents(lines: string[], n: Notice) {
  n.timeline.forEach((t, i) => {
    const at = itemInstant(t);
    if (!at) return;
    const end = new Date(at.getTime() + 30 * 60e3);
    lines.push(
      "BEGIN:VEVENT",
      `UID:duely-${n.id}-${i}@duely`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(at)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(`${t.label}: ${n.title}`)}`,
      `DESCRIPTION:${esc([n.summary ?? "", ...n.checklist.filter((c) => !c.done).map((c) => "- " + c.text)].join("\n"))}`,
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${esc(t.label)} tomorrow`, "END:VALARM",
      "END:VEVENT",
    );
  });
}

export function googleCalendarUrl(n: Notice, t: TimelineItem): string | null {
  const at = itemInstant(t);
  if (!at) return null;
  const end = new Date(at.getTime() + 30 * 60e3);
  const p = new URLSearchParams({ action: "TEMPLATE", text: `${t.label}: ${n.title}`, dates: `${stamp(at)}/${stamp(end)}`, details: n.summary ?? "" });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function downloadIcs(n: Notice | Notice[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([toIcs(n)], { type: "text/calendar" }));
  a.download = Array.isArray(n) ? "duely-all-dates.ics" : `${n.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50) || "notice"}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}
