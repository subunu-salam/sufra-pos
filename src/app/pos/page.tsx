"use client";

import { useState } from "react";
import clsx from "clsx";
import { Mic, Minus, Percent, Split, Trash2, CreditCard, Banknote, Send, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { MENU, PAIRINGS, RUSH_MENU, menuItem, type Category } from "@/lib/data";
import { money } from "@/lib/format";
import { parseVoiceOrder } from "@/lib/voice";
import { Badge, Button, Card, toneBg } from "@/components/ui";

const CATS: (Category | "Iftar")[] = ["Mains", "Starters", "Drinks", "Desserts"];

export default function PosPage() {
  const s = useStore();
  const [cat, setCat] = useState<Category | "Iftar">("Mains");
  const [phrase, setPhrase] = useState("two chicken mandi one without onion table 7");
  const [listening, setListening] = useState(false);
  const cats = s.rush ? (["Iftar", ...CATS] as const) : CATS;
  const active = s.rush ? cat : cat === "Iftar" ? "Mains" : cat;
  const items = active === "Iftar" ? MENU.filter((m) => RUSH_MENU.includes(m.id)) : MENU.filter((m) => m.category === active);

  const last = s.cart[s.cart.length - 1];
  const pair = last && PAIRINGS[last.id];
  const showPair = pair && !s.cart.some((l) => l.id === pair);

  const listen = () => {
    setListening(true);
    setTimeout(() => {
      setListening(false);
      const { lines, table } = parseVoiceOrder(phrase);
      lines.forEach((l) => s.addToCart(l.id, l.qty, l.note));
      if (table) s.setTableNo(Math.min(12, table));
      s.toast(lines.length ? `Heard ${lines.reduce((n, l) => n + l.qty, 0)} items${table ? ` for table ${table}` : ""}` : `Didn't catch a dish. Try "two chicken mandi table 7".`);
    }, 900);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <section>
        <div className="mb-5 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={clsx("h-10 rounded-full px-4 text-sm transition-colors",
                active === c ? "bg-ink text-paper" : "border border-line bg-paper text-ink-soft hover:text-ink")}>
              {c === "Iftar" ? "Iftar quick menu" : c}
            </button>
          ))}
        </div>
        <div dir={s.arabic ? "rtl" : "ltr"} className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3">
          {items.map((m) => {
            const out = s.soldOut.includes(m.id);
            return (
              <button key={m.id} disabled={out} onClick={() => s.addToCart(m.id)}
                className="group relative flex min-h-[132px] flex-col rounded-xl2 border border-line bg-paper p-4 text-start shadow-soft transition active:scale-[.98] disabled:opacity-45">
                <span className={clsx("mb-3 h-9 w-9 rounded-xl", toneBg[m.tone])} />
                <span className={clsx("text-[15px] font-medium", s.arabic && "font-arabic")}>{s.arabic ? m.ar : m.en}</span>
                <span className="tabular mt-auto pt-2 text-sm text-ink-soft">{money(m.price, s.country)}</span>
                {out ? <Badge tone="blush" className="absolute end-3 top-3">Sold out</Badge>
                  : m.popularity > 75 && <Badge tone="sage" className="absolute end-3 top-3">Popular</Badge>}
              </button>
            );
          })}
        </div>
      </section>

      <Card className="flex flex-col gap-4 p-5 xl:sticky xl:top-24 xl:self-start">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-bone p-1">
          {(["Dine-in", "Takeaway", "Delivery"] as const).map((t) => (
            <button key={t} onClick={() => s.setOrderType(t)}
              className={clsx("h-9 rounded-lg text-sm", s.orderType === t ? "bg-paper font-medium shadow-soft" : "text-ink-soft")}>{t}</button>
          ))}
        </div>
        {s.orderType === "Dine-in" && (
          <label className="flex items-center justify-between text-sm text-ink-soft">Table
            <select value={s.tableNo} onChange={(e) => s.setTableNo(+e.target.value)}
              className="h-9 rounded-lg border border-line bg-paper px-2 text-ink">
              {s.tables.map((t) => <option key={t.n} value={t.n}>Table {t.n} · {t.zone}</option>)}
            </select>
          </label>
        )}

        <div className="rounded-xl border border-line p-2">
          <div className="flex gap-2">
            <input value={phrase} onChange={(e) => setPhrase(e.target.value)} aria-label="Spoken order"
              className="h-10 flex-1 rounded-lg bg-transparent px-2 text-[15px] focus:outline-none" />
            <Button variant="primary" onClick={listen} aria-label="Voice order">
              <Mic size={16} className={clsx(listening && "animate-pulse")} />{listening ? "Listening" : "Speak"}
            </Button>
          </div>
        </div>

        <div className="max-h-[300px] min-h-[80px] overflow-auto">
          {s.cart.length === 0 && <p className="py-6 text-center text-sm text-ink-faint">Tap dishes or speak the order.</p>}
          {s.cart.map((l, i) => {
            const m = menuItem(l.id);
            return (
              <div key={i} className="flex items-center gap-3 border-b border-dashed border-line py-2.5 last:border-0">
                <span className="tabular w-7 text-sm text-ink-soft">{l.qty}×</span>
                <div className="flex-1">
                  <div className={clsx("text-sm font-medium", s.arabic && "font-arabic")}>{s.arabic ? m.ar : m.en}</div>
                  {l.note && <div className="text-xs text-blush-600">{l.note}</div>}
                </div>
                <span className="tabular text-sm">{money(m.price * l.qty, s.country)}</span>
                <button onClick={() => s.removeLine(i)} aria-label="Remove one" className="grid h-7 w-7 place-items-center rounded-lg bg-bone hover:bg-line"><Minus size={14} /></button>
              </div>
            );
          })}
        </div>

        {showPair && (
          <div className="flex items-center gap-3 rounded-xl bg-sage-100 p-3 text-sm text-sage-700">
            <Sparkles size={16} className="flex-none" />
            <span className="flex-1">Most guests add <b>{menuItem(pair).en}</b> with {menuItem(last.id).en}.</span>
            <Button size="sm" variant="primary" onClick={() => s.addToCart(pair)}>Add</Button>
          </div>
        )}

        <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-sm">
          <dt className="text-ink-soft">Subtotal{s.discount ? " · 10% off" : ""}</dt><dd className="tabular text-end">{money(s.totals.sub, s.country)}</dd>
          <dt className="text-ink-soft">{s.country.taxLabel}</dt><dd className="tabular text-end">{money(s.totals.tax, s.country)}</dd>
          <dt className="pt-2 text-lg font-semibold">Total</dt><dd className="tabular pt-2 text-end text-lg font-semibold">{money(s.totals.total, s.country)}</dd>
        </dl>

        <div className="grid grid-cols-3 gap-2">
          <Button variant="outline" size="sm" onClick={s.toggleDiscount}><Percent size={14} />Discount</Button>
          <Button variant="outline" size="sm" onClick={() => s.totals.total && s.toast(`Split three ways: ${money(s.totals.total / 3, s.country)} each`)}><Split size={14} />Split</Button>
          <Button variant="outline" size="sm" onClick={() => s.setCart([])}><Trash2 size={14} />Clear</Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="soft" size="lg" onClick={() => s.pay("Card")}><CreditCard size={17} />Card</Button>
          <Button variant="soft" size="lg" onClick={() => s.pay("Cash")}><Banknote size={17} />Cash</Button>
        </div>
        <Button variant="primary" size="lg" onClick={s.sendToKitchen}><Send size={16} />Send to kitchen</Button>
      </Card>
    </div>
  );
}
