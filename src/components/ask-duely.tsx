"use client";
import { Loader2, MessageCircleQuestion, Send, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { isCommonQuestion, localAnswer } from "@/lib/local-answer";
import { boardDigest } from "@/lib/share";
import type { Notice, Profile } from "@/lib/types";

type Msg = { role: "user" | "assistant"; content: string };
const SUGGESTIONS = ["What's due this week?", "Which drives am I eligible for?", "What documents should I keep ready?", "What should I do first today?"];

export function AskDuely({ notices, profile }: { notices: Notice[]; profile: Profile | null }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const ask = async (question: string) => {
    if (!question.trim() || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: question.trim() }];
    setMsgs(next);
    setQ("");
    // Common questions are answered from the board right away, with no AI call.
    if (isCommonQuestion(question)) {
      setMsgs([...next, { role: "assistant", content: localAnswer(question, notices, profile) }]);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), board: boardDigest(notices, profile), history: msgs.slice(-8) }) });
      const body = await res.json().catch(() => ({}));
      if (res.status === 401) setMsgs([...next, { role: "assistant", content: body.error ?? "Please sign in again." }]);
      else setMsgs([...next, { role: "assistant", content: res.ok && body.answer ? body.answer : localAnswer(question, notices, profile) }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: localAnswer(question, notices, profile) }]);
    } finally {
      setBusy(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Ask duely"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-primary p-3.5 sm:px-5 sm:py-3 text-sm font-semibold text-primary-foreground shadow-[0_18px_40px_-12px_rgba(40,60,200,0.7)] transition hover:scale-[1.03]">
        {open ? <X className="size-4" /> : <Sparkles className="size-4" />} <span className="hidden sm:inline">{open ? "Close" : "Ask duely"}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.2 }}
            className="fixed bottom-20 right-5 z-50 flex h-[520px] max-h-[75vh] w-[380px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl border bg-card shadow-2xl">
            <div className="border-b px-4 py-3">
              <p className="flex items-center gap-2 font-heading font-bold"><MessageCircleQuestion className="size-4 text-primary" /> Ask duely</p>
              <p className="text-xs text-muted-foreground">Answers come only from your own board.</p>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {msgs.length === 0 && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Try asking:</p>
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" onClick={() => ask(s)} className="block w-full rounded-xl border bg-background/60 px-3 py-2 text-left text-sm hover:border-primary/40">{s}</button>
                  ))}
                </div>
              )}
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                  <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{m.content}</div>
                </div>
              ))}
              {busy && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Thinking...</div>}
              <div ref={endRef} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="flex gap-2 border-t p-3">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your deadlines..." maxLength={500}
                className="h-10 min-w-0 flex-1 rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
              <Button type="submit" size="icon" className="size-10 rounded-xl" disabled={busy || !q.trim()} aria-label="Send"><Send /></Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
