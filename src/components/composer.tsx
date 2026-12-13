"use client";
import { ImagePlus, Loader2, Sparkles, Wand2, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Extracted } from "@/lib/extract-schema";
import { sampleExtraction, sampleNotice } from "@/lib/sample";

type Img = { data: string; mediaType: "image/png" | "image/jpeg" | "image/webp"; preview: string };
const MAX_IMAGE = 4 * 1024 * 1024;

export function Composer({ onExtracted, busy, setBusy }: {
  onExtracted: (e: Extracted, sourceText: string) => void; busy: boolean; setBusy: (b: boolean) => void;
}) {
  const [text, setText] = useState("");
  const [image, setImage] = useState<Img | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [sampleText, setSampleText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const takeFile = (file?: File | null) => {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return setError("Use a PNG, JPG or WebP screenshot.");
    if (file.size > MAX_IMAGE) return setError("That image is over 4 MB. Crop it or take a smaller screenshot.");
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setImage({ data: url.split(",")[1], mediaType: file.type as Img["mediaType"], preview: url });
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const run = async () => {
    if (busy || (!text.trim() && !image)) return;
    const isSample = !image && !!sampleText && text.trim() === sampleText.trim();
    if (isSample) { onExtracted(sampleExtraction(), text.trim()); setText(""); setSampleText(""); return; }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() || undefined, image: image ? { data: image.data, mediaType: image.mediaType } : undefined }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error ?? "Something went wrong. Try again.");
      }
      onExtracted(body.extracted as Extracted, text.trim());
      setText("");
      setImage(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); takeFile(e.dataTransfer.files?.[0]); }}
      className={`rounded-3xl border bg-card p-5 shadow-[0_18px_40px_-30px_rgba(20,20,60,0.45)] transition-colors ${drag ? "border-primary ring-4 ring-primary/15" : ""}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold">Add a notice</h2>
        <button type="button" onClick={() => { const s = sampleNotice(); setSampleText(s); setText(s); setImage(null); setError(null); }} disabled={busy}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-primary hover:bg-accent disabled:opacity-50">
          <Wand2 className="size-3.5" /> Try a sample
        </button>
      </div>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={(e) => { const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/")); if (f) { e.preventDefault(); takeFile(f); } }}
        placeholder="Paste a placement mail, exam circular, scholarship notice or WhatsApp forward. You can also paste or drop a screenshot."
        disabled={busy}
        className="min-h-[200px] resize-y rounded-2xl bg-background/60 text-[14px] leading-relaxed"
      />
      {image && (
        <div className="relative mt-3 inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.preview} alt="Notice screenshot" className="max-h-36 rounded-xl border" />
          <button type="button" aria-label="Remove screenshot" onClick={() => setImage(null)} className="absolute -right-2 -top-2 rounded-full border bg-card p-1 shadow-sm"><X className="size-3.5" /></button>
        </div>
      )}
      {error && <p role="alert" className="mt-3 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="mt-4 flex gap-2">
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { takeFile(e.target.files?.[0]); e.target.value = ""; }} />
        <Button type="button" variant="outline" className="h-11 rounded-xl" disabled={busy} onClick={() => fileRef.current?.click()}>
          <ImagePlus /> Screenshot
        </Button>
        <Button type="button" className="h-11 flex-1 rounded-xl text-[15px]" disabled={busy || (!text.trim() && !image)} onClick={run}>
          {busy ? <><Loader2 className="animate-spin" /> Reading the notice...</> : <><Sparkles /> Turn into a plan</>}
        </Button>
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">Tip: press Ctrl/Cmd + V to paste a screenshot straight from WhatsApp or your mail.</p>
    </div>
  );
}
