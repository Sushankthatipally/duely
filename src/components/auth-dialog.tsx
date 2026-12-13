"use client";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { backend } from "@/lib/backend";
import { DEMO, signInDemo } from "@/lib/demo";
import { LogoMark } from "./logo";

const MESSAGES: Record<string, string> = {
  PASSWORD_TOO_SHORT: "Use at least 8 characters for your password.",
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists. Sign in instead.",
};

export function AuthDialog({ open, onOpenChange, onSignedIn, initialMode = "signup" }: {
  open: boolean; onOpenChange: (o: boolean) => void; onSignedIn: () => void; initialMode?: "signup" | "signin";
}) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const demo = async () => {
    setBusy(true);
    setError(null);
    const err = await signInDemo();
    setBusy(false);
    if (err) return setError(err);
    toast.success("Signed in to the demo account");
    onOpenChange(false);
    onSignedIn();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const auth = backend().auth;
    const res = mode === "signup"
      ? await auth.signUp.email({ email: email.trim(), password, name: name.trim() || email.split("@")[0] })
      : await auth.signIn.email({ email: email.trim(), password });
    setBusy(false);
    if (res.error) {
      const code = (res.error as { code?: string }).code ?? "";
      const status = (res.error as { status?: number }).status;
      setError(MESSAGES[code] ?? (status === 0 ? "Can't reach the server. Check your connection and try again." : res.error.message ?? "Something went wrong."));
      return;
    }
    toast.success(mode === "signup" ? "Welcome to duely" : "Welcome back");
    onOpenChange(false);
    onSignedIn();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader className="items-center text-center">
          <LogoMark className="mb-1 size-10" />
          <DialogTitle className="font-heading text-2xl">{mode === "signup" ? "Create your account" : "Welcome back"}</DialogTitle>
          <DialogDescription>{mode === "signup" ? "Free. Takes ten seconds. No credit card." : "Sign in to see your board."}</DialogDescription>
        </DialogHeader>
        <Tabs value={mode} onValueChange={(v) => { setMode(v as typeof mode); setError(null); }}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signup">Sign up</TabsTrigger>
            <TabsTrigger value="signin">Sign in</TabsTrigger>
          </TabsList>
        </Tabs>
        <form onSubmit={submit} className="space-y-3">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" autoComplete="email" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={mode === "signup" ? "new-password" : "current-password"} />
          </div>
          {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={busy} className="h-10 w-full">
            {busy && <Loader2 className="animate-spin" />} {mode === "signup" ? "Create account" : "Sign in"}
          </Button>
        </form>
        <div className="rounded-2xl border border-dashed bg-muted/50 p-3.5">
          <p className="text-sm font-semibold">Just looking? Use the demo account</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">Email: {DEMO.email}<br />Password: {DEMO.password}</p>
          <Button type="button" variant="outline" disabled={busy} onClick={demo} className="mt-2.5 h-9 w-full">Sign in as demo</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
