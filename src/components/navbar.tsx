"use client";
import { LogOut, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LogoMark, Wordmark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function Navbar({ name, email, onAdd, onProfile, onSignOut, onSignIn, center, extra }: {
  name?: string; email?: string; onAdd?: () => void; onProfile?: () => void; onSignOut?: () => void; onSignIn?: () => void;
  center?: React.ReactNode; extra?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const initials = (name || email || "?").split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("");
  return (
    <header className="sticky top-3 z-40 px-3 md:top-4 md:px-5">
      <nav className="relative mx-auto flex h-16 w-full max-w-6xl items-center gap-2 rounded-full border bg-card/80 px-2.5 shadow-[0_10px_30px_-18px_rgba(20,20,60,0.35)] backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2.5 rounded-full py-1 pl-0.5 pr-3" aria-label="duely home">
          <LogoMark className="size-10" />
          <Wordmark />
        </Link>
        {center && <div className="hidden md:absolute md:left-1/2 md:block md:-translate-x-1/2">{center}</div>}
        <div className="ml-auto flex items-center gap-1.5">
          {onAdd && (
            <Button onClick={onAdd} className="h-9 rounded-full px-4"><Plus /> <span className="hidden sm:inline">Add notice</span></Button>
          )}
          {extra}
          <ThemeToggle />
          {onSignIn && <Button variant="outline" className="h-9 rounded-full px-4" onClick={onSignIn}>Sign in</Button>}
          {onSignOut && (
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger className="grid size-10 place-items-center rounded-full bg-accent font-heading text-sm font-bold text-accent-foreground ring-1 ring-primary/15 hover:ring-primary/40" aria-label="Account">
                {initials || <UserRound className="size-4" />}
              </PopoverTrigger>
              <PopoverContent align="end" sideOffset={10} className="w-64 gap-0 rounded-2xl p-1.5">
                <div className="px-3 py-2.5">
                  <p className="truncate text-sm font-semibold">{name || "Your account"}</p>
                  <p className="truncate text-xs text-muted-foreground">{email}</p>
                </div>
                <button type="button" onClick={() => { setOpen(false); onProfile?.(); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-muted"><UserRound className="size-4" /> Profile and eligibility</button>
                <button type="button" onClick={() => { setOpen(false); onSignOut(); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-destructive hover:bg-muted"><LogOut className="size-4" /> Sign out</button>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </nav>
    </header>
  );
}
