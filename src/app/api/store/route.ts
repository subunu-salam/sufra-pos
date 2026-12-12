// Sufra cloud store: keeps the showcase's saved data (orders, team, faces, waste, shifts, plan)
// in a Redis database (Upstash / Vercel KV) through its REST API. No extra packages needed.
export const dynamic = 'force-dynamic';

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const HASH = 'sufra:store';
const AT = 'sufra:at';
const KEY_OK = /^sufra[-a-z0-9]{0,40}$/;
const MAX = 900_000;

async function redis(cmd: (string | number)[]) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
    cache: 'no-store',
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `Redis ${r.status}`);
  return j.result;
}

const off = () => Response.json({ configured: false }, { status: 503 });

export async function GET() {
  if (!URL_ || !TOKEN) return off();
  try {
    const flat: string[] = (await redis(['HGETALL', HASH])) || [];
    const data: Record<string, string> = {};
    for (let i = 0; i < flat.length; i += 2) data[flat[i]] = flat[i + 1];
    const at = Number((await redis(['GET', AT])) || 0);
    return Response.json({ configured: true, at, data });
  } catch (e) {
    return Response.json({ configured: true, error: String(e) }, { status: 502 });
  }
}

export async function PUT(req: Request) {
  if (!URL_ || !TOKEN) return off();
  try {
    const body = await req.json();
    const data = body && typeof body.data === 'object' ? body.data : null;
    if (!data) return Response.json({ error: 'data missing' }, { status: 400 });
    const args: string[] = [];
    let size = 0;
    for (const [k, v] of Object.entries(data)) {
      if (!KEY_OK.test(k) || typeof v !== 'string') continue;
      size += v.length;
      args.push(k, v);
    }
    if (size > MAX) return Response.json({ error: 'too large' }, { status: 413 });
    const at = Date.now();
    if (args.length) await redis(['HSET', HASH, ...args]);
    await redis(['SET', AT, at]);
    return Response.json({ ok: true, at, saved: args.length / 2 });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}

export async function DELETE() {
  if (!URL_ || !TOKEN) return off();
  await redis(['DEL', HASH, AT]);
  return Response.json({ ok: true });
}
