// Storage backends for /api/store. MongoDB is used when MONGODB_URI is set,
// otherwise Upstash Redis / Vercel KV. Both keep the same shape: key -> JSON string.
import { MongoClient } from 'mongodb';

export type Backend = {
  name: string;
  all(): Promise<{ at: number; data: Record<string, string> }>;
  put(data: Record<string, string>): Promise<number>;
  clear(): Promise<void>;
};

/* ---------- MongoDB ---------- */
const MONGO = process.env.MONGODB_URI || '';
const MONGO_DB = process.env.MONGODB_DB || 'sufra';
const g = globalThis as unknown as { _sufraMongo?: Promise<MongoClient> };
function mongo() {
  if (!g._sufraMongo) g._sufraMongo = new MongoClient(MONGO, { maxPoolSize: 5 }).connect();
  return g._sufraMongo;
}
type Doc = { _id: string; v?: string; at?: number };
const mongoBackend: Backend = {
  name: 'mongodb',
  async all() {
    const col = (await mongo()).db(MONGO_DB).collection<Doc>('store');
    const docs = await col.find({}).toArray();
    const data: Record<string, string> = {};
    let at = 0;
    for (const d of docs) {
      if (d._id === '__meta') at = d.at || 0;
      else if (typeof d.v === 'string') data[d._id] = d.v;
    }
    return { at, data };
  },
  async put(data) {
    const col = (await mongo()).db(MONGO_DB).collection<Doc>('store');
    const at = Date.now();
    const ops = Object.entries(data).map(([k, v]) => ({
      updateOne: { filter: { _id: k }, update: { $set: { v, updatedAt: new Date(at) } }, upsert: true },
    }));
    ops.push({ updateOne: { filter: { _id: '__meta' }, update: { $set: { at } } as never, upsert: true } });
    await col.bulkWrite(ops);
    return at;
  },
  async clear() {
    await (await mongo()).db(MONGO_DB).collection('store').deleteMany({});
  },
};

/* ---------- Upstash Redis / Vercel KV ---------- */
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const RTOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
async function redis(cmd: (string | number)[]) {
  const r = await fetch(RURL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${RTOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
    cache: 'no-store',
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `Redis ${r.status}`);
  return j.result;
}
const redisBackend: Backend = {
  name: 'redis',
  async all() {
    const flat: string[] = (await redis(['HGETALL', 'sufra:store'])) || [];
    const data: Record<string, string> = {};
    for (let i = 0; i < flat.length; i += 2) data[flat[i]] = flat[i + 1];
    return { at: Number((await redis(['GET', 'sufra:at'])) || 0), data };
  },
  async put(data) {
    const args = Object.entries(data).flat();
    const at = Date.now();
    if (args.length) await redis(['HSET', 'sufra:store', ...args]);
    await redis(['SET', 'sufra:at', at]);
    return at;
  },
  async clear() {
    await redis(['DEL', 'sufra:store', 'sufra:at']);
  },
};

export function backend(): Backend | null {
  if (MONGO) return mongoBackend;
  if (RURL && RTOKEN) return redisBackend;
  return null;
}
