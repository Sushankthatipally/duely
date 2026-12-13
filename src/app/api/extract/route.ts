import { generateText, Output, type UserContent } from "ai";
import { z } from "zod";
import { withFallback } from "@/lib/ai";
import { ExtractedSchema } from "@/lib/extract-schema";
import { allow, currentUserId } from "@/lib/server-guard";

export const maxDuration = 60;

const Body = z.object({
  text: z.string().max(20_000).optional(),
  image: z.object({ data: z.string().max(6_000_000), mediaType: z.enum(["image/png", "image/jpeg", "image/webp"]) }).optional(),
});

const LIMIT = Number(process.env.EXTRACT_LIMIT_PER_HOUR ?? 20);

const INSTRUCTIONS = `You read notices that college students receive: placement drive mails, internship posts, exam and fee circulars,
scholarship announcements and WhatsApp forwards. Turn the notice into structured data so the student never misses a step.
Rules:
- Use only what the notice says. Never invent dates, links, amounts or conditions. Leave a field null or empty when it is not given.
- Resolve relative dates ("tomorrow", "this Friday") against today's date given below. If a year is missing, use the next occurrence of that date and add a note.
- Times are in India Standard Time unless the notice says otherwise.
- Write plain, short English. Never use em dashes or en dashes.
- Steps are concrete actions in order, each starting with a verb, e.g. "Register on the portal before 5 PM".`;

const noDashes = (s: string) => s.replace(/\s*[\u2014\u2013]\s*/g, ", ").replace(/,\s*,/g, ",");
function clean<T>(v: T): T {
  if (typeof v === "string") return noDashes(v) as T;
  if (Array.isArray(v)) return v.map(clean) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) as T;
  return v;
}

export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) return Response.json({ error: "Please sign in to read notices." }, { status: 401 });
  if (!allow(`extract:${userId}`, LIMIT)) return Response.json({ error: "You've read a lot of notices this hour. Try again in a little while." }, { status: 429 });

  const parsed = Body.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success || (!parsed.data.text?.trim() && !parsed.data.image)) {
    return Response.json({ error: "Paste a notice or add a screenshot first." }, { status: 400 });
  }
  const { text, image } = parsed.data;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const weekday = new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long" });

  const content: UserContent = [{ type: "text", text: `Today is ${weekday}, ${today} (India).\n\nNotice:\n${text?.trim() || "(see the screenshot)"}` }];
  if (image) content.push({ type: "image", image: image.data, mediaType: image.mediaType });

  try {
    const { output } = await withFallback((model) => generateText({
      model,
      instructions: INSTRUCTIONS,
      messages: [{ role: "user", content }],
      output: Output.object({ schema: ExtractedSchema }),
      temperature: 0.1,
      maxOutputTokens: 2500,
    }));
    return Response.json({ extracted: clean(output) });
  } catch (e) {
    console.error("extract failed", e);
    return Response.json({ error: "Couldn't read that notice. Try again, or paste the text instead of a screenshot." }, { status: 502 });
  }
}
