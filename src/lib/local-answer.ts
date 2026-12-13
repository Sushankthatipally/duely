import { checkEligibility } from "./eligibility";
import { formatWhen } from "./dates";
import { allEvents, dayKey } from "./events";
import type { Notice, Profile } from "./types";

const open = (ns: Notice[]) => ns.filter((n) => n.status !== "done" && n.status !== "skipped");
const short = (d: Date) => d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" });

/** True when the question is one the board can answer without AI. */
export function isCommonQuestion(q: string): boolean {
  return /eligib|qualif|can i apply|document|keep ready|carry|bring|overdue|missed|late|first|priorit|should i do|today|tomorrow|this week|next week|this month|due|deadline|upcoming/i.test(q);
}

/** Answers the common questions straight from the board, with no AI call. Used when the model is unavailable. */
export function localAnswer(q: string, notices: Notice[], profile: Profile | null): string {
  const s = q.toLowerCase();
  const now = Date.now();
  const live = open(notices);
  const ev = allEvents(live).filter((e) => e.at.getTime() >= now);
  const list = (xs: typeof ev, empty: string) => (xs.length ? xs.slice(0, 8).map((e) => `• ${short(e.at)}: ${e.item.label} (${e.notice.title})`).join("\n") : empty);

  // A notice named in the question gets its own summary.
  const named = notices.find((n) => s.length > 3 && [n.title, n.org ?? ""].some((t) => t && t.toLowerCase().split(/[^a-z0-9]+/).some((w) => w.length > 4 && s.includes(w))));

  if (/eligib|qualif|can i apply/.test(s)) {
    const rows = live.filter((n) => ["placement", "internship", "scholarship"].includes(n.kind)).map((n) => ({ n, v: checkEligibility(n.eligibility, profile) }));
    if (!rows.length) return "There are no drives or scholarships on your board yet.";
    const label = { eligible: "eligible", check: "check yourself", not_eligible: "not eligible", unknown: "no criteria given" } as const;
    return rows.map(({ n, v }) => `• ${n.title}: ${label[v.verdict]}${v.verdict === "not_eligible" ? `. ${v.reasons.filter((r) => /below|not |over|needs/i.test(r))[0] ?? ""}` : ""}`).join("\n")
      + (profile?.cgpa == null ? "\n\nAdd your CGPA, branch and batch in Profile so I can check properly." : "");
  }
  if (/document|keep ready|carry|bring|papers/.test(s)) {
    const docs = live.filter((n) => n.documents.length);
    if (!docs.length) return "None of your open notices list documents.";
    return docs.map((n) => `${n.title}:\n${n.documents.map((d) => `  • ${d}`).join("\n")}`).join("\n\n");
  }
  if (/overdue|missed|late/.test(s)) {
    const late = allEvents(live).filter((e) => e.item.kind === "deadline" && e.at.getTime() < now);
    return late.length ? `These deadlines have passed:\n${late.map((e) => `• ${e.item.label} (${e.notice.title}), ${short(e.at)}`).join("\n")}` : "Nothing overdue. Well done.";
  }
  if (/first|start|priorit|should i do|next|now/.test(s)) {
    const steps = live.filter((n) => n.deadline).sort((a, b) => +new Date(a.deadline!) - +new Date(b.deadline!))
      .flatMap((n) => n.checklist.filter((c) => !c.done).slice(0, 1).map((c) => `• ${c.text} (${n.title}, due ${short(new Date(n.deadline!))})`));
    return steps.length ? `Start with these, most urgent first:\n${steps.slice(0, 4).join("\n")}` : "No pending steps. You're all caught up.";
  }
  if (/today/.test(s)) return list(ev.filter((e) => e.day === dayKey(new Date())), "Nothing due today.");
  if (/tomorrow/.test(s)) return list(ev.filter((e) => e.day === dayKey(new Date(now + 86400e3))), "Nothing due tomorrow.");
  if (/month/.test(s)) return list(ev.filter((e) => e.at.getTime() - now < 31 * 86400e3), "Nothing in the next month.");
  if (named) {
    const pending = named.checklist.filter((c) => !c.done).map((c) => c.text);
    return [`${named.title}${named.compensation ? ` (${named.compensation})` : ""}`, named.summary,
      named.timeline.length ? named.timeline.map((t) => `• ${t.label}: ${formatWhen(t)}`).join("\n") : "",
      pending.length ? `Still to do: ${pending.join("; ")}.` : "All steps done."].filter(Boolean).join("\n");
  }
  if (/week|due|deadline|upcoming|coming|soon|when/.test(s)) return list(ev.filter((e) => e.at.getTime() - now < 7 * 86400e3), "Nothing due in the next 7 days.");
  const next = ev[0];
  return `You have ${live.length} open ${live.length === 1 ? "notice" : "notices"}.${next ? ` Next up: ${next.item.label} (${next.notice.title}) on ${short(next.at)}.` : ""}\nTry asking what's due this week, which drives you're eligible for, or what documents to keep ready.`;
}
