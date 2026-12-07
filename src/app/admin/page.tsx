"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Badge, Button, Card, PageHeader } from "@/components/ui";

export default function AdminPage() {
  const s = useStore();
  const list = s.partners;
  const setList = s.setPartners;
  const approve = (i: number) => {
    setList(list.map((r, k) => (k === i ? { ...r, status: "Live" } : r)));
    s.toast(`${list[i].name} approved. Terminals assigned and login sent.`);
  };
  const live = list.filter((r) => r.status === "Live").length;
  return (
    <>
      <PageHeader title="Partners" sub="Restaurants sign up and choose their country and currency. The Sufra team approves them and assigns terminals." action={<Link href="/signup"><Button variant="primary">New sign-up</Button></Link>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[["Live restaurants", live], ["Awaiting approval", list.length - live], ["Terminals deployed", list.filter((r) => r.status === "Live").reduce((n, r) => n + r.terminals, 0)]].map(([k, v]) => (
          <Card key={k} className="p-5"><div className="text-sm text-ink-soft">{k}</div><div className="tabular mt-1 text-3xl font-semibold">{v}</div></Card>
        ))}
      </div>
      <Card className="overflow-x-auto p-2">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="text-left text-ink-faint">{["Restaurant", "Location", "Currency", "Terminals", "Plan", "Status", ""].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {list.map((r, i) => (
              <tr key={r.name} className="border-t border-line">
                <td className="p-3 font-medium">{r.name}</td>
                <td className="p-3 text-ink-soft">{r.city}, {r.country}</td>
                <td className="p-3">{r.currency}</td>
                <td className="tabular p-3">{r.terminals} + kitchen screen</td>
                <td className="p-3">{r.plan}</td>
                <td className="p-3"><Badge tone={r.status === "Live" ? "sage" : "butter"}>{r.status}</Badge></td>
                <td className="p-3 text-right">{r.status === "Pending" && <Button size="sm" variant="primary" onClick={() => approve(i)}>Approve</Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
