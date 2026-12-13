"use client";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { backend } from "@/lib/backend";
import type { Profile } from "@/lib/types";

export function ProfileDialog({ open, onOpenChange, profile, userId, onSaved }: {
  open: boolean; onOpenChange: (o: boolean) => void; profile: Profile | null; userId: string; onSaved: (p: Profile) => void;
}) {
  // The parent remounts this dialog each time it opens, so the form starts from the saved profile.
  const [f, setF] = useState(() => ({
    full_name: profile?.full_name ?? "", college: profile?.college ?? "", degree: profile?.degree ?? "",
    branch: profile?.branch ?? "", grad_year: profile?.grad_year?.toString() ?? "", cgpa: profile?.cgpa?.toString() ?? "",
    backlogs: (profile?.backlogs ?? 0).toString(),
  }));
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const cgpa = f.cgpa ? Number(f.cgpa) : null;
    if (cgpa != null && (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10)) return toast.error("CGPA should be between 0 and 10.");
    setBusy(true);
    const row = {
      id: userId, full_name: f.full_name.trim() || null, college: f.college.trim() || null, degree: f.degree.trim() || null,
      branch: f.branch.trim() || null, grad_year: f.grad_year ? Number(f.grad_year) : null, cgpa, backlogs: Number(f.backlogs) || 0,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await backend().from("profiles").upsert(row, { onConflict: "id" }).select().single();
    setBusy(false);
    if (error) return toast.error("Couldn't save your profile. Try again.");
    toast.success("Profile saved. Eligibility checks now use it.");
    onSaved(data as Profile);
    onOpenChange(false);
  };

  const field = (k: keyof typeof f, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} value={f[k]} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Your profile</DialogTitle>
          <DialogDescription>Used only to check if you're eligible for a notice. Only you can see it.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="grid grid-cols-2 gap-3">
          <div className="col-span-2">{field("full_name", "Name", { placeholder: "Your name" })}</div>
          <div className="col-span-2">{field("college", "College", { placeholder: "e.g. Riverside Institute of Technology" })}</div>
          {field("degree", "Degree", { placeholder: "B.Tech" })}
          {field("branch", "Branch", { placeholder: "e.g. IT, CSE, ECE" })}
          {field("grad_year", "Graduation year", { type: "number", min: 2000, max: 2100, placeholder: "2027" })}
          {field("cgpa", "CGPA (out of 10)", { type: "number", step: "0.01", min: 0, max: 10, placeholder: "8.3" })}
          {field("backlogs", "Active backlogs", { type: "number", min: 0 })}
          <div className="col-span-2 flex justify-end pt-2">
            <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Save profile</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
