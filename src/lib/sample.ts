import type { Extracted } from "./extract-schema";

/** A realistic placement mail with dates a few days ahead, so the demo always has something upcoming. */
export function sampleNotice(): string {
  const d = (days: number) => {
    const x = new Date(Date.now() + days * 86400e3);
    return x.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" });
  };
  return `Dear Students,

Greetings from the Training & Placement Cell!

Northwind Analytics is conducting an ON-CAMPUS drive for the role of Graduate Engineer Trainee (Data & Cloud) for the 2027 passing out batch.

CTC: 7.5 LPA (Fixed) + Joining bonus Rs. 50,000
Location: Hyderabad / Bengaluru

Eligibility:
- B.Tech CSE, IT, ECE and AI&ML only
- Minimum 7.0 CGPA, no active backlogs
- 60% throughout 10th and 12th

Selection process:
1. Online assessment on ${d(5)}, 10:00 AM (aptitude + SQL + one coding question)
2. Technical interview on ${d(8)}
3. HR interview on ${d(8)}

Interested students must register on the placement portal (https://placements.example.edu/drives/northwind) on or before ${d(2)} 5 PM. Late registrations will NOT be entertained.

Keep ready: updated resume (PDF, one page), college ID card, semester marksheets till 6th sem.

Pre-placement talk: tomorrow at 3 PM in Seminar Hall B. Attendance is compulsory for registered students.

Regards,
T&P Cell`;
}

/** What the sample reads as, so "Try a sample" still works when the AI is unavailable. */
export function sampleExtraction(): Extracted {
  const day = (n: number) => new Date(Date.now() + n * 86400e3).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return {
    kind: "placement", title: "Northwind Analytics: Graduate Engineer Trainee (Data and Cloud)", organisation: "Northwind Analytics",
    summary: "On-campus drive for the 2027 batch, 7.5 LPA fixed plus a joining bonus. Register on the placement portal by the deadline and attend the pre-placement talk.",
    timeline: [
      { label: "Pre-placement talk", date: day(1), time: "15:00", kind: "event" },
      { label: "Registration closes", date: day(2), time: "17:00", kind: "deadline" },
      { label: "Online assessment", date: day(5), time: "10:00", kind: "test" },
      { label: "Technical and HR interviews", date: day(8), time: null, kind: "interview" },
    ],
    eligibility: { minCgpa: 7, maxBacklogs: 0, branches: ["CSE", "IT", "ECE", "AI&ML"], gradYears: [2027], other: ["60% throughout 10th and 12th"] },
    documents: ["Updated resume (PDF, one page)", "College ID card", "Semester marksheets till 6th sem"],
    steps: ["Attend the pre-placement talk in Seminar Hall B", "Register on the placement portal before 5 PM", "Prepare aptitude, SQL and one coding question", "Take the online assessment"],
    links: [{ label: "Placement portal", url: "https://placements.example.edu/drives/northwind" }],
    compensation: "7.5 LPA fixed + Rs. 50,000 joining bonus", location: "Hyderabad / Bengaluru", notes: [],
  };
}
