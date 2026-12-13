"use client";
import { Bell, BellRing } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { countdown } from "@/lib/dates";
import { alerts, allEvents, type CalEvent } from "@/lib/events";
import type { Notice } from "@/lib/types";

const KEY = "duely:reminders";

/** While duely is open, show a browser notification a day and an hour before each date. */
function useReminders(notices: Notice[], enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const timers: number[] = [];
    const now = Date.now();
    for (const e of allEvents(notices.filter((n) => n.status !== "done"))) {
      for (const [lead, label] of [[24 * 3600e3, "tomorrow"], [3600e3, "in 1 hour"]] as const) {
        const when = e.at.getTime() - lead - now;
        if (when > 0 && when < 2 ** 31 - 1) {
          timers.push(window.setTimeout(() => new Notification(`${e.item.label} ${label}`, { body: e.notice.title, tag: `${e.key}-${lead}` }), when));
        }
      }
    }
    return () => timers.forEach(clearTimeout);
  }, [notices, enabled]);
}

export function Notifications({ notices, onOpen }: { notices: Notice[]; onOpen: (id: number) => void }) {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(() => typeof window !== "undefined" && localStorage.getItem(KEY) === "on" && typeof Notification !== "undefined" && Notification.permission === "granted");
  useReminders(notices, enabled);
  const { overdue, soon, count } = useMemo(() => alerts(notices), [notices]);

  const enable = async () => {
    if (typeof Notification === "undefined") return toast.error("This browser doesn't support notifications.");
    const p = await Notification.requestPermission();
    if (p !== "granted") return toast.error("Notifications are blocked for this site in your browser settings.");
    localStorage.setItem(KEY, "on");
    setEnabled(true);
    new Notification("Reminders are on", { body: "duely will remind you a day and an hour before each date while it's open." });
  };

  const Row = ({ e, late }: { e: CalEvent; late?: boolean }) => (
    <li>
      <button type="button" onClick={() => { setOpen(false); onOpen(e.notice.id); }} className="flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-muted">
        <span className={`mt-1.5 size-2 shrink-0 rounded-full ${late ? "bg-overdue" : e.item.kind === "deadline" ? "bg-soon" : "bg-primary"}`} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{e.item.label}</span>
          <span className="block truncate text-xs text-muted-foreground">{e.notice.title}</span>
        </span>
        <span className={`shrink-0 text-[11px] font-semibold ${late ? "text-red-600 dark:text-overdue" : "text-muted-foreground"}`}>{countdown(e.at.toISOString())}</span>
      </button>
    </li>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="relative grid size-10 place-items-center rounded-full hover:bg-muted" aria-label={`Notifications, ${count} need attention`}>
        {enabled ? <BellRing className="size-[18px]" /> : <Bell className="size-[18px]" />}
        {count > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-overdue px-1 text-[10px] font-bold text-white">{count}</span>}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-[360px] gap-0 rounded-2xl p-0">
        <div className="border-b px-4 py-3">
          <p className="text-sm font-semibold">Needs your attention</p>
          <p className="text-xs text-muted-foreground">Overdue deadlines and everything in the next 48 hours</p>
        </div>
        {count === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">You're all caught up.</p>
        ) : (
          <ul className="max-h-[340px] overflow-y-auto p-1.5">
            {overdue.map((e) => <Row key={e.key} e={e} late />)}
            {soon.map((e) => <Row key={e.key} e={e} />)}
          </ul>
        )}
        <div className="border-t p-2.5">
          {enabled ? (
            <p className="px-1.5 text-xs text-muted-foreground">Reminders are on: a day and an hour before each date, while duely is open. Add a notice to your calendar to be reminded even when it's closed.</p>
          ) : (
            <Button variant="outline" className="w-full" onClick={enable}><BellRing /> Turn on reminders</Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
