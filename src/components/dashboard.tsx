"use client";
import { AnimatePresence } from "motion/react";
import { CalendarDays, ChartNoAxesColumn, Download, Inbox, LayoutGrid, Search, UserRoundCog, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { backend } from "@/lib/backend";
import { DEMO, seedDemo } from "@/lib/demo";
import { BUCKETS, bucketOf, type Bucket } from "@/lib/dates";
import { checkEligibility } from "@/lib/eligibility";
import type { Extracted } from "@/lib/extract-schema";
import { downloadIcs } from "@/lib/calendar";
import { draftFrom, listNotices, patchNotice, saveDraft } from "@/lib/notices";
import type { Kind, Notice, Profile } from "@/lib/types";
import { AskDuely } from "./ask-duely";
import { KIND_META } from "./kind";
import { NextMoves } from "./next-moves";
import { CalendarView } from "./calendar-view";
import { Insights } from "./insights";
import { Composer } from "./composer";
import { Notifications } from "./notifications";
import { Navbar } from "./navbar";
import { NoticeCard } from "./notice-card";
import { NoticeDetail } from "./notice-detail";
import { PreviewCard } from "./preview-card";
import { ProfileDialog } from "./profile-dialog";

type View = "board" | "calendar" | "insights";

export function Dashboard({ user, onSignOut }: { user: { id: string; name?: string; email?: string }; onSignOut: () => void }) {
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [draft, setDraft] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [view, setView] = useState<View>("board");
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<Kind | "all">("all");
  const composerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isDemo = user.email === DEMO.email;
    (isDemo ? seedDemo(user.id).catch(() => false) : Promise.resolve(false))
      .then(() => Promise.all([listNotices(), backend().from("profiles").select("*").eq("id", user.id).maybeSingle()]))
      .then(([list, prof]) => { setNotices(list); setProfile((prof.data as Profile) ?? null); })
      .catch(() => { setNotices([]); toast.error("Couldn't load your board. Refresh to try again."); });
  }, [user.id, user.email]);

  const grouped = useMemo(() => {
    const g: Record<Bucket, Notice[]> = { overdue: [], soon: [], week: [], later: [], none: [], closed: [] };
    const q = query.trim().toLowerCase();
    for (const n of notices ?? []) {
      if (kindFilter !== "all" && n.kind !== kindFilter) continue;
      if (q && !`${n.title} ${n.org ?? ""} ${n.summary ?? ""}`.toLowerCase().includes(q)) continue;
      g[bucketOf(n)].push(n);
    }
    return g;
  }, [notices, query, kindFilter]);
  const kinds = useMemo(() => [...new Set((notices ?? []).map((n) => n.kind))], [notices]);
  const shown = Object.values(grouped).reduce((s, x) => s + x.length, 0);
  const stats = useMemo(() => {
    const open = (notices ?? []).filter((n) => bucketOf(n) !== "closed");
    return {
      soon: grouped.soon.length + grouped.overdue.length,
      week: grouped.week.length,
      eligible: open.filter((n) => checkEligibility(n.eligibility, profile).verdict === "eligible").length,
      done: grouped.closed.filter((n) => n.status === "done").length,
    };
  }, [notices, grouped, profile]);
  const open = notices?.find((n) => n.id === openId) ?? null;
  const replace = (u: Notice) => setNotices((xs) => (xs ?? []).map((x) => (x.id === u.id ? u : x)));
  const tick = async (n: Notice, i: number) => {
    const checklist = n.checklist.map((c, j) => (j === i ? { ...c, done: true } : c));
    const allDone = checklist.every((c) => c.done);
    const p = { checklist, ...(allDone ? { status: "done" as const } : n.status === "todo" ? { status: "in_progress" as const } : {}) };
    replace({ ...n, ...p });
    try { replace(await patchNotice(n.id, p)); toast.success(allDone ? "All steps done. Nice work." : "Step done"); }
    catch { replace(n); toast.error("Couldn't save that."); }
  };
  const firstName = (profile?.full_name ?? user.name ?? "").split(" ")[0];
  const profileIncomplete = !profile || profile.cgpa == null || !profile.branch || !profile.grad_year;

  const onExtracted = (e: Extracted, source: string) => { setDraft(draftFrom(e, source)); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const save = async (n: Notice) => {
    try {
      const saved = await saveDraft(n);
      setNotices((xs) => [...(xs ?? []), saved]);
      setDraft(null);
      toast.success("Saved to your board");
    } catch {
      toast.error("Couldn't save it. Try again.");
    }
  };

  return (
    <>
      <Navbar name={profile?.full_name ?? user.name} email={user.email} onAdd={() => { setView("board"); setTimeout(() => composerRef.current?.querySelector("textarea")?.focus(), 50); }}
        onProfile={() => setProfileOpen(true)} onSignOut={onSignOut}
        center={<ViewSwitch view={view} setView={setView} />}
        extra={<Notifications notices={notices ?? []} onOpen={setOpenId} />} />
      <main className="flex-1 px-3 pb-28 pt-8 md:px-5">
        <div className="mx-auto mb-6 w-full max-w-6xl space-y-4">
          <Greeting name={firstName} notices={notices} onExport={() => notices && downloadIcs(notices.filter((n) => n.status !== "skipped"))} />
          <div className="md:hidden"><ViewSwitch view={view} setView={setView} /></div>
        </div>
        <div className={`mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 lg:gap-8 ${view === "board" ? "lg:grid-cols-[400px_minmax(0,1fr)]" : ""}`}>
          <aside ref={composerRef} className={`space-y-4 lg:sticky lg:top-24 lg:self-start ${view !== "board" ? "hidden" : ""}`}>
            <Composer onExtracted={onExtracted} busy={busy} setBusy={setBusy} />
            {profileIncomplete && (
              <button type="button" onClick={() => setProfileOpen(true)}
                className="flex w-full items-start gap-3 rounded-2xl border border-dashed bg-card/60 p-4 text-left hover:border-primary/40">
                <UserRoundCog className="mt-0.5 size-5 shrink-0 text-primary" />
                <span>
                  <span className="block text-sm font-semibold">Add your CGPA, branch and batch</span>
                  <span className="block text-xs text-muted-foreground">duely then tells you straight away if you're eligible for each drive.</span>
                </span>
              </button>
            )}
          </aside>

          <section className="min-w-0 space-y-6">
            <AnimatePresence>{draft && <PreviewCard key="draft" draft={draft} profile={profile} onSave={save} onDiscard={() => setDraft(null)} />}</AnimatePresence>

            {view === "calendar" ? <CalendarView notices={notices ?? []} onOpen={setOpenId} /> : view === "insights" ? <Insights notices={notices ?? []} profile={profile} onOpen={setOpenId} /> : <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Due in 48 h", value: stats.soon, tone: "text-red-600 dark:text-overdue" },
                { label: "This week", value: stats.week, tone: "text-primary" },
                { label: "You're eligible", value: stats.eligible, tone: "text-emerald-600 dark:text-good" },
                { label: "Done", value: stats.done, tone: "text-foreground" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border bg-card px-4 py-3">
                  <div className={`font-heading text-2xl font-extrabold ${s.tone}`}>{notices ? s.value : "·"}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>

            {notices && <NextMoves notices={notices} onOpen={setOpenId} onTick={tick} />}

            {notices && notices.length > 2 && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notices" aria-label="Search notices"
                    className="h-9 w-full rounded-full border bg-card pl-9 pr-8 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
                  {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"><X className="size-4" /></button>}
                </div>
                <div className="flex flex-wrap gap-1">
                  {(["all", ...kinds] as const).map((k) => (
                    <button key={k} type="button" onClick={() => setKindFilter(k)}
                      className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${kindFilter === k ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
                      {k === "all" ? "All" : KIND_META[k].label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {notices && notices.length > 0 && shown === 0 && <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">No notices match that.</p>}

            {!notices ? (
              <div className="grid gap-3 sm:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
            ) : notices.length === 0 && !draft ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed bg-card/50 px-8 py-16 text-center">
                <Inbox className="mb-4 size-10 text-primary" />
                <h2 className="font-heading text-2xl font-bold">Your board is empty</h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">Paste your next placement mail or exam circular on the left, or press "Try a sample" to see how it works.</p>
              </div>
            ) : (
              BUCKETS.filter((b) => grouped[b.id].length).map((b) => (
                <div key={b.id}>
                  <div className="mb-2.5 flex items-baseline gap-2">
                    <h2 className="font-heading text-sm font-bold uppercase tracking-[0.1em]">{b.label}</h2>
                    <span className="text-xs text-muted-foreground">{grouped[b.id].length}{b.hint && ` · ${b.hint}`}</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {grouped[b.id].map((n) => <NoticeCard key={n.id} n={n} profile={profile} onOpen={() => setOpenId(n.id)} />)}
                  </div>
                </div>
              ))
            )}
            </>}
          </section>
        </div>
      </main>

      <NoticeDetail n={open} profile={profile} onClose={() => setOpenId(null)}
        onChange={replace}
        onDelete={(id) => { setNotices((xs) => (xs ?? []).filter((x) => x.id !== id)); setOpenId(null); }} />
      {notices && <AskDuely notices={notices} profile={profile} />}
      <ProfileDialog key={profileOpen ? "open" : "closed"} open={profileOpen} onOpenChange={setProfileOpen} profile={profile} userId={user.id} onSaved={setProfile} />
    </>
  );
}

function ViewSwitch({ view, setView }: { view: View; setView: (v: View) => void }) {
  const items = [{ id: "board" as const, label: "Board", icon: LayoutGrid }, { id: "calendar" as const, label: "Calendar", icon: CalendarDays }, { id: "insights" as const, label: "Insights", icon: ChartNoAxesColumn }];
  return (
    <div className="flex items-center gap-1 rounded-full bg-muted p-1">
      {items.map((it) => (
        <button key={it.id} type="button" onClick={() => setView(it.id)}
          className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium sm:px-4 transition-colors ${view === it.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
          <it.icon className="size-4" /> {it.label}
        </button>
      ))}
    </div>
  );
}

function Greeting({ name, notices, onExport }: { name: string; notices: Notice[] | null; onExport: () => void }) {
  const [hour] = useState(() => Number(new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false })));
  const hello = hour < 5 ? "Up late" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });
  const pending = (notices ?? []).filter((n) => n.status !== "done" && n.status !== "skipped").reduce((s, n) => s + n.checklist.filter((c) => !c.done).length, 0);
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{today}</p>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">{hello}{name ? `, ${name}` : ""}.</h1>
        {notices && <p className="mt-0.5 text-sm text-muted-foreground">{pending ? `${pending} ${pending === 1 ? "step" : "steps"} left across your notices.` : "Nothing pending. You're on top of things."}</p>}
      </div>
      {notices && notices.some((n) => n.timeline.length) && (
        <button type="button" onClick={onExport} className="inline-flex h-9 items-center gap-1.5 rounded-full border bg-card px-3.5 text-xs font-semibold hover:border-primary/40">
          <Download className="size-3.5" /> Export all dates
        </button>
      )}
    </div>
  );
}
