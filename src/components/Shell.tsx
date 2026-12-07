"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChefHat, LayoutGrid, MonitorSmartphone, QrCode, Smartphone, ShieldCheck, Package, ScanLine, TrendingUp, Building2, UserPlus,
  Wifi, WifiOff, MoonStar, Play, Languages, Square,
} from "lucide-react";
import { Logo } from "./Logo";
import { useStore } from "@/lib/store";
import { COUNTRIES } from "@/lib/data";
import { parseVoiceOrder } from "@/lib/voice";

const NAV = [
  { group: "Service", items: [
    { href: "/pos", label: "Register", icon: MonitorSmartphone },
    { href: "/kitchen", label: "Kitchen", icon: ChefHat, count: "tickets" as const },
    { href: "/floor", label: "Floor", icon: LayoutGrid },
    { href: "/guest", label: "Table ordering", icon: QrCode },
  ]},
  { group: "Owner", items: [
    { href: "/owner", label: "Owner app", icon: Smartphone },
    { href: "/guardian", label: "Guardian", icon: ShieldCheck, count: "flags" as const },
    { href: "/inventory", label: "Inventory", icon: Package },
    { href: "/menu-import", label: "Menu import", icon: ScanLine },
    { href: "/insights", label: "Menu insights", icon: TrendingUp },
  ]},
  { group: "Platform", items: [{ href: "/signup", label: "Sign up", icon: UserPlus }, { href: "/admin", label: "Partners", icon: Building2 }] },
];

