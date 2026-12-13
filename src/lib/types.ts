import type { Extracted } from "./extract-schema";

export type Kind = Extracted["kind"];
export type TimelineItem = Extracted["timeline"][number];
export type Eligibility = Extracted["eligibility"];
export type Status = "todo" | "in_progress" | "done" | "skipped";

export interface ChecklistItem { text: string; done: boolean }

export interface Notice {
  id: number;
  kind: Kind;
  title: string;
  org: string | null;
  summary: string | null;
  deadline: string | null;
  timeline: TimelineItem[];
  eligibility: Partial<Eligibility>;
  documents: string[];
  checklist: ChecklistItem[];
  links: { label: string; url: string }[];
  compensation: string | null;
  location: string | null;
  notes: string[];
  status: Status;
  source_text: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  college: string | null;
  degree: string | null;
  branch: string | null;
  grad_year: number | null;
  cgpa: number | null;
  backlogs: number;
}
