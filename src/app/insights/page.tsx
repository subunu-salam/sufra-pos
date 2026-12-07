"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { useStore } from "@/lib/store";
import { MENU } from "@/lib/data";
import { money } from "@/lib/format";
import { Badge, Card, PageHeader } from "@/components/ui";

type Tone = "sage" | "sky" | "butter" | "blush";
function classify(pop: number, margin: number): [string, Tone] {
  if (pop > 60) return margin > 0.62 ? ["Star", "sage"] : ["Workhorse", "sky"];
  return margin > 0.62 ? ["Puzzle", "butter"] : ["Weak", "blush"];
}

export default function InsightsPage() {
  const s = useStore();
  const [adj, setAdj] = useState<Record<string, number>>({});
  const rows = MENU.filter((m) => m.category !== "Drinks").map((m) => {
    const a = adj[m.id] ?? 0;
    const price = m.price * (1 + a / 100);
    const sold = Math.round(m.popularity * (1 - a * 0.018));
    const margin = (price - m.cost) / price;
    return { m, a, price, sold, margin, profit: (price - m.cost) * sold };
  });
  const total = rows.reduce((n, r) => n + r.profit, 0);

  return (
    <>
      <PageHeader title="Menu insights" sub="Every dish by margin and popularity. Move a price to see tonight's profit before changing the menu."
        action={<div className="text-right"><div className="text-xs text-ink-faint">Projected daily profit</div><div className="tabular text-2xl font-semibold">{money(total, s.country)}</div></div>} />
      <Card className="overflow-x-auto p-2">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="text-left text-ink-faint"><th className="p-3 font-medium">Dish</th><th className="p-3 text-right font-medium">Margin</th><th className="p-3 text-right font-medium">Sold / day</th><th className="p-3 font-medium">Price</th><th className="p-3 text-right font-medium">Profit / day</th></tr></thead>
          <tbody>
            {rows.map(({ m, a, price, sold, margin, profit }) => {
              const [label, tone] = classify(m.popularity, margin);
              return (
                <tr key={m.id} className="border-t border-line">
                  <td className="p-3"><span className="font-medium">{m.en}</span> <Badge tone={tone} className="ml-2">{label}</Badge></td>
                  <td className="tabular p-3 text-right">{Math.round(margin * 100)}%</td>
                  <td className="tabular p-3 text-right">{sold}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <input type="range" min={-15} max={20} value={a} aria-label={`Price change for ${m.en}`}
                        onChange={(e) => setAdj({ ...adj, [m.id]: +e.target.value })} className="w-32 accent-[#5E7A61]" />
                      <span className="tabular">{money(price, s.country)}</span>
                    </div>
                  </td>
                  <td className="tabular p-3 text-right font-medium">{money(profit, s.country)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <div className="mt-5 flex gap-3 rounded-xl2 bg-lilac-100 p-5 text-[15px] text-lilac-600">
        <Lightbulb size={18} className="mt-0.5 flex-none" />
        <p>Raise Chicken Mandi by {money(2, s.country)}. Guests rarely notice on a best seller, and it adds about {money(184, s.country)} profit a day. Fish Harees sells little at a low margin: fold it into the iftar set or take it off.</p>
      </div>
    </>
  );
}
