import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { cookies, headers } from "next/headers";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const hits = new Map<string, number[]>();

/** The signed-in user's id from the session cookie, or null. */
export async function currentUserId(): Promise<string | null> {
  const auth = createServerAuth({
    baseUrl: `${process.env.AMPLIFY_BACKEND_URL}/auth`,
    publishableKey: process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!,
    cookies: await cookies(),
  });
  const { data } = await auth.getSession();
  return data?.session?.user?.id ?? null;
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "unknown").split(",")[0].trim();
}

function take(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.clear();
  return true;
}

/**
 * Guards an AI route so a public demo can't burn through the model quota:
 * a per user and a per IP hourly limit, and one daily cap for all AI calls together.
 */
export async function allowAi(route: "extract" | "ask", userId: string): Promise<string | null> {
  const perHour = Number(route === "extract" ? process.env.EXTRACT_LIMIT_PER_HOUR ?? 6 : process.env.ASK_LIMIT_PER_HOUR ?? 12);
  const dailyCap = Number(process.env.AI_DAILY_CAP ?? 150);
  const ip = await clientIp();
  if (!take(`${route}:user:${userId}`, perHour, HOUR) || !take(`${route}:ip:${ip}`, perHour, HOUR)) {
    return route === "extract" ? "You've read a lot of notices this hour. Try again in a little while." : "That's a lot of questions this hour. Try again in a little while.";
  }
  if (!take("ai:all", dailyCap, DAY)) return "duely has hit its AI limit for today. Try again tomorrow.";
  return null;
}
