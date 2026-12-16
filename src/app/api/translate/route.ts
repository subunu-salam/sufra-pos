// Translates a dish name to Arabic for menus, KOTs and receipts (Gemini, free tier).
export const dynamic = 'force-dynamic';
const KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
let model = '';
async function pick() {
  if (process.env.AI_MODEL && process.env.AI_MODEL.startsWith('gemini')) return process.env.AI_MODEL;
  if (model) return model;
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': KEY } });
    const j = await r.json();
    const names: string[] = (j.models || []).map((m: { name: string }) => m.name.replace('models/', '')).filter((n: string) => /^gemini-[\d.]+-flash(-lite)?$/.test(n));
    names.sort((a, b) => (parseFloat(b.split('-')[1]) || 0) - (parseFloat(a.split('-')[1]) || 0) || a.length - b.length);
    model = names[0] || 'gemini-flash-latest';
  } catch { model = 'gemini-flash-latest'; }
  return model;
}
export async function POST(req: Request) {
  if (!KEY) return Response.json({ ar: '', configured: false }, { status: 503 });
  try {
    const { text } = await req.json();
    const t = String(text || '').slice(0, 80).trim();
    if (!t) return Response.json({ ar: '' });
    const m = await pick();
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'Translate restaurant menu item names into the Arabic used on menus in the UAE. Reply with the Arabic name only, no quotes, no transliteration, no explanation.' }] },
        contents: [{ role: 'user', parts: [{ text: t }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 1024 },
      }),
    });
    const j = await r.json();
    const parts = (j.candidates?.[0]?.content?.parts || []) as { text?: string; thought?: boolean }[];
    const ar = parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim().split('\n')[0].replace(/["«»]/g, '');
    return Response.json({ ar });
  } catch (e) {
    return Response.json({ ar: '', error: String(e) }, { status: 502 });
  }
}
