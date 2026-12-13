// Keeps the Amplify free-plan backend from pausing when nobody uses the app for a week.
// Signs in to the public demo account and reads one row, like a real visit.
import { createClient } from "@aws-amplifygen3/backend-client-js";

const url = process.env.AMPLIFY_BACKEND_URL;
const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Set AMPLIFY_BACKEND_URL and AMPLIFY_BACKEND_PUBLISHABLE_KEY");

const health = await fetch(`${url}/health`);
console.log("health", health.status);

const client = createClient(url, key, { auth: { sessionStore: "memory" } });
const { error } = await client.auth.signIn.email({ email: "demo@duely.app", password: "admin123" });
if (error) throw new Error(`sign in failed: ${error.message ?? error.code}`);
const { data, error: readError } = await client.from("notices").select("id").limit(1);
if (readError) throw new Error(`read failed: ${readError.message}`);
console.log("ok, rows:", data?.length ?? 0);
