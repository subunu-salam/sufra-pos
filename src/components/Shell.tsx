"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Bell, Search, SlidersHorizontal, Play, Square, Wifi, WifiOff, MoonStar, Languages, Zap, PanelLeftClose, PanelLeftOpen,
  MoreHorizontal, ChevronDown, Check, Globe, ExternalLink,
} from "lucide-react";
import { Logo } from "./Logo";
import { NAV, ALL_NAV, MOBILE_TABS } from "./nav";
import { CommandPalette, type PaletteAction } from "./CommandPalette";
import { useStore } from "@/lib/store";
import { COUNTRIES } from "@/lib/data";
import { parseVoiceOrder } from "@/lib/voice";

function Switch({ on, onChange, label, icon }: { on: boolean; onChange: () => void; label: string; icon: ReactNode }) {
  return (
    <button onClick={onChange} role="switch" aria-checked={on} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm hover:bg-bone">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-bone text-ink-soft">{icon}</span>
      <span className="flex-1">{label}</span>
      <span className={clsx("relative h-6 w-10 rounded-full transition-colors", on ? "bg-sage-700" : "bg-line")}>
        <span className={clsx("absolute top-0.5 h-5 w-5 rounded-full bg-paper shadow transition-all", on ? "left-[18px]" : "left-0.5")} />
      </span>
    </button>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const s = useStore();
  const path = usePathname();
  const router = useRouter();
  const [time, setTime] = useState("");
  const [playing, setPlaying] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const [settings, setSettings] = useState(false);
  const storeRef = useRef(s);
  storeRef.current = s;
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const current = ALL_NAV.find((n) => path.startsWith(n.href));

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      if (e.key === "Escape") setSettings(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setSettings(false), [path]);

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

  const toggleRush = () => { s.setRush(!s.rush); if (!s.rush) s.toast("Iftar in 25 min. Quick menu on, kitchen told to prep 40 mandi and dates."); };
  const toggleArabic = () => s.setArabic(!s.arabic);

  const actions: PaletteAction[] = useMemo(() => [
    { id: "tour", label: playing ? "Stop guided tour" : "Start guided tour", hint: "Walk through every screen in 40 seconds", icon: Play, run: play },
    { id: "offline", label: s.offline ? "Go back online" : "Simulate offline", hint: "Keep selling with no internet", icon: WifiOff, run: s.toggleOffline },
    { id: "arabic", label: s.arabic ? "Show menu in English" : "Show menu in Arabic", hint: "Right-to-left menu", icon: Languages, run: toggleArabic },
    { id: "iftar", label: s.rush ? "Turn off Iftar mode" : "Turn on Iftar mode", hint: "Ramadan quick menu and prep list", icon: MoonStar, run: toggleRush },
    { id: "incident", label: "Simulate a Guardian incident", hint: "Raise a live fraud alert", icon: Zap, run: () => s.raiseFlag() },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [playing, s.offline, s.arabic, s.rush]);

  const navLink = (href: string) => {
    const it = ALL_NAV.find((n) => n.href === href)!;
    const Icon = it.icon;
    const active = path.startsWith(href);
    const n = it.count === "tickets" ? s.tickets.length : it.count === "flags" ? s.flags.length : 0;
    return (
      <Link key={href} href={href} title={collapsed ? it.label : undefined}
        className={clsx("group relative flex h-11 items-center gap-3 rounded-2xl px-2 text-sm transition-colors",
          active ? "bg-sage-100 font-semibold text-ink" : "text-ink-soft hover:bg-bone hover:text-ink", collapsed && "justify-center")}>
        <span className={clsx("grid h-8 w-8 flex-none place-items-center rounded-xl transition-colors",
          active ? "bg-sage-700 text-paper shadow-lift" : "bg-bone text-ink-soft group-hover:bg-paper")}>
          <Icon size={16} strokeWidth={2} />
        </span>
        {!collapsed && <span className="truncate">{it.label}</span>}
        {n > 0 && (collapsed
          ? <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sage-700" />
          : <span className="ml-auto rounded-full bg-paper px-2 text-xs font-semibold text-sage-700 shadow-soft">{n}</span>)}
      </Link>
    );
  };

  return (
    <div className={clsx("min-h-screen lg:grid", collapsed ? "lg:grid-cols-[84px_minmax(0,1fr)]" : "lg:grid-cols-[256px_minmax(0,1fr)]")}>
      {/* Sidebar */}
      <aside className="hidden border-r border-line bg-paper lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className={clsx("flex items-center gap-3 px-5 pb-4 pt-5", collapsed && "justify-center px-0")}>
          <Logo />
          {!collapsed && <div className="leading-tight"><div className="text-[18px] font-bold tracking-tight">Sufra</div><div className="text-xs text-ink-faint">Restaurant OS</div></div>}
        </div>
        <div className="px-4 pb-2">
          <button onClick={() => setPalette(true)}
            className={clsx("flex h-10 w-full items-center gap-2 rounded-2xl bg-bone px-3 text-sm text-ink-faint hover:text-ink", collapsed && "justify-center px-0")}>
            <Search size={16} />{!collapsed && <><span className="flex-1 text-left">Search</span><kbd className="rounded-md bg-paper px-1.5 text-[11px] shadow-soft">Ctrl K</kbd></>}
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 py-2">
          {NAV.map((g) => (
            <div key={g.group} className="mb-4">
              {!collapsed ? <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{g.group}</div> : <div className="mx-auto mb-2 h-px w-6 bg-line" />}
              <div className="space-y-1">{g.items.map((i) => navLink(i.href))}</div>
            </div>
          ))}
        </nav>
        <div className="border-t border-line p-4">
          <a href="/showcase" title="Full showcase"
            className={clsx("mb-3 flex h-10 items-center gap-2 rounded-2xl bg-butter-100 px-3 text-xs font-medium text-butter-600 hover:bg-butter-200", collapsed && "justify-center px-0")}>
            <ExternalLink size={15} />{!collapsed && "Open full showcase"}
          </a>
          <div className={clsx("flex items-center gap-3", collapsed && "justify-center")}>
            <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl bg-butter-200 text-sm font-bold">RK</span>
            {!collapsed && <div className="flex-1 leading-tight"><div className="text-sm font-semibold">Rashid Khan</div><div className="text-xs text-ink-faint">Cashier · Al Bait Mandi</div></div>}
          </div>
          <button onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl text-xs text-ink-faint hover:bg-bone hover:text-ink">
            {collapsed ? <PanelLeftOpen size={16} /> : <><PanelLeftClose size={16} />Collapse</>}
          </button>
        </div>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-line bg-bone/85 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden"><Logo className="h-8 w-8" /></div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-sm">
                <span className="hidden text-ink-faint sm:inline">{ALL_NAV.find((n) => n.href === current?.href)?.group ?? "Sufra"}</span>
                <span className="hidden text-line sm:inline">/</span>
                <span className="truncate font-semibold">{current?.label ?? "Sufra"}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-faint">
                <span className={clsx("h-1.5 w-1.5 rounded-full", s.offline ? "bg-butter-600" : "bg-mint-600")} />
                <span className="truncate">Al Bait Mandi, Dubai Marina · <span className="tabular">{time}</span> · Dinner</span>
              </div>
            </div>
            {s.offline && <span className="hidden items-center gap-1.5 rounded-full bg-butter-100 px-3 py-1.5 text-xs font-medium text-butter-600 sm:flex"><WifiOff size={13} />Offline · {s.queued} queued</span>}
            {s.rush && <span className="hidden items-center gap-1.5 rounded-full bg-lilac-100 px-3 py-1.5 text-xs font-medium text-lilac-600 sm:flex"><MoonStar size={13} />Iftar mode</span>}
            <button onClick={() => setPalette(true)} aria-label="Search" className="grid h-10 w-10 place-items-center rounded-2xl bg-paper shadow-soft lg:hidden"><Search size={18} /></button>
            <Link href="/guardian" aria-label="Alerts" className="relative grid h-10 w-10 place-items-center rounded-2xl bg-paper shadow-soft hover:text-sage-700">
              <Bell size={18} />
              {s.flags.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-sage-700 px-1 text-[10px] font-bold text-paper">{s.flags.length}</span>}
            </Link>
            <div className="relative">
              <button onClick={() => setSettings(!settings)} aria-expanded={settings}
                className="flex h-10 items-center gap-2 rounded-2xl bg-paper px-3 text-sm shadow-soft hover:text-sage-700">
                <SlidersHorizontal size={17} /><span className="hidden sm:inline">{s.country.currency}</span><ChevronDown size={14} className="hidden sm:block" />
              </button>
              {settings && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setSettings(false)} />
                  <div className="animate-rise absolute right-0 z-50 mt-2 w-[300px] rounded-3xl bg-paper p-2 shadow-[0_20px_60px_rgba(43,39,57,.18)]">
                    <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Country and tax</div>
                    <div className="max-h-[220px] overflow-auto">
                      {COUNTRIES.map((c) => (
                        <button key={c.code} onClick={() => { s.setCountry(c); s.toast(`${c.name}: prices in ${c.currency}, ${c.taxLabel}`); }}
                          className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm hover:bg-bone">
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-bone text-ink-soft"><Globe size={15} /></span>
                          <span className="flex-1">{c.name}<span className="block text-xs text-ink-faint">{c.currency} · {c.taxLabel}</span></span>
                          {s.country.code === c.code && <Check size={16} className="text-sage-700" />}
                        </button>
                      ))}
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <Switch on={s.arabic} onChange={toggleArabic} label="Arabic menu" icon={<Languages size={15} />} />
                    <Switch on={s.offline} onChange={s.toggleOffline} label="Offline mode" icon={s.offline ? <WifiOff size={15} /> : <Wifi size={15} />} />
                    <Switch on={s.rush} onChange={toggleRush} label="Iftar mode" icon={<MoonStar size={15} />} />
                  </div>
                </>
              )}
            </div>
            <button onClick={play} className="hidden h-10 items-center gap-2 rounded-2xl bg-ink px-4 text-sm font-medium text-paper hover:opacity-90 sm:flex">
              {playing ? <Square size={14} /> : <Play size={14} />}{playing ? "Stop tour" : "Guided tour"}
            </button>
          </div>
        </header>
        <main key={path} className="animate-rise p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile tab bar */}
      <nav className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-3xl bg-paper p-2 shadow-[0_12px_40px_rgba(43,39,57,.16)] lg:hidden">
        {MOBILE_TABS.map((href) => {
          const it = ALL_NAV.find((n) => n.href === href)!;
          const Icon = it.icon;
          const active = path.startsWith(href);
          return (
            <Link key={href} href={href} className={clsx("flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px]", active ? "text-sage-700" : "text-ink-faint")}>
              <span className={clsx("grid h-8 w-12 place-items-center rounded-xl", active && "bg-sage-100")}><Icon size={19} strokeWidth={2} /></span>{it.label.split(" ")[0]}
            </Link>
          );
        })}
        <button onClick={() => setPalette(true)} className="flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] text-ink-faint">
          <span className="grid h-8 w-12 place-items-center"><MoreHorizontal size={19} /></span>More
        </button>
      </nav>

      <CommandPalette open={palette} onClose={() => setPalette(false)} actions={actions} />

      <div aria-live="polite" className="fixed bottom-24 right-4 z-50 flex w-[340px] max-w-[calc(100vw-32px)] flex-col gap-2 lg:bottom-5 lg:right-5">
        {s.toasts.map((t) => (
          <div key={t.id} className="animate-rise flex items-start gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-paper shadow-soft">
            <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-sage-400" />{t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