export function Shell({ children }: { children: ReactNode }) {
  const s = useStore();
  const path = usePathname();
  const router = useRouter();
  const [time, setTime] = useState("");
  const [playing, setPlaying] = useState(false);
  const storeRef = useRef(s);
  storeRef.current = s;
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const emit = (name: string, detail?: string) => window.dispatchEvent(new CustomEvent(name, { detail }));

  const steps: [string, () => void, number][] = [
    ["/pos", () => storeRef.current.toast("The waiter says the order out loud"), 1800],
    ["/pos", () => {
      const { lines, table } = parseVoiceOrder("two chicken mandi one without onion and a laban table 7");
      storeRef.current.setCart(lines);
      if (table) storeRef.current.setTableNo(table);
      storeRef.current.toast("Voice order understood · table 7");
    }, 2600],
    ["/pos", () => storeRef.current.sendToKitchen(), 2200],
    ["/kitchen", () => storeRef.current.toast("The ticket lands with a predicted wait time"), 3200],
    ["/floor", () => storeRef.current.toast("Table 7 now shows as ordering"), 3000],
    ["/guest", () => storeRef.current.toast("Guests at table 4 split and pay from their phones"), 3400],
    ["/guardian", () => storeRef.current.raiseFlag(), 3400],
    ["/owner", () => emit("sufra:call", "today"), 7000],
    ["/owner", () => { emit("sufra:hangup"); emit("sufra:ask", "Will lamb run out?"); }, 3400],
    ["/inventory", () => storeRef.current.toast("One tap sends the lamb order on WhatsApp"), 3000],
    ["/menu-import", () => emit("sufra:scan"), 5200],
  ];

  const stop = () => { clearTimeout(timer.current); setPlaying(false); };
  const play = () => {
    if (playing) return stop();
    setPlaying(true);
    let i = 0;
    const run = () => {
      if (i >= steps.length) { setPlaying(false); storeRef.current.toast("That's Sufra: every screen, one live restaurant."); return; }
      const [href, fn, wait] = steps[i++];
      router.push(href);
      setTimeout(fn, 350);
      timer.current = setTimeout(run, wait);
    };
    run();
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="border-line bg-paper lg:sticky lg:top-0 lg:h-screen lg:border-r">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <Logo />
          <div className="leading-tight">
            <div className="text-[18px] font-bold tracking-tight">Sufra</div>
            <div className="text-xs text-ink-faint">Restaurant OS</div>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {NAV.map((g) => (
            <div key={g.group} className="flex gap-1 lg:mb-3 lg:flex-col">
              <div className="hidden px-3 pb-1 pt-2 text-xs font-medium text-ink-faint lg:block">{g.group}</div>
              {g.items.map((it) => {
                const active = path.startsWith(it.href);
                const Icon = it.icon;
                const n = it.count === "tickets" ? s.tickets.length : it.count === "flags" ? s.flags.length : 0;
                return (
                  <Link key={it.href} href={it.href}
                    className={clsx("flex h-11 flex-none items-center gap-3 rounded-2xl px-3.5 text-sm transition-colors",
                      active ? "bg-sage-700 font-medium text-paper shadow-lift" : "text-ink-soft hover:bg-bone hover:text-ink")}>
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{it.label}</span>
                    {n > 0 && <span className={clsx("ml-auto rounded-full px-2 text-xs font-semibold", active ? "bg-paper text-sage-700" : "bg-sage-100 text-sage-700")}>{n}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="mx-4 mb-4 hidden rounded-2xl bg-butter-100 p-3 text-xs text-butter-600 lg:block">
          Demo workspace with sample data for Al Bait Mandi.
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-line bg-bone/90 px-5 py-3 backdrop-blur">
          <div className="mr-auto flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-mint-600" />
            <span className="text-sm font-medium">Al Bait Mandi · Dubai Marina</span>
            <span className="tabular text-sm text-ink-faint">{time} · Dinner</span>
          </div>
          <select aria-label="Country" value={s.country.code}
            onChange={(e) => { const c = COUNTRIES.find((x) => x.code === e.target.value)!; s.setCountry(c); s.toast(`${c.name}: prices in ${c.currency}, ${c.taxLabel}`); }}
            className="h-10 rounded-2xl border border-line bg-paper px-3 text-sm focus:outline-none focus:ring-2 focus:ring-sage-400">
            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} · {c.currency}</option>)}
          </select>
          <button onClick={() => s.setArabic(!s.arabic)} className="inline-flex h-10 items-center gap-2 rounded-2xl border border-line bg-paper px-3 text-sm hover:bg-bone">
            <Languages size={16} />{s.arabic ? "English" : <span className="font-arabic">العربية</span>}
          </button>
          <button onClick={s.toggleOffline}
            className={clsx("inline-flex h-10 items-center gap-2 rounded-2xl border px-3 text-sm",
              s.offline ? "border-butter-200 bg-butter-100 text-butter-600" : "border-line bg-paper hover:bg-bone")}>
            {s.offline ? <WifiOff size={16} /> : <Wifi size={16} />}
            {s.offline ? `Offline · ${s.queued} queued` : "Online"}
          </button>
          <button onClick={() => { s.setRush(!s.rush); if (!s.rush) s.toast("Iftar in 25 min. Quick menu on, kitchen told to prep 40 mandi and dates."); }}
            className={clsx("inline-flex h-10 items-center gap-2 rounded-2xl border px-3 text-sm",
              s.rush ? "border-lilac-200 bg-lilac-100 text-lilac-600" : "border-line bg-paper hover:bg-bone")}>
            <MoonStar size={16} />Iftar mode
          </button>
          <button onClick={play} className="inline-flex h-10 items-center gap-2 rounded-2xl bg-ink px-4 text-sm font-medium text-paper hover:opacity-90">
            {playing ? <Square size={14} /> : <Play size={14} />}{playing ? "Stop tour" : "Guided tour"}
          </button>
        </header>
        <main className="p-5 lg:p-8">{children}</main>
      </div>

      <div aria-live="polite" className="fixed bottom-5 right-5 z-50 flex w-[340px] max-w-[calc(100vw-40px)] flex-col gap-2">
        {s.toasts.map((t) => (
          <div key={t.id} className="animate-rise rounded-2xl bg-ink px-4 py-3 text-sm text-paper shadow-soft">{t.text}</div>
        ))}
      </div>
    </div>
  );
}
