"use client";
import { ChevronDown, Copy, Download, Share2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { downloadIcs } from "@/lib/calendar";
import { countdown } from "@/lib/dates";
import { shareText } from "@/lib/share";
import { deleteNotice, patchNotice } from "@/lib/notices";
import type { Notice, Profile, Status } from "@/lib/types";
import { KindPill } from "./kind";
import { NoticeBody } from "./notice-view";

const STATUSES: { id: Status; label: string }[] = [
  { id: "todo", label: "To do" },
  { id: "in_progress", label: "In progress" },
  { id: "done", label: "Done" },
  { id: "skipped", label: "Skip" },
];

export function NoticeDetail({ n, profile, onClose, onChange, onDelete }: {
  n: Notice | null; profile: Profile | null; onClose: () => void; onChange: (n: Notice) => void; onDelete: (id: number) => void;
}) {
  const [showSource, setShowSource] = useState(false);
  if (!n) return null;

  const patch = async (p: Partial<Notice>) => {
    const before = n;
    onChange({ ...n, ...p });
    try { onChange(await patchNotice(n.id, p)); } catch { onChange(before); toast.error("Couldn't save that change."); }
  };
  const toggleStep = (i: number) => {
    const checklist = n.checklist.map((c, j) => (j === i ? { ...c, done: !c.done } : c));
    const allDone = checklist.length > 0 && checklist.every((c) => c.done);
    patch({ checklist, ...(allDone && n.status !== "done" ? { status: "done" as Status } : {}) });
    if (allDone && n.status !== "done") toast.success("All steps done. Marked as done.");
  };

  return (
    <Dialog open={!!n} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-[620px]">
        <DialogHeader>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <KindPill kind={n.kind} />
            {n.org && <span className="text-xs text-muted-foreground">{n.org}</span>}
            {n.deadline && <span className="text-xs font-medium text-muted-foreground">· due {countdown(n.deadline)}</span>}
          </div>
          <DialogTitle className="font-heading text-2xl font-bold tracking-tight">{n.title}</DialogTitle>
          <DialogDescription className="sr-only">Details, dates and checklist for this notice</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-1 rounded-full bg-muted p-1">
          {STATUSES.map((s) => (
            <button key={s.id} type="button" onClick={() => patch({ status: s.id })}
              className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${n.status === s.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              {s.label}
            </button>
          ))}
        </div>

        <NoticeBody n={n} profile={profile} onToggleStep={toggleStep} />

        {n.source_text && (
          <div>
            <button type="button" onClick={() => setShowSource((v) => !v)} className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
              <ChevronDown className={`size-3.5 transition-transform ${showSource ? "rotate-180" : ""}`} /> Original notice
            </button>
            {showSource && <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded-xl bg-muted p-3 font-sans text-xs leading-relaxed">{n.source_text}</pre>}
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2 border-t pt-4">
          <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={async () => {
            try { await deleteNotice(n.id); onDelete(n.id); toast.success("Notice deleted"); } catch { toast.error("Couldn't delete it."); }
          }}><Trash2 /> Delete</Button>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={async () => { await navigator.clipboard.writeText(shareText(n)); toast.success("Copied. Paste it anywhere."); }}><Copy /> Copy</Button>
            <Button variant="outline" render={<a href={`https://wa.me/?text=${encodeURIComponent(shareText(n))}`} target="_blank" rel="noreferrer" />} nativeButton={false}><Share2 /> WhatsApp</Button>
            {n.timeline.length > 0 && <Button variant="outline" onClick={() => downloadIcs(n)}><Download /> .ics</Button>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
