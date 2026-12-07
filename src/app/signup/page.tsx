"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { COUNTRIES, type Restaurant } from "@/lib/data";
import { Button, Card, PageHeader } from "@/components/ui";

const FLAGS: Record<string, string> = { AE: "🇦🇪", SA: "🇸🇦", KW: "🇰🇼", QA: "🇶🇦", BH: "🇧🇭", OM: "🇴🇲", IN: "🇮🇳" };
const PLANS: { id: Restaurant["plan"]; title: string; text: string; terminals: number }[] = [
  { id: "Starter", title: "Starter", text: "One terminal and a receipt printer", terminals: 1 },
  { id: "Pro", title: "Pro", text: "Terminals, kitchen screen, owner AI assistant", terminals: 3 },
];
const STEPS = ["Country", "Restaurant", "Plan"];
const field = "h-12 w-full rounded-2xl border border-line bg-paper px-4 text-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-400";

export default function SignupPage() {
  const s = useStore();
  const [step, setStep] = useState(0);
  const [code, setCode] = useState("AE");
  const [currency, setCurrency] = useState("AED");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [owner, setOwner] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState<Restaurant["plan"]>("Pro");
  const [done, setDone] = useState(false);
  const country = COUNTRIES.find((c) => c.code === code)!;

  const pickCountry = (c: (typeof COUNTRIES)[number]) => { setCode(c.code); setCurrency(c.currency); };
  const next = () => {
    if (step === 1 && (!name.trim() || !city.trim())) return s.toast("Add the restaurant name and city");
    setStep(step + 1);
  };
  const submit = () => {
    s.addPartner({ name: name.trim(), city: city.trim(), country: country.name, currency, terminals: PLANS.find((p) => p.id === plan)!.terminals, plan, status: "Pending" });
    s.toast(`${name.trim()} registered. It is waiting for approval in Partners.`);
    setDone(true);
  };
  const reset = () => { setStep(0); setName(""); setCity(""); setOwner(""); setPhone(""); setDone(false); };

  return (
    <>
      <PageHeader title="Register a restaurant" sub="Owners choose their country and currency. Sufra sets VAT or GST, receipts and e-invoicing to match, then the Sufra team approves the account and ships the terminals." />
      <Card className="mx-auto max-w-3xl p-6 sm:p-8">
        {done ? (
          <div className="grid justify-items-center gap-4 py-6 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-mint-100 text-mint-600"><Check className="h-8 w-8" /></div>
            <h2 className="text-2xl font-semibold">{name} is registered</h2>
            <p className="max-w-md text-ink-soft">{city}, {country.name} · {currency} · {plan} plan. The account shows as Pending until the Sufra team approves it.</p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={reset}>Register another</Button>
              <Link href="/admin"><Button variant="primary">Open Partners</Button></Link>
            </div>
          </div>
        ) : (
          <>
            <ol className="mb-8 grid grid-cols-3 gap-2">
              {STEPS.map((t, i) => (
                <li key={t} className="grid gap-2">
                  <span className={clsx("h-1.5 rounded-full", i <= step ? "bg-sage-700" : "bg-line")} />
                  <span className={clsx("text-sm", i === step ? "font-semibold" : "text-ink-soft")}>{i + 1}. {t}</span>
                </li>
              ))}
            </ol>

            {step === 0 && (
              <div className="grid gap-5">
                <h2 className="text-xl font-semibold">Where is the restaurant?</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {COUNTRIES.map((c) => (
                    <button key={c.code} onClick={() => pickCountry(c)} aria-pressed={c.code === code}
                      className={clsx("grid gap-1 rounded-2xl border-2 p-4 text-left transition-colors", c.code === code ? "border-sage-700 bg-bone" : "border-line hover:bg-bone")}>
                      <span className="text-2xl">{FLAGS[c.code]}</span>
                      <span className="font-semibold">{c.name}</span>
                      <span className="text-xs text-ink-soft">{c.currency} · {c.taxLabel}</span>
                    </button>
                  ))}
                </div>
                <label className="grid gap-2 text-sm font-medium">Billing currency
                  <select className={field} value={currency} onChange={(e) => setCurrency(e.target.value)}>
                    {COUNTRIES.map((c) => <option key={c.currency}>{c.currency}</option>)}
                  </select>
                </label>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <h2 className="text-xl font-semibold sm:col-span-2">About the restaurant</h2>
                <label className="grid gap-2 text-sm font-medium">Restaurant name<input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Najd Kitchen" /></label>
                <label className="grid gap-2 text-sm font-medium">City<input className={field} value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Riyadh" /></label>
                <label className="grid gap-2 text-sm font-medium">Owner name<input className={field} value={owner} onChange={(e) => setOwner(e.target.value)} /></label>
                <label className="grid gap-2 text-sm font-medium">Mobile (WhatsApp)<input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder={code === "IN" ? "+91" : "+971"} /></label>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-4">
                <h2 className="text-xl font-semibold">Choose a plan</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {PLANS.map((p) => (
                    <button key={p.id} onClick={() => setPlan(p.id)} aria-pressed={p.id === plan}
                      className={clsx("grid gap-1 rounded-2xl border-2 p-5 text-left", p.id === plan ? "border-sage-700 bg-bone" : "border-line hover:bg-bone")}>
                      <span className="text-lg font-semibold">{p.title}</span>
                      <span className="text-sm text-ink-soft">{p.text}</span>
                      <span className="text-xs text-ink-faint">{p.terminals} terminal{p.terminals > 1 ? "s" : ""} included</span>
                    </button>
                  ))}
                </div>
                <p className="text-sm text-ink-soft">{country.name} · {currency} · {country.taxLabel}</p>
              </div>
            )}

            <div className="mt-8 flex justify-between">
              <Button variant="ghost" onClick={() => setStep(step - 1)} disabled={step === 0}>Back</Button>
              {step < 2 ? <Button variant="primary" onClick={next}>Continue</Button> : <Button variant="primary" onClick={submit}>Submit registration</Button>}
            </div>
          </>
        )}
      </Card>
    </>
  );
}
