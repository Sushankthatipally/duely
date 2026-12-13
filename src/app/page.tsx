"use client";
import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AuthDialog } from "@/components/auth-dialog";
import { Dashboard } from "@/components/dashboard";
import { Landing } from "@/components/landing";
import { backend } from "@/lib/backend";
import { signInDemo } from "@/lib/demo";
import { toast } from "sonner";

type User = { id: string; name?: string; email?: string };

export default function Home() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [auth, setAuth] = useState<null | "signup" | "signin">(null);

  const refresh = useCallback(() => backend().auth.getSession().then(({ data }) => {
    const u = data?.session?.user;
    setUser(u ? { id: u.id, name: u.name ?? undefined, email: u.email ?? undefined } : null);
  }), []);
  useEffect(() => { refresh(); }, [refresh]);

  if (user === undefined) {
    return <div className="grid flex-1 place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;
  }
  return (
    <div className="flex min-h-screen flex-col">
      {user ? (
        <Dashboard user={user} onSignOut={async () => { await backend().auth.signOut(); setUser(null); }} />
      ) : (
        <Landing onStart={() => setAuth("signup")} onSignIn={() => setAuth("signin")}
          onDemo={async () => { const err = await signInDemo(); if (err) toast.error(err); else refresh(); }} />
      )}
      <AuthDialog key={auth ?? "closed"} open={!!auth} initialMode={auth ?? "signup"} onOpenChange={(o) => !o && setAuth(null)} onSignedIn={refresh} />
    </div>
  );
}
