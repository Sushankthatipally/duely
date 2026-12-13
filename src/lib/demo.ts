"use client";
import { backend } from "./backend";
import { draftFrom, saveDraft } from "./notices";
import type { Extracted } from "./extract-schema";

export const DEMO = { email: "demo@duely.app", password: "admin123", name: "Demo Student" };

const day = (n: number) => new Date(Date.now() + n * 86400e3).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/** Signs in to the shared demo account, creating it on a fresh backend. */
export async function signInDemo(): Promise<string | null> {
  const auth = backend().auth;
  const first = await auth.signIn.email({ email: DEMO.email, password: DEMO.password });
  if (!first.error) return null;
  const up = await auth.signUp.email({ email: DEMO.email, password: DEMO.password, name: DEMO.name });
  if (up.error) return up.error.message ?? "Couldn't open the demo account.";
  return null;
}

let seeding: Promise<boolean> | null = null;

/** Fills an empty demo board with a few realistic notices (prebuilt, no AI call). Runs once per page load. */
export function seedDemo(userId: string): Promise<boolean> {
  seeding ??= seedOnce(userId).finally(() => { setTimeout(() => { seeding = null; }, 5000); });
  return seeding;
}

async function seedOnce(userId: string) {
  const { count } = await backend().from("notices").select("id", { count: "exact", head: true });
  if (count && count > 0) return false;
  await backend().from("profiles").upsert({ id: userId, full_name: DEMO.name, college: "Riverside Institute of Technology", degree: "B.Tech", branch: "IT", grad_year: 2027, cgpa: 8.3, backlogs: 0 }, { onConflict: "id" });
  const samples: Extracted[] = [
    {
      kind: "placement", title: "Northwind Analytics: Graduate Engineer Trainee", organisation: "Northwind Analytics",
      summary: "On-campus drive for the 2027 batch, 7.5 LPA. Register on the placement portal before the deadline and attend the pre-placement talk.",
      timeline: [
        { label: "Pre-placement talk", date: day(1), time: "15:00", kind: "event" },
        { label: "Registration closes", date: day(2), time: "17:00", kind: "deadline" },
        { label: "Online assessment", date: day(5), time: "10:00", kind: "test" },
        { label: "Technical and HR interviews", date: day(8), time: null, kind: "interview" },
      ],
      eligibility: { minCgpa: 7, maxBacklogs: 0, branches: ["CSE", "IT", "ECE", "AI&ML"], gradYears: [2027], other: ["60% throughout 10th and 12th"] },
      documents: ["One page resume (PDF)", "College ID card", "Semester marksheets till 6th sem"],
      steps: ["Attend the pre-placement talk in Seminar Hall B", "Register on the placement portal before 5 PM", "Practise SQL and one coding question", "Take the online assessment"],
      links: [{ label: "Placement portal", url: "https://placements.example.edu/drives/northwind" }],
      compensation: "7.5 LPA + Rs. 50,000 joining bonus", location: "Hyderabad / Bengaluru", notes: [],
    },
    {
      kind: "fee", title: "Semester exam fee payment", organisation: "Examination Branch",
      summary: "Pay the end semester exam fee online. A late fee of Rs. 500 applies after the last date.",
      timeline: [
        { label: "Last date without late fee", date: day(3), time: null, kind: "deadline" },
        { label: "Last date with late fee", date: day(7), time: null, kind: "deadline" },
      ],
      eligibility: { minCgpa: null, maxBacklogs: null, branches: [], gradYears: [], other: [] },
      documents: ["Hall ticket number", "Fee receipt (download after paying)"],
      steps: ["Log in to the student portal", "Pay Rs. 1,850 under Exam fee", "Download and save the receipt"],
      links: [], compensation: "Rs. 1,850", location: "Online", notes: ["The notice does not say which payment modes are accepted."],
    },
    {
      kind: "scholarship", title: "Merit scholarship for women in STEM", organisation: "Tech Futures Foundation",
      summary: "A scholarship of Rs. 50,000 for third and fourth year women engineering students. Apply online with your marks and an essay.",
      timeline: [{ label: "Applications close", date: day(12), time: "23:59", kind: "deadline" }, { label: "Results", date: day(30), time: null, kind: "result" }],
      eligibility: { minCgpa: 7.5, maxBacklogs: null, branches: [], gradYears: [2027, 2028], other: ["Open to women students only", "Family income under 8 lakh a year"] },
      documents: ["Income certificate", "Latest marksheet", "300 word essay"], steps: ["Write the 300 word essay", "Fill the online form", "Upload documents and submit"],
      links: [{ label: "Apply", url: "https://example.org/scholarship" }], compensation: "Rs. 50,000", location: null, notes: [],
    },
    {
      kind: "event", title: "Smart India style internal hackathon", organisation: "Innovation Cell",
      summary: "A 24 hour college hackathon. Form a team of 4 to 6 and submit your idea before the deadline to be shortlisted.",
      timeline: [{ label: "Idea submission", date: day(6), time: "18:00", kind: "deadline" }, { label: "Hackathon starts", date: day(14), time: "09:00", kind: "event" }],
      eligibility: { minCgpa: null, maxBacklogs: null, branches: [], gradYears: [], other: ["Teams of 4 to 6 students"] },
      documents: ["Idea deck (5 slides)"], steps: ["Form a team", "Prepare a 5 slide idea deck", "Submit the idea on the portal"],
      links: [], compensation: "Prizes worth Rs. 1 lakh", location: "Main auditorium", notes: [],
    },
  ];
  for (const s of samples) await saveDraft(draftFrom(s, ""));
  return true;
}
