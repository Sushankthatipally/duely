import { checkEligibility } from "./eligibility";
import { formatWhen } from "./dates";
import type { Notice, Profile } from "./types";

/** A plain text version of a notice, ready for WhatsApp or a note. */
export function shareText(n: Notice): string {
  const lines = [`*${n.title}*`];
  if (n.org) lines.push(n.org);
  if (n.compensation) lines.push(n.compensation);
  if (n.summary) lines.push("", n.summary);
  if (n.timeline.length) lines.push("", ...n.timeline.map((t) => `- ${t.label}: ${formatWhen(t)}`));
  const pending = n.checklist.filter((c) => !c.done);
  if (pending.length) lines.push("", "To do:", ...pending.map((c) => `- ${c.text}`));
  if (n.links[0]) lines.push("", n.links[0].url);
  lines.push("", "Organised with duely");
  return lines.join("\n");
}

/** A compact text view of the whole board for the assistant. */
export function boardDigest(notices: Notice[], profile: Profile | null): string {
  const today = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" });
  const me = profile ? `Student: ${profile.branch ?? "?"} branch, ${profile.grad_year ?? "?"} batch, CGPA ${profile.cgpa ?? "?"}, ${profile.backlogs} backlogs.` : "Student profile not filled.";
  const items = notices.map((n) => {
    const e = checkEligibility(n.eligibility, profile);
    return [
      `## ${n.title} (${n.kind}, status: ${n.status})`,
      n.org && `From: ${n.org}`,
      n.compensation && `Pay or amount: ${n.compensation}`,
      n.summary,
      ...n.timeline.map((t) => `- ${t.label}: ${formatWhen(t)}`),
      e.verdict !== "unknown" && `Eligibility: ${e.verdict.replace("_", " ")}. ${e.reasons.join(" ")}`,
      n.checklist.length && `Steps: ${n.checklist.map((c) => (c.done ? "[done] " : "[ ] ") + c.text).join("; ")}`,
    ].filter(Boolean).join("\n");
  });
  return [`Today: ${today}`, me, "", ...items].join("\n\n").slice(0, 29_000);
}
