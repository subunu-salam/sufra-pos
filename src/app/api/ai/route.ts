// Sufra AI: answers owner questions from the live restaurant data the app sends.
// Free providers first: Gemini (GEMINI_API_KEY), then Groq (GROQ_API_KEY). Claude (ANTHROPIC_API_KEY) is an optional paid extra.
// If one provider fails or hits its free limit, the next configured one answers.
// AI_MODEL / GROQ_MODEL override the default models.
import { dbContext } from '@/lib/sufra-context';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ANTHROPIC = process.env.ANTHROPIC_API_KEY || '';
const GEMINI = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const MODEL = process.env.AI_MODEL || '';
const GROQ = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

type Turn = { role: 'user' | 'assistant'; text: string };

const SYSTEM = `You are Sufra AI, the analyst inside the POS of Al Bait Grill (Jumeirah, Dubai). You talk to the owner and managers.

You get two data sources:
1. <database> — the restaurant's saved records from its database: staff (no PINs), attendance and shift history (Face ID / PIN clock-ins), today's till orders (with voids and refunds), stock levels, delivery queue, kitchen tickets, tables, Guardian fraud cases, waste log and the activity history (who changed what).
2. <analytics> — sales analytics for today, 7 and 30 days: revenue, orders, payments, channels, categories, items, busy hours, plus the menu.

How to answer:
- First decide which source answers the question. Staff, attendance, stock, voids, refunds, deliveries, kitchen, fraud and "who did what" come from <database>. Sales trends and period comparisons come from <analytics>.
- Lead with the direct answer in one sentence with the exact figure(s), in bold. Then up to 4 short bullets with the supporting numbers. Then one line starting "Next step:" with a concrete action when useful.
- Do the arithmetic carefully (sums, averages, % change = (new − old) / old). Round money to whole AED and hours to one decimal. Always give both numbers when comparing.
- Name people, order numbers, items and times exactly as they appear. Never invent data. If the answer is not in the data, say what is missing in one sentence.
- If a question is ambiguous (e.g. "this week"), use the last 7 days and say so in a few words.
- Under 120 words unless the user asks for detail or a full list. No headings, no tables, no emojis. Use **bold** and "- " bullets only.
- Reply in the language of the question (English, Arabic or Hindi). Keep AED and numbers in Western digits.`;

async function claude(system: string, turns: Turn[]) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': ANTHROPIC, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL || 'claude-sonnet-5-5',
      max_tokens: 1200,
      temperature: 0.2,
      system,
      messages: turns.map((t) => ({ role: t.role, content: t.text })),
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `Claude ${r.status}`);
  return { text: (j.content || []).map((c: { text?: string }) => c.text || '').join('').trim(), model: j.model || MODEL, provider: 'Claude' };
}

// Google retires Gemini versions often, so pick the newest stable Flash model this key can use.
let gModel = '';
async function geminiModel() {
  if (MODEL) return MODEL;
  if (gModel) return gModel;
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': GEMINI } });
    const j = await r.json();
    const names: string[] = (j.models || [])
      .filter((m: { supportedGenerationMethods?: string[] }) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m: { name: string }) => m.name.replace('models/', ''))
      .filter((n: string) => /^gemini-[\d.]+-flash$/.test(n));
    const ver = (n: string) => parseFloat(n.split('-')[1]) || 0;
    names.sort((a, b) => ver(b) - ver(a));
    gModel = names[0] || 'gemini-flash-latest';
  } catch {
    gModel = 'gemini-flash-latest';
  }
  return gModel;
}

async function gemini(system: string, turns: Turn[]) {
  const model = await geminiModel();
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: turns.map((t) => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.text }] })),
      generationConfig: { temperature: 0.2, maxOutputTokens: 6144 },
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `Gemini ${r.status}`);
  const parts = (j.candidates?.[0]?.content?.parts || []) as { text?: string; thought?: boolean }[];
  const text = parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim();
  if (!text) throw new Error(`Gemini ${model} gave no text (${j.candidates?.[0]?.finishReason || j.promptFeedback?.blockReason || 'unknown'})`);
  return { text, model, provider: 'Gemini' };
}

async function groq(system: string, turns: Turn[]) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${GROQ}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.2,
      max_tokens: 1200,
      messages: [{ role: 'system', content: system }, ...turns.map((t) => ({ role: t.role, content: t.text }))],
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `Groq ${r.status}`);
  return { text: String(j.choices?.[0]?.message?.content || '').trim(), model: GROQ_MODEL, provider: 'Groq' };
}

const chain = () =>
  [GEMINI && gemini, GROQ && groq, ANTHROPIC && claude].filter(Boolean) as ((s: string, t: Turn[]) => Promise<{ text: string; model: string; provider: string }>)[];

export async function GET() {
  const p = GEMINI ? 'Gemini' : GROQ ? 'Groq' : ANTHROPIC ? 'Claude' : null;
  return Response.json({ configured: !!p, provider: p, model: GEMINI ? await geminiModel().catch(() => null) : null });
}

export async function POST(req: Request) {
  if (!chain().length) return Response.json({ configured: false }, { status: 503 });
  try {
    const b = await req.json();
    const q = String(b?.question || '').slice(0, 600).trim();
    if (!q) return Response.json({ error: 'question missing' }, { status: 400 });
    const ctx = JSON.stringify(b?.context ?? {}).slice(0, 22000);
    let db = '';
    try { const d = await dbContext(); if (d) db = JSON.stringify(d).slice(0, 30000); } catch (e) { console.error('[sufra-ai] db', e); }
    const hist: Turn[] = Array.isArray(b?.history)
      ? b.history.slice(-8).filter((t: Turn) => t && (t.role === 'user' || t.role === 'assistant') && typeof t.text === 'string')
          .map((t: Turn) => ({ role: t.role, text: t.text.slice(0, 1500) }))
      : [];
    while (hist.length && hist[0].role !== 'user') hist.shift();
    const turns: Turn[] = [...hist, { role: 'user', text: q }];
    const system = `${SYSTEM}\n\nNow in Dubai: ${new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dubai', dateStyle: 'full', timeStyle: 'short' })}.\n<database>${db || 'not connected'}</database>\n<analytics>${ctx}</analytics>`;
    let last = '';
    for (const call of chain()) {
      try {
        const out = await call(system, turns);
        if (out.text) return Response.json({ configured: true, ...out });
      } catch (e) {
        last = String(e instanceof Error ? e.message : e);
        console.error('[sufra-ai]', last);
      }
    }
    return Response.json({ configured: true, error: last || 'no answer' }, { status: 502 });
  } catch (e) {
    return Response.json({ configured: true, error: String(e instanceof Error ? e.message : e) }, { status: 502 });
  }
}
