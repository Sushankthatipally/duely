import { generateText } from "ai";
import { z } from "zod";
import { withFallback } from "@/lib/ai";
import { allow, currentUserId } from "@/lib/server-guard";

export const maxDuration = 60;

const Body = z.object({
  question: z.string().min(2).max(500),
  board: z.string().max(30_000),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).max(10).default([]),
});

const INSTRUCTIONS = `You are duely, a calm assistant for a college student's notices (placement drives, exams, fees, scholarships, events).
Answer only from the student's board below. If the board doesn't say, say you don't know. Never invent dates or facts.
Be brief: a short sentence or a few bullet points with the date and the title. Plain English, no em dashes or en dashes.
Dates and times are India time. Today is given at the top of the board.
Notices marked done or skipped are finished: leave them out unless the student asks about them.`;

export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) return Response.json({ error: "Please sign in first." }, { status: 401 });
  if (!allow(`ask:${userId}`, Number(process.env.ASK_LIMIT_PER_HOUR ?? 30))) {
    return Response.json({ error: "That's a lot of questions this hour. Try again in a little while." }, { status: 429 });
  }
  const parsed = Body.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Ask a question about your notices." }, { status: 400 });
  const { question, board, history } = parsed.data;
  try {
    const { text } = await withFallback((model) => generateText({
      model,
      instructions: `${INSTRUCTIONS}\n\nBOARD:\n${board}`,
      messages: [...history, { role: "user", content: question }],
      temperature: 0.2,
      maxOutputTokens: 600,
    }));
    return Response.json({ answer: text.replace(/\s*[\u2014\u2013]\s*/g, ", ") });
  } catch (e) {
    console.error("ask failed", e);
    return Response.json({ error: "Couldn't answer right now. Try again." }, { status: 502 });
  }
}
