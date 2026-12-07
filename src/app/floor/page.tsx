"use client";

import clsx from "clsx";
import { useStore } from "@/lib/store";
import type { TableStatus } from "@/lib/data";
import { PageHeader } from "@/components/ui";

const STYLE: Record<TableStatus, { label: string; cls: string; dot: string }> = {
  free: { label: "Free", cls: "bg-paper text-ink-soft border-line", dot: "bg-line" },
  seated: { label: "Seated", cls: "bg-sky-100 text-sky-600 border-sky-200", dot: "bg-sky-200" },
  ordering: { label: "Ordering", cls: "bg-butter-100 text-butter-600 border-butter-200", dot: "bg-butter-200" },
  bill: { label: "Bill requested", cls: "bg-blush-100 text-blush-600 border-blush-200 animate-breathe", dot: "bg-blush-200" },
};
const ORDER: TableStatus[] = ["free", "seated", "ordering", "bill"];

export default function FloorPage() {
  const s = useStore();
  const zones = ["Hall", "Majlis", "Terrace"] as const;
  const count = (st: TableStatus) => s.tables.filter((t) => t.status === st).length;

  return (
    <>
      <PageHeader title="Floor" sub="Live status of every table. Tap a table to move it to the next status." />
      <div className="mb-6 flex flex-wrap gap-5 text-sm">
        {ORDER.map((st) => (
          <span key={st} className="flex items-center gap-2 text-ink-soft">
            <span className={clsx("h-3 w-3 rounded-full", STYLE[st].dot)} />{STYLE[st].label}
            <span className="tabular font-medium text-ink">{count(st)}</span>
          </span>
        ))}
      </div>
      <div className="space-y-6">
        {zones.map((z) => (
          <section key={z} className="rounded-xl2 border border-line bg-[#EFEBE3] p-5">
            <h2 className="mb-4 text-sm font-medium text-ink-soft">{z}</h2>
            <div className="flex flex-wrap gap-4">
              {s.tables.filter((t) => t.zone === z).map((t) => (
                <button key={t.n}
                  onClick={() => s.setTableStatus(t.n, ORDER[(ORDER.indexOf(t.status) + 1) % 4])}
                  className={clsx("flex flex-col items-center justify-center border-2 transition",
                    t.shape === "round" && "h-28 w-28 rounded-full",
                    t.shape === "square" && "h-28 w-28 rounded-2xl",
                    t.shape === "long" && "h-28 w-56 rounded-2xl",
                    STYLE[t.status].cls)}>
                  <span className="text-lg font-semibold">T{t.n}</span>
                  <span className="text-xs">{STYLE[t.status].label}</span>
                  <span className="mt-0.5 text-[11px] opacity-70">{t.seats} seats</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
