// Sufra cloud store: saves the showcase's data (orders, menu, team, faces, waste, shifts, plan).
// MongoDB when MONGODB_URI is set, otherwise Upstash Redis / Vercel KV.
import { backend } from '@/lib/sufra-db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const KEY_OK = /^sufra[-a-z0-9]{0,40}$/;
const MAX = 900_000;
const off = () => Response.json({ configured: false }, { status: 503 });

export async function GET() {
  const b = backend();
  if (!b) return off();
  try {
    const { at, data } = await b.all();
    return Response.json({ configured: true, db: b.name, at, data });
  } catch (e) {
    return Response.json({ configured: true, db: b.name, error: String(e) }, { status: 502 });
  }
}

export async function PUT(req: Request) {
  const b = backend();
  if (!b) return off();
  try {
    const body = await req.json();
    const src = body && typeof body.data === 'object' ? body.data : null;
    if (!src) return Response.json({ error: 'data missing' }, { status: 400 });
    const data: Record<string, string> = {};
    let size = 0;
    for (const [k, v] of Object.entries(src)) {
      if (!KEY_OK.test(k) || typeof v !== 'string') continue;
      size += v.length;
      data[k] = v;
    }
    if (size > MAX) return Response.json({ error: 'too large' }, { status: 413 });
    const at = await b.put(data);
    return Response.json({ ok: true, db: b.name, at, saved: Object.keys(data).length });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}

export async function DELETE() {
  const b = backend();
  if (!b) return off();
  await b.clear();
  return Response.json({ ok: true });
}
