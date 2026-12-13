"use client";
import { ArrowRight, BellRing, CalendarCheck2, CircleCheck, ScanText, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Navbar } from "./navbar";

const FEATURES = [
  { icon: ScanText, title: "Reads anything", text: "Paste a mail, a circular or a WhatsApp forward, or drop a screenshot. AI pulls out every date, step, document and link." },
  { icon: ShieldCheck, title: "Checks if you're eligible", text: "CGPA, branch, batch and backlogs are checked against your profile in code, with a clear reason for every answer." },
  { icon: CalendarCheck2, title: "Never miss a date", text: "Your board sorts everything by urgency with live countdowns, a checklist, and one tap to add it to your calendar." },
];

export function Landing({ onStart, onSignIn, onDemo }: { onStart: () => void; onSignIn: () => void; onDemo: () => void }) {
  return (
    <>
      <Navbar onSignIn={onSignIn} />
      <main className="flex-1 px-4 pb-20 pt-12 md:pt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <BellRing className="size-3.5 text-primary" /> Built for placement season
            </p>
            <h1 className="font-heading text-5xl font-extrabold leading-[1.02] tracking-tight md:text-7xl">
              Every notice,<br /><span className="text-primary">turned into a plan.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Students get dozens of placement mails, exam circulars and WhatsApp forwards every week. duely reads them, tells you if you're eligible, and makes sure you never miss a deadline.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={onStart} className="h-12 rounded-full px-6 text-[15px]">Start free <ArrowRight /></Button>
              <Button variant="outline" onClick={onDemo} className="h-12 rounded-full px-6 text-[15px]">Try the demo</Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Demo login: <span className="font-mono">demo@duely.app</span> / <span className="font-mono">admin123</span> ·{" "}
              <button type="button" onClick={onSignIn} className="font-medium text-primary hover:underline">Sign in</button>
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative">
            <div className="rounded-3xl border bg-[#e7f5e8] p-4 text-[13px] leading-relaxed text-[#1f2a20] shadow-sm dark:bg-[#1f2a23] dark:text-[#d5e8d6]">
              <p className="mb-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">T&P Cell · forwarded</p>
              Northwind Analytics drive for 2027 batch!! CTC 7.5 LPA. CSE/IT/ECE/AIML only, min 7 CGPA, no backlogs. Register on portal before Friday 5 PM, test on Monday 10 AM. Keep resume + ID ready. PPT tomorrow 3pm Seminar Hall B (compulsory)
            </div>
            <div className="mx-auto my-2 h-8 w-px bg-gradient-to-b from-border to-primary" />
            <div className="rounded-3xl border-2 border-primary/30 bg-card p-5 shadow-[0_30px_60px_-35px_rgba(40,60,200,0.6)]">
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">Placement</span>
                <span className="rounded-full bg-soon/18 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-soon">Due in 2 days</span>
              </div>
              <p className="font-heading text-xl font-bold">Northwind Analytics: Graduate Engineer Trainee</p>
              <p className="mt-1 text-xs text-muted-foreground">7.5 LPA · Hyderabad / Bengaluru</p>
              <div className="mt-4 space-y-1.5 text-sm">
                {["Attend the pre-placement talk, tomorrow 3 PM", "Register on the portal before Friday 5 PM", "Take the online test, Monday 10 AM"].map((s, i) => (
                  <div key={s} className="flex items-center gap-2"><CircleCheck className={`size-4 ${i === 0 ? "text-emerald-600" : "text-muted-foreground/50"}`} />{s}</div>
                ))}
              </div>
              <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-good/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-good">
                <CircleCheck className="size-3" /> You're eligible: CGPA 8.3, IT, 2027 batch
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mx-auto mt-20 grid max-w-6xl gap-4 md:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-3xl border bg-card p-6">
              <f.icon className="mb-4 size-6 text-primary" />
              <h3 className="font-heading text-lg font-bold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
