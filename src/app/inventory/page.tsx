"use client";

import { useState } from "react";
import { MessageCircle, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { STOCK } from "@/lib/data";
import { Button, Card, Meter, PageHeader } from "@/components/ui";

export default function InventoryPage() {
  const s = useStore();
  const [sent, setSent] = useState<string[]>([]);
  return (
    <>
      <PageHeader title="Inventory" sub="Forecast from tonight's orders, the day of the week and the Ramadan pattern. Reorders go to suppliers on WhatsApp." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="p-5">
          <div className="space-y-4">
            {STOCK.map((it) => {
              const pct = (it.onHand / it.needed) * 100;
              return (
                <div key={it.name} className="grid grid-cols-[120px_minmax(0,1fr)_auto] items-center gap-4 text-sm">
                  <span className="font-medium">{it.name}</span>
                  <Meter value={pct} tone={pct < 35 ? "blush" : pct < 60 ? "butter" : "sage"} />
                  <span className="tabular text-ink-soft">{it.onHand} {it.unit} · runs out {it.runsOut}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-6 rounded-xl bg-butter-100 p-4 text-sm text-butter-600">
            Waste today: 3.2 kg of rice thrown away after lunch. Lunch prep has been over by about 20% three days running.
          </div>
        </Card>
        <div className="space-y-3">
          <h3 className="font-semibold">Suggested orders</h3>
          {STOCK.filter((it) => it.reorder).map((it) => (
            <Card key={it.name} className="p-4">
              <div className="font-medium">{it.reorder} {it.unit} {it.name}</div>
              <div className="text-sm text-ink-soft">{it.supplier} · runs out {it.runsOut}</div>
              <Button className="mt-3 w-full" variant={sent.includes(it.name) ? "soft" : "primary"} disabled={sent.includes(it.name)}
                onClick={() => { setSent([...sent, it.name]); s.toast(`Order for ${it.name.toLowerCase()} sent to ${it.supplier} on WhatsApp`); }}>
                {sent.includes(it.name) ? <><Check size={15} />Sent</> : <><MessageCircle size={15} />Send on WhatsApp</>}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
