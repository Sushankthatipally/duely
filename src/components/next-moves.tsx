"use client";
import { ArrowRight, Zap } from "lucide-react";
import { useState } from "react";
import { countdown } from "@/lib/dates";
import type { Notice } from "@/lib/types";

/** The most urgent unticked steps across all open notices: what to do right now. */
export function NextMoves({ notices, onOpen, onTick }: { notices: Notice[]; onOpen: (id: number) => void; onTick: (n: Notice, i: number) => void }) {
  const [now] = useState(() => Date.now());
  const moves = notices
    .filter((n) => n.status !== "done" && n.status !== "skipped" && n.deadline && new Date(n.deadline).getTime() > now - 86400e3)
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
    .flatMap((n) => { const i = n.checklist.findIndex((c) => !c.done); return i >= 0 ? [{ n, i }] : []; })
    .slice(0, 3);
  if (!moves.length) return null;
  return (
    <div className="rounded-3xl border bg-gradient-to-br from-primary/[0.07] to-transparent p-4">
      <h2 className="mb-3 flex items-center gap-2 font-heading text-sm font-bold"><Zap className="size-4 text-primary" /> Your next moves</h2>
      <ol className="grid gap-2 md:grid-cols-3">
        {moves.map(({ n, i }, k) => (
          <li key={n.id} className="flex items-start gap-2.5 rounded-2xl border bg-card p-3">
            <input type="checkbox" aria-label="Mark done" onChange={() => onTick(n, i)} className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" />
            <button type="button" onClick={() => onOpen(n.id)} className="min-w-0 flex-1 text-left">
              <span className="block text-sm font-medium leading-snug">{n.checklist[i].text}</span>
              <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                <span className="truncate">{n.title}</span><ArrowRight className="size-3 shrink-0" /><span className={`shrink-0 font-semibold ${k === 0 ? "text-red-600 dark:text-overdue" : ""}`}>{countdown(n.deadline)}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
