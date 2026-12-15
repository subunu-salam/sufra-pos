// Sufra AI: answers owner questions from the live restaurant data the app sends.
// Uses Claude when ANTHROPIC_API_KEY is set, otherwise Gemini when GEMINI_API_KEY is set.
// AI_MODEL overrides the default model of whichever provider is used.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ANTHROPIC = process.env.ANTHROPIC_API_KEY || '';
const GEMINI = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const MODEL = process.env.AI_MODEL || '';

type Turn = { role: 'user' | 'assistant'; text: string };

const SYSTEM = `You are Sufra, the AI assistant inside a restaurant POS used by the owner and managers of Al Bait Grill (Jumeirah, Dubai).
Answer ONLY from the JSON in <data>. It holds today's, 7-day and 30-day sales, payments, channels, items, busy hours, waste, staff on shift, riders, stock and alerts.
Rules:
- Be precise and short: lead with the direct answer and the exact figure, then at most 3 short supporting points. Under 110 words unless asked for detail.
- Use the currency and numbers exactly as in the data (AED, 2 decimals for money is not needed; round sensibly). Never invent figures, names or dates.
- When comparing, give both numbers and the % change.
- If the data does not contain the answer, say so in one sentence and name what would be needed.
- End with one concrete action when it is useful.
- Formatting: plain sentences, **bold** for key numbers, "- " bullets for lists. No headings, no tables, no emojis.
- Reply in the language the user wrote in (English, Arabic or Hindi).`;

async function claude(system: string, turns: Turn[]) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': ANTHROPIC, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL || 'claude-sonnet-5-5',
      max_tokens: 700,
      temperature: 0.2,
      system,
      messages: turns.map((t) => ({ role: t.role, content: t.text })),
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `Claude ${r.status}`);
  return { text: (j.content || []).map((c: { text?: string }) => c.text || '').join('').trim(), model: j.model || MODEL, provider: 'Claude' };
}

async function gemini(system: string, turns: Turn[]) {
  const model = MODEL || 'gemini-2.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: turns.map((t) => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.text }] })),
      generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `Gemini ${r.status}`);
  const text = (j.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || '').join('').trim();
  return { text, model, provider: 'Gemini' };
}

export async function GET() {
  return Response.json({ configured: !!(ANTHROPIC || GEMINI), provider: ANTHROPIC ? 'Claude' : GEMINI ? 'Gemini' : null });
}

export async function POST(req: Request) {
  if (!ANTHROPIC && !GEMINI) return Response.json({ configured: false }, { status: 503 });
  try {
    const b = await req.json();
    const q = String(b?.question || '').slice(0, 600).trim();
    if (!q) return Response.json({ error: 'question missing' }, { status: 400 });
    const ctx = JSON.stringify(b?.context ?? {}).slice(0, 24000);
    const hist: Turn[] = Array.isArray(b?.history)
      ? b.history.slice(-8).filter((t: Turn) => t && (t.role === 'user' || t.role === 'assistant') && typeof t.text === 'string')
          .map((t: Turn) => ({ role: t.role, text: t.text.slice(0, 1500) }))
      : [];
    while (hist.length && hist[0].role !== 'user') hist.shift();
    const turns: Turn[] = [...hist, { role: 'user', text: q }];
    const system = `${SYSTEM}\n\nToday is ${new Date().toDateString()}.\n<data>${ctx}</data>`;
    const out = ANTHROPIC ? await claude(system, turns) : await gemini(system, turns);
    return Response.json({ configured: true, ...out });
  } catch (e) {
    return Response.json({ configured: true, error: String(e instanceof Error ? e.message : e) }, { status: 502 });
  }
}
