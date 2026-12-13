import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import type { LanguageModel } from "ai";

type Named = { name: string; model: LanguageModel };

/** Every model this deployment can use: Amazon Nova on Bedrock, and Gemini when a key is set. */
function available(): Named[] {
  const list: Named[] = [];
  const bedrock = createAmazonBedrock({ region: process.env.BEDROCK_REGION ?? "us-east-1", credentialProvider: fromNodeProviderChain() });
  list.push({ name: "bedrock", model: bedrock(process.env.BEDROCK_MODEL_ID ?? process.env.AI_MODEL_ID ?? "us.amazon.nova-lite-v1:0") });
  if (process.env.GEMINI_API_KEY) {
    list.push({ name: "gemini", model: createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY })(process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite") });
  }
  return list;
}

/** Models in the order AI_ORDER gives (default: bedrock, then gemini). */
export function models(): Named[] {
  const order = (process.env.AI_ORDER ?? "bedrock,gemini").split(",").map((s) => s.trim());
  return available().sort((a, b) => (order.indexOf(a.name) + 99) % 100 - (order.indexOf(b.name) + 99) % 100);
}

/** Runs the call on each model in turn until one works. */
export async function withFallback<T>(run: (model: LanguageModel) => Promise<T>): Promise<T> {
  let last: unknown;
  for (const { name, model } of models()) {
    try { return await run(model); } catch (e) { last = e; console.error(`ai call failed on ${name}:`, e instanceof Error ? e.message : e); }
  }
  throw last;
}
