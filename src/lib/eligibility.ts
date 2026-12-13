import type { Eligibility, Profile } from "./types";

export type Verdict = "eligible" | "not_eligible" | "check" | "unknown";
export interface EligibilityResult { verdict: Verdict; reasons: string[] }

// Common Indian branch names and their short forms, so "CSE" matches "Computer Science and Engineering".
const ALIASES: Record<string, string[]> = {
  cse: ["computer science", "cse", "cs", "computer science and engineering", "computer engineering"],
  it: ["information technology", "it"],
  ece: ["electronics and communication", "ece", "electronics & communication", "ec"],
  eee: ["electrical and electronics", "eee", "electrical & electronics", "electrical"],
  mech: ["mechanical", "mech", "me"],
  civil: ["civil", "ce"],
  aiml: ["artificial intelligence", "ai&ml", "aiml", "ai and ml", "ai & ml", "machine learning"],
  ds: ["data science", "ds", "cse (data science)", "csd"],
  chem: ["chemical", "che"],
};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9&]+/g, " ").trim();
function family(branch: string): string | null {
  const b = norm(branch);
  for (const [k, names] of Object.entries(ALIASES)) if (names.some((n) => b === n || b.includes(n))) return k;
  return null;
}
const ALL = /\b(all|any)\b.*\b(branch|branches|stream|streams|department|departments)\b|^all$/i;

/** Checks the student's profile against the criteria the AI found. Pure code, so the answer is explainable. */
export function checkEligibility(e: Partial<Eligibility> | undefined, p: Profile | null): EligibilityResult {
  if (!e) return { verdict: "unknown", reasons: [] };
  const reasons: string[] = [];
  let fail = false;
  let unsure = false;

  if (e.minCgpa != null) {
    if (p?.cgpa == null) { unsure = true; reasons.push(`Needs a CGPA of ${e.minCgpa}. Add yours in your profile.`); }
    else if (Number(p.cgpa) < e.minCgpa) { fail = true; reasons.push(`Needs a CGPA of ${e.minCgpa}; yours is ${p.cgpa}.`); }
    else reasons.push(`CGPA ${p.cgpa} meets the ${e.minCgpa} cut-off.`);
  }
  if (e.maxBacklogs != null) {
    if (!p) unsure = true;
    else if (p.backlogs > e.maxBacklogs) { fail = true; reasons.push(`Allows ${e.maxBacklogs} active backlogs; you have ${p.backlogs}.`); }
    else reasons.push(e.maxBacklogs === 0 ? "No active backlogs: you're clear." : `Up to ${e.maxBacklogs} backlogs allowed.`);
  }
  if (e.branches?.length && !e.branches.some((b) => ALL.test(b))) {
    if (!p?.branch) { unsure = true; reasons.push(`Open to ${e.branches.join(", ")}. Add your branch in your profile.`); }
    else {
      const mine = family(p.branch);
      const ok = e.branches.some((b) => (mine && family(b) === mine) || norm(b) === norm(p.branch!));
      if (ok) reasons.push(`Your branch (${p.branch}) is eligible.`);
      else { fail = true; reasons.push(`Open to ${e.branches.join(", ")}; your branch is ${p.branch}.`); }
    }
  }
  if (e.gradYears?.length) {
    if (!p?.grad_year) { unsure = true; reasons.push(`For the ${e.gradYears.join(", ")} batch. Add your graduation year.`); }
    else if (!e.gradYears.includes(p.grad_year)) { fail = true; reasons.push(`For the ${e.gradYears.join(", ")} batch; you graduate in ${p.grad_year}.`); }
    else reasons.push(`Your ${p.grad_year} batch is eligible.`);
  }
  const checked = reasons.length;
  for (const o of e.other ?? []) reasons.push(`Also confirm: ${o}`);

  if (fail) return { verdict: "not_eligible", reasons };
  if (!reasons.length) return { verdict: "unknown", reasons };
  // Everything we could check passes: eligible, with the rest listed to confirm. Missing profile data: check.
  if (unsure) return { verdict: "check", reasons };
  return { verdict: checked > 0 ? "eligible" : "check", reasons };
}
