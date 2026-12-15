/* eslint-disable @typescript-eslint/no-explicit-any */
// Builds a compact, privacy-safe summary of the restaurant's saved data (MongoDB / Redis)
// for Sufra AI. PINs, emails and face signatures are never included.
import { backend } from '@/lib/sufra-db';

type J = any;
const parse = (s?: string) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const r0 = (n: number) => Math.round(n);
const r1 = (n: number) => Math.round(n * 10) / 10;
const DAY = 864e5;

export async function dbContext(tz = 'Asia/Dubai') {
  const b = backend();
  if (!b) return null;
  const { data, at } = await b.all();
  const pos: J = parse(data['sufra-pos-v1']) || {};
  const team: J[] = parse(data['sufra-team']) || [];
  const att: J[] = parse(data['sufra-att']) || [];
  const audit: J[] = parse(data['sufra-audit']) || [];
  const waste: J[] = parse(data['sufra-waste']) || [];
  const clock: Record<string, number> = parse(data['sufra-clock']) || {};
  const now = Date.now();
  const fmt = (t: number) => new Date(t).toLocaleString('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  // today's live orders saved from the tills
  const ord: J[] = Array.isArray(pos.ORD) ? pos.ORD : [];
  const by = (f: (o: J) => string) => ord.reduce((m: Record<string, { orders: number; revenue: number }>, o) => {
    const k = f(o) || 'Unknown'; m[k] = m[k] || { orders: 0, revenue: 0 }; m[k].orders++; m[k].revenue += Number(o.tot) || 0; return m;
  }, {});
  const items: Record<string, { qty: number; revenue: number }> = {};
  ord.filter((o) => o.s === 'Paid').forEach((o) => (o.its || []).forEach((i: J) => {
    const q = Number(i.q) || 1; items[i.n] = items[i.n] || { qty: 0, revenue: 0 }; items[i.n].qty += q; items[i.n].revenue += (Number(i.p) || 0) * q;
  }));
  const paid = ord.filter((o) => o.s === 'Paid');
  const tills = {
    orders: ord.length, paid_orders: paid.length, revenue: r0(paid.reduce((s, o) => s + (Number(o.tot) || 0), 0)),
    voided: ord.filter((o) => o.s === 'Voided').map((o) => ({ no: o.no, total: o.tot, staff: o.st, time: o.tm })),
    refunded: ord.filter((o) => o.s === 'Refunded').map((o) => ({ no: o.no, total: o.tot, staff: o.st, time: o.tm })),
    by_staff: by((o) => o.st), by_payment: by((o) => o.pm), by_channel: by((o) => String(o.ch || '').split(' · ')[0]),
    top_items: Object.entries(items).sort((a, b) => b[1].qty - a[1].qty).slice(0, 10).map(([n, x]) => ({ item: n, qty: x.qty, revenue: r0(x.revenue) })),
  };

  // attendance
  const hrs = (a: J) => ((a.out || now) - a.in) / 36e5;
  const sumFor = (days: number) => {
    const from = now - days * DAY; const per: Record<string, { shifts: number; hours: number; late: number; methods: Record<string, number> }> = {};
    att.filter((a) => a.in >= from).forEach((a) => {
      const p = per[a.name] = per[a.name] || { shifts: 0, hours: 0, late: 0, methods: {} };
      p.shifts++; p.hours += hrs(a); p.methods[a.mIn] = (p.methods[a.mIn] || 0) + 1;
    });
    return Object.fromEntries(Object.entries(per).map(([n, p]) => [n, { ...p, hours: r1(p.hours), avg_shift_h: r1(p.hours / p.shifts) }]));
  };
  const recent = att.slice().sort((a, b) => b.in - a.in).slice(0, 60).map((a) => ({
    name: a.name, staff_id: a.sid, role: a.role, clock_in: fmt(a.in), clock_out: a.out ? fmt(a.out) : 'still on shift', hours: r1(hrs(a)), method: a.mIn + (a.out ? ' / ' + (a.mOut || 'PIN') : ''),
  }));

  return {
    saved_at: at ? fmt(at) : null,
    staff: team.map((s: J[]) => ({ name: s[0], role: s[1], staff_id: s[7], on_shift_since: clock[s[0]] ? fmt(clock[s[0]]) : null })),
    attendance: { on_shift_now: Object.keys(clock), last_7_days: sumFor(7), last_30_days: sumFor(30), recent_shifts: recent },
    till_orders_today: tills,
    stock: (pos.ST || []).map((s: J[]) => ({ item: s[0], on_hand: s[1], level_pct: s[2], runs_out: s[3], supplier: s[4] })),
    delivery_queue: (pos.DQ || []).map((d: J) => ({ app: d.a, id: d.id, amount: d.amt, status: d.st, eta: d.eta, items: (d.items || []).join(', ') })),
    kitchen_tickets: (pos.KDS || []).map((k: J) => ({ order: k.no, from: k.src, waiting_min: r0((k.t || 0) / 60), items: (k.items || []).map((i: J) => i.n + (i.m ? ' (' + i.m + ')' : '') + (i.d ? ' done' : '')).join(', ') })),
    tables: (pos.TB || []).map((t: J[]) => ({ table: t[0], status: t[3], seats: t[4] })),
    guardian_cases: (pos.CASES || []).map((c: J) => ({ level: c.lv === 'hi' ? 'high' : 'medium', title: c.t, who: c.who, amount: c.amt, why: c.why })),
    waste_log: waste.slice(-40).map((w: J) => ({ date: fmt(w.d), item: w.it, qty: w.q + ' ' + w.u, reason: w.r, handled: w.h, cost: w.c })),
    activity_history: audit.slice().sort((a, b) => b.t - a.t).slice(0, 40).map((a: J) => ({ when: fmt(a.t), who: a.who, type: a.cat, what: a.txt })),
    menu_out_of_stock: (pos.ITEMS || []).filter((i: J) => i.out).map((i: J) => i.n),
  };
}
