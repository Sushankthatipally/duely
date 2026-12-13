import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { cookies } from "next/headers";

const WINDOW_MS = 60 * 60 * 1000;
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

/** Soft per-user hourly limit, so a public demo can't run up the AI bill. */
export function allow(key: string, limit: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limit) return false;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.clear();
  return true;
}
