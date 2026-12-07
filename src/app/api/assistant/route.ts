import { NextResponse } from "next/server";
import { answer, type Snapshot } from "@/lib/assistant";

/**
 * Owner assistant endpoint.
 * The demo answers from built-in rules over the live snapshot the client sends.
 * To use a real model, call your provider here when process.env.ASSISTANT_API_KEY is set.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { question?: string; snapshot?: Snapshot };
  const question = String(body.question ?? "").slice(0, 500);
  const snapshot: Snapshot = body.snapshot ?? { sales: 0, covers: 1, flags: 0, countryCode: "AE" };
  await new Promise((r) => setTimeout(r, 350));
  return NextResponse.json({ answer: answer(question, snapshot) });
}
