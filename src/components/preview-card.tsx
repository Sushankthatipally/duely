"use client";
import { Check, Loader2, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { countdown } from "@/lib/dates";
import type { Notice, Profile } from "@/lib/types";
import { KindPill } from "./kind";
import { NoticeBody } from "./notice-view";

export function PreviewCard({ draft, profile, onSave, onDiscard }: {
  draft: Notice; profile: Profile | null; onSave: (n: Notice) => Promise<void>; onDiscard: () => void;
}) {
  const [title, setTitle] = useState(draft.title);
  const [busy, setBusy] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-3xl border-2 border-primary/40 bg-card shadow-[0_24px_60px_-35px_rgba(40,60,200,0.55)]">
      <div className="flex items-center justify-between gap-3 border-b bg-accent/60 px-5 py-2.5 text-xs font-medium text-accent-foreground">
        <span>Here's the plan. Check it, then save it to your board.</span>
        {draft.deadline && <span className="shrink-0 rounded-full bg-card px-2 py-0.5 font-semibold">Due {countdown(draft.deadline)}</span>}
      </div>
      <div className="space-y-5 p-5 md:p-6">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <KindPill kind={draft.kind} />
            {draft.org && <span className="text-xs text-muted-foreground">{draft.org}</span>}
          </div>
          <textarea value={title} onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))} aria-label="Title" rows={1}
            className="field-sizing-content w-full resize-none rounded-lg bg-transparent font-heading text-2xl font-bold leading-tight tracking-tight outline-none focus:ring-2 focus:ring-ring/40" />
        </div>
        <NoticeBody n={draft} profile={profile} />
        <div className="flex justify-end gap-2 border-t pt-4">
          <Button variant="ghost" onClick={onDiscard} disabled={busy}><X /> Discard</Button>
          <Button disabled={busy} onClick={async () => { setBusy(true); try { await onSave({ ...draft, title: title.trim() || draft.title }); } finally { setBusy(false); } }}>
            {busy ? <Loader2 className="animate-spin" /> : <Check />} Save to my board
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
