"use client";
import { backend } from "./backend";
import { mainDeadline } from "./dates";
import type { Extracted } from "./extract-schema";
import type { Notice } from "./types";

/** An extracted notice as an unsaved Notice, so the same view can show it before and after saving. */
export function draftFrom(e: Extracted, sourceText: string): Notice {
  return {
    id: -1,
    kind: e.kind,
    title: e.title,
    org: e.organisation,
    summary: e.summary,
    deadline: mainDeadline(e.timeline)?.toISOString() ?? null,
    timeline: e.timeline,
    eligibility: e.eligibility,
    documents: e.documents,
    checklist: e.steps.map((s) => ({ text: s, done: false })),
    links: e.links.filter((l) => /^https?:\/\//i.test(l.url)),
    compensation: e.compensation,
    location: e.location,
    notes: e.notes,
    status: "todo",
    source_text: sourceText || null,
    created_at: new Date().toISOString(),
  };
}

const COLS = "id,kind,title,org,summary,deadline,timeline,eligibility,documents,checklist,links,compensation,location,notes,status,source_text,created_at";

export async function listNotices(): Promise<Notice[]> {
  const { data, error } = await backend().from("notices").select(COLS).order("deadline", { ascending: true, nullsFirst: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Notice[];
}

export async function saveDraft(n: Notice): Promise<Notice> {
  const row: Partial<Notice> = { ...n };
  delete row.id;
  delete row.created_at;
  const { data, error } = await backend().from("notices").insert(row).select(COLS).single();
  if (error) throw new Error(error.message);
  return data as Notice;
}

export async function patchNotice(id: number, patch: Partial<Notice>): Promise<Notice> {
  const { data, error } = await backend().from("notices").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id).select(COLS).single();
  if (error) throw new Error(error.message);
  return data as Notice;
}

export async function deleteNotice(id: number) {
  const { error } = await backend().from("notices").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
