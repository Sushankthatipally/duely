"use client";
import { createClient } from "@aws-amplifygen3/backend-client-js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- tables are typed at each call site
let client: ReturnType<typeof createClient<any>> | undefined;

/** One client for sign-in and data. Signed in, every query carries the user's JWT, so row level security applies. */
export function backend() {
  if (!client) {
    client = createClient(process.env.AMPLIFY_BACKEND_URL!, process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!, {
      // Keep the session in a cookie on our own host so API routes can check who is signed in.
      auth: { sessionStore: "cookie" },
    });
  }
  return client;
}
