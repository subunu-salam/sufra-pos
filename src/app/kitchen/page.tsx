"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { Check, Timer } from "lucide-react";
import { useStore } from "@/lib/store";
import { menuItem } from "@/lib/data";
import { clock } from "@/lib/format";
import { Button, PageHeader } from "@/components/ui";

export default function KitchenPage() {
  const s = useStore();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);

  return (
    <>
      <PageHeader title="Kitchen" sub="Tickets turn amber at 8 minutes and rose at 12. Wait times are predicted from the current load, not a fixed number." />
      {s.tickets.length === 0 && <p className="text-ink-faint">No open tickets.</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
        {s.tickets.map((t, i) => {
          const age = now - t.createdAt;
          const mins = age / 60000;
          const state = mins > 12 ? "late" : mins > 8 ? "warn" : "ok";
          return (
            <article key={t.no} className={clsx("animate-rise overflow-hidden rounded-xl2 border bg-paper shadow-soft",
              state === "late" ? "border-blush-200" : state === "warn" ? "border-butter-200" : "border-line")}>
              <header className={clsx("flex items-center justify-between px-4 py-3",
                state === "late" ? "bg-blush-100 text-blush-600" : state === "warn" ? "bg-butter-100 text-butter-600" : "bg-sage-100 text-sage-700")}>
                <span className="font-semibold">#{t.no} · {t.table ? `Table ${t.table}` : t.channel}</span>
                <span className="tabular flex items-center gap-1 text-sm"><Timer size={14} />{clock(age)}</span>
              </header>
              <ul className="space-y-1.5 px-4 py-3 text-[15px]">
                {t.lines.map((l, k) => (
                  <li key={k}><span className="tabular mr-2 text-ink-soft">{l.qty}×</span>{menuItem(l.id).en}
                    {l.note && <span className="ml-2 rounded bg-blush-100 px-1.5 text-xs text-blush-600">{l.note}</span>}</li>
                ))}
              </ul>
              <footer className="flex items-center justify-between border-t border-line px-4 py-3">
                <span className="text-xs text-ink-soft">Ready in ~{Math.max(2, Math.round(9 + i * 2 - mins))} min</span>
                <Button size="sm" variant="primary" onClick={() => s.bump(t.no)}><Check size={14} />Ready</Button>
              </footer>
            </article>
          );
        })}
      </div>
    </>
  );
}
