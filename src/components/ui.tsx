"use client";

import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ALL_NAV } from "./nav";

type Variant = "primary" | "dark" | "soft" | "ghost" | "danger" | "outline";

export function Button({ variant = "soft", size = "md", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg" }) {
  return (
    <button
      {...props}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-400 focus-visible:ring-offset-2 focus-visible:ring-offset-bone disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" && "h-8 px-3 text-[13px]",
        size === "md" && "h-10 px-4 text-sm",
        size === "lg" && "h-12 px-5 text-[15px]",
        variant === "primary" && "bg-sage-700 text-paper shadow-lift hover:bg-sage-600",
        variant === "dark" && "bg-ink text-paper hover:opacity-90",
        variant === "soft" && "bg-bone text-ink hover:bg-line",
        variant === "ghost" && "text-ink-soft hover:bg-bone hover:text-ink",
        variant === "danger" && "bg-blush-600 text-paper hover:opacity-90",
        variant === "outline" && "border border-line bg-paper text-ink hover:bg-bone",
        className,
      )}
    />
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("rounded-xl2 bg-paper shadow-soft", className)}>{children}</div>;
}

export function Badge({ tone = "sage", children, className }: { tone?: "sage" | "sky" | "blush" | "butter" | "lilac" | "ink"; children: ReactNode; className?: string }) {
  const tones = {
    sage: "bg-mint-100 text-mint-600",
    sky: "bg-sky-100 text-sky-600",
    blush: "bg-blush-100 text-blush-600",
    butter: "bg-butter-100 text-butter-600",
    lilac: "bg-lilac-100 text-lilac-600",
    ink: "bg-ink text-paper",
  } as const;
  return <span className={clsx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>{children}</span>;
}

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  const path = usePathname();
  const Icon = ALL_NAV.find((n) => path.startsWith(n.href))?.icon;
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-start gap-4">
        {Icon && <span className="hidden h-12 w-12 flex-none place-items-center rounded-2xl bg-sage-700 text-paper shadow-lift sm:grid"><Icon size={22} strokeWidth={1.9} /></span>}
        <div>
          <h1 className="text-[26px] font-bold leading-tight tracking-tight">{title}</h1>
          {sub && <p className="mt-1 max-w-2xl text-[15px] text-ink-soft">{sub}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function Meter({ value, tone = "sage" }: { value: number; tone?: "sage" | "butter" | "blush" }) {
  const c = { sage: "bg-sage-700", butter: "bg-butter-200", blush: "bg-blush-600" }[tone];
  return (
    <div className="h-2 overflow-hidden rounded-full bg-bone">
      <div className={clsx("h-full rounded-full", c)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export const toneBg: Record<string, string> = {
  sage: "bg-sage-200", sky: "bg-sky-200", blush: "bg-blush-200", butter: "bg-butter-200", lilac: "bg-lilac-200",
};
