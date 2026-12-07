"use client";

import clsx from "clsx";
import { ShieldAlert, Zap } from "lucide-react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { Button, Card, Meter, PageHeader } from "@/components/ui";

export default function GuardianPage() {
  const s = useStore();
  const extra = s.flags.length - 3;
  const staff: [string, string, number][] = [["Rashid", "Cashier", 62 + extra * 8], ["Sara", "Cashier", 14], ["Imran", "Waiter", 9], ["Joseph", "Waiter", 6]];
  return (
    <>
      <PageHeader title="Guardian" sub="Watches every bill for leakage: refunds after payment, repeat discounts, cash bills that were never printed and a drawer opened without a sale."
        action={<Button variant="outline" onClick={() => s.raiseFlag()}><Zap size={15} />Simulate an incident</Button>} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-3">
          {s.flags.map((f) => (
            <Card key={f.id} className="animate-rise flex items-start gap-4 p-4">
              <span className={clsx("mt-0.5 grid h-9 w-9 flex-none place-items-center rounded-xl", f.level === "high" ? "bg-blush-100 text-blush-600" : "bg-butter-100 text-butter-600")}>
                <ShieldAlert size={17} />
              </span>
              <div className="flex-1"><div className="font-medium">{f.title}</div><div className="text-sm text-ink-soft">{f.detail}</div></div>
              <span className="text-xs text-ink-faint">{f.time}</span>
            </Card>
          ))}
        </div>
        <div className="space-y-4">
          <Card className="p-5">
            <div className="text-sm text-ink-soft">Leakage stopped this month</div>
            <div className="tabular mt-1 text-4xl font-semibold tracking-tight text-sage-700">{money(s.recovered, s.country)}</div>
            <p className="mt-2 text-xs text-ink-faint">Sample figure for the demo.</p>
          </Card>
          <Card className="p-5">
            <h3 className="mb-4 font-semibold">Staff risk</h3>
            <div className="space-y-3 text-sm">
              {staff.map(([n, r, v]) => (
                <div key={n} className="grid grid-cols-[110px_minmax(0,1fr)_32px] items-center gap-3">
                  <span>{n} <span className="text-ink-faint">· {r}</span></span>
                  <Meter value={v} tone={v > 50 ? "blush" : "sage"} /><span className="tabular text-end">{Math.min(100, v)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
