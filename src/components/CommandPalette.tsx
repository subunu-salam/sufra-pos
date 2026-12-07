"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { Search, CornerDownLeft, Play, WifiOff, Languages, MoonStar, Zap, type LucideIcon } from "lucide-react";
import { ALL_NAV } from "./nav";

export interface PaletteAction { id: string; label: string; hint: string; icon: LucideIcon; run: () => void }

export function CommandPalette({ open, onClose, actions }: { open: boolean; onClose: () => void; actions: PaletteAction[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items = useMemo(() => {
    const pages: PaletteAction[] = ALL_NAV.map((n) => ({ id: n.href, label: n.label, hint: n.hint, icon: n.icon, run: () => router.push(n.href) }));
    const all = [...pages, ...actions];
    const t = q.trim().toLowerCase();
    return t ? all.filter((a) => (a.label + " " + a.hint).toLowerCase().includes(t)) : all;
  }, [q, actions, router]);

  useEffect(() => { if (open) { setQ(""); setSel(0); setTimeout(() => input.current?.focus(), 20); } }, [open]);
  useEffect(() => setSel(0), [q]);

  if (!open) return null;
  const choose = (a?: PaletteAction) => { if (!a) return; onClose(); a.run(); };
  const pageCount = items.filter((i) => i.id.startsWith("/")).length;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/30 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div className="animate-rise w-full max-w-xl overflow-hidden rounded-3xl bg-paper shadow-[0_24px_80px_rgba(43,39,57,.25)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search size={18} className="text-ink-faint" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Go to a screen or run an action"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(items.length - 1, s + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              if (e.key === "Enter") choose(items[sel]);
              if (e.key === "Escape") onClose();
            }}
            className="h-14 flex-1 bg-transparent text-[16px] focus:outline-none" aria-label="Search" />
          <kbd className="rounded-lg bg-bone px-2 py-1 text-[11px] text-ink-soft">Esc</kbd>
        </div>
        <div className="max-h-[52vh] overflow-auto p-2">
          {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink-faint">Nothing matches &ldquo;{q}&rdquo;</p>}
          {items.map((a, i) => {
            const Icon = a.icon;
            const header = i === 0 && pageCount > 0 ? "Screens" : i === pageCount ? "Actions" : null;
            return (
              <div key={a.id}>
                {header && <div className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{header}</div>}
                <button onMouseEnter={() => setSel(i)} onClick={() => choose(a)}
                  className={clsx("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left", i === sel && "bg-sage-100")}>
                  <span className={clsx("grid h-9 w-9 flex-none place-items-center rounded-xl", i === sel ? "bg-sage-700 text-paper" : "bg-bone text-ink-soft")}><Icon size={17} strokeWidth={1.9} /></span>
                  <span className="flex-1"><span className="block text-sm font-medium">{a.label}</span><span className="block text-xs text-ink-faint">{a.hint}</span></span>
                  {i === sel && <CornerDownLeft size={15} className="text-sage-700" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex gap-4 border-t border-line px-5 py-3 text-[11px] text-ink-faint">
          <span><kbd className="font-sans">↑ ↓</kbd> to move</span><span><kbd className="font-sans">Enter</kbd> to open</span>
        </div>
      </div>
    </div>
  );
}

export const ACTION_ICONS = { Play, WifiOff, Languages, MoonStar, Zap };
