"use client";

import { useState } from "react";
import clsx from "clsx";
import { Bell, Receipt, Star, Apple } from "lucide-react";
import { useStore } from "@/lib/store";
import { menuItem } from "@/lib/data";
import { money } from "@/lib/format";
import { Card, PageHeader } from "@/components/ui";

const LINES = [
  { id: "cm", qty: 1, guest: "Fatima" },
  { id: "hm", qty: 1, guest: "Fatima" },
  { id: "lm", qty: 1, guest: "Omar" },
  { id: "lmn", qty: 2, guest: "Omar" },
];

export default function GuestPage() {
  const s = useStore();
  const [paid, setPaid] = useState<string[]>([]);
  const [rating, setRating] = useState(0);
  const guests = Array.from(new Set(LINES.map((l) => l.guest)));
  const due = (g: string) => LINES.filter((l) => l.guest === g).reduce((n, l) => n + menuItem(l.id).price * l.qty, 0) * (1 + s.country.tax);
  const allPaid = paid.length === guests.length;

  const payFor = (g: string) => {
    const next = [...paid, g];
    setPaid(next);
    s.toast(`${g} paid ${money(due(g), s.country)} with Apple Pay`);
    if (next.length === guests.length) { s.setTableStatus(4, "free"); s.toast("Table 4 settled and freed on the floor plan"); }
  };

  return (
    <>
      <PageHeader title="Table ordering" sub="Guests scan the QR on the table to see the menu, order, call the waiter and pay. Nothing to download." />
      <div className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[360px] rounded-[40px] border border-line bg-ink p-3 shadow-soft">
          <div className="min-h-[620px] overflow-hidden rounded-[30px] bg-bone">
            <div className="rounded-b-[28px] bg-sage-700 px-5 pb-6 pt-7 text-paper">
              <div className="text-xs opacity-90">Al Bait Mandi</div>
              <div className="text-xl font-semibold">Table 4</div>
            </div>
            <div className="space-y-2 p-4">
              {LINES.map((l, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-paper px-3 py-2.5 text-sm">
                  <div><div className="font-medium">{l.qty}× {menuItem(l.id).en}</div><div className="text-xs text-ink-faint">{l.guest}</div></div>
                  <span className="tabular">{money(menuItem(l.id).price * l.qty, s.country)}</span>
                </div>
              ))}
              <div className="pt-2" />
              {guests.map((g) => paid.includes(g) ? (
                <div key={g} className="rounded-2xl bg-mint-100 py-3 text-center text-sm font-medium text-mint-600">{g} has paid</div>
              ) : (
                <button key={g} onClick={() => payFor(g)} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink text-sm font-medium text-paper">
                  <Apple size={16} />{g} pays {money(due(g), s.country)}
                </button>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button onClick={() => s.toast("Imran has been called to table 4")} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-paper text-sm"><Bell size={15} />Call waiter</button>
                <button onClick={() => { s.setTableStatus(4, "bill"); s.toast("Table 4 asked for the bill"); }} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-paper text-sm"><Receipt size={15} />Ask for bill</button>
              </div>
              {allPaid && (
                <div className="animate-rise rounded-xl bg-paper p-4 text-center">
                  <div className="mb-2 text-sm font-medium">How was your meal?</div>
                  <div className="flex justify-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} aria-label={`${n} stars`}
                        onClick={() => { setRating(n); s.toast(n < 4 ? "Feedback sent privately to the owner with the order details" : "Thank you. Guest invited to leave a Google review"); }}>
                        <Star size={26} className={clsx(n <= rating ? "fill-butter-200 text-butter-600" : "text-line")} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {[
            ["Each guest pays their own share", "Guests pick their dishes and pay with Apple Pay, Google Pay or card. The table settles itself and the floor plan updates."],
            ["Low ratings stay private", "A rating under four stars goes straight to the owner with the order and the server's name, before it turns into a public review."],
            ["One kitchen, every channel", "QR orders reach the same kitchen screen as the register and the delivery apps, so the kitchen sees a single queue."],
          ].map(([t, d]) => (
            <Card key={t} className="p-5"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-[15px] text-ink-soft">{d}</p></Card>
          ))}
        </div>
      </div>
    </>
  );
}
