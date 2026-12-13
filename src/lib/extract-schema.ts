import { z } from "zod";

export const KINDS = ["placement", "internship", "exam", "scholarship", "event", "fee", "admin", "other"] as const;
export const EVENT_KINDS = ["deadline", "test", "interview", "event", "result", "other"] as const;

/** What the model must return for one notice. Dates are local (India time unless the notice says otherwise). */
export const ExtractedSchema = z.object({
  kind: z.enum(KINDS).describe("placement drive, internship, exam, scholarship, event, fee payment, admin notice, or other"),
  title: z.string().describe("short title, e.g. 'Infosys Specialist Programmer drive' or 'Sem 7 exam registration'"),
  organisation: z.string().nullable().describe("company, college office or organiser"),
  summary: z.string().describe("2 short plain sentences: what this is and what the reader must do"),
  timeline: z
    .array(
      z.object({
        label: z.string().describe("e.g. 'Registration closes', 'Online test', 'Fee payment last date'"),
        date: z.string().describe("YYYY-MM-DD"),
        time: z.string().nullable().describe("HH:MM, 24 hour, if given"),
        kind: z.enum(EVENT_KINDS),
      }),
    )
    .describe("every dated item in the notice, in order"),
  eligibility: z.object({
    minCgpa: z.number().nullable().describe("minimum CGPA on a 10 point scale; convert a percentage only if the notice gives the conversion"),
    maxBacklogs: z.number().nullable().describe("maximum active backlogs allowed; 0 if it says no active backlogs"),
    branches: z.array(z.string()).describe("eligible branches or departments as written; empty if all"),
    gradYears: z.array(z.number()).describe("eligible graduation years / batches; empty if not stated"),
    other: z.array(z.string()).describe("any other condition, e.g. '60% in 10th and 12th', 'no gap year'"),
  }),
  documents: z.array(z.string()).describe("documents or items to keep ready or upload"),
  steps: z.array(z.string()).describe("the actions the reader must take, in order, each starting with a verb"),
  links: z.array(z.object({ label: z.string(), url: z.string() })).describe("registration or info links found in the notice"),
  compensation: z.string().nullable().describe("CTC, stipend, prize or fee amount as written"),
  location: z.string().nullable().describe("venue, city, or 'Online'"),
  notes: z.array(z.string()).describe("anything unclear or worth double checking, e.g. a missing year or a conflicting date"),
});
export type Extracted = z.infer<typeof ExtractedSchema>;
