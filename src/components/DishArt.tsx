import type { Category, MenuItem } from "@/lib/data";

const FOOD: Record<MenuItem["tone"], [string, string]> = {
  butter: ["#F6C453", "#E39A2D"],
  blush: ["#E9875F", "#B9553A"],
  sky: ["#F0D9A8", "#C9A15E"],
  sage: ["#8CC38A", "#4E9A5A"],
  lilac: ["#D9A66B", "#A8693A"],
};

/** Small flat illustration of a dish, drawn per category so every menu tile has a picture. */
export function DishArt({ category, tone, className = "h-20 w-20" }: { category: Category; tone: MenuItem["tone"]; className?: string }) {
  const [a, b] = FOOD[tone];
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <ellipse cx="40" cy="70" rx="26" ry="4" fill="#2B2739" opacity=".08" />
      {category === "Mains" && (
        <>
          <ellipse cx="40" cy="38" rx="27" ry="9" fill="#F7EFE6" />
          <path d="M13 38c2 18 13 26 27 26s25-8 27-26Z" fill="#EF6A45" />
          <path d="M13 38c2 18 13 26 27 26s25-8 27-26" fill="none" stroke="#C94F2E" strokeWidth="1.5" opacity=".5" />
          <ellipse cx="40" cy="36" rx="23" ry="7" fill="#FFF6E5" />
          <circle cx="33" cy="33" r="4" fill="#FFFDF7" /><circle cx="46" cy="32" r="3.5" fill="#FFFDF7" />
          <path d="M34 31c3-8 15-9 18-2s-4 8-10 7-9-1-8-5Z" fill={a} />
          <path d="M38 31c3-3 8-3 11 0" stroke={b} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="27" cy="34" r="1.6" fill="#6CB56A" /><circle cx="52" cy="35" r="1.4" fill="#6CB56A" />
        </>
      )}
      {category === "Starters" && (
        <>
          <ellipse cx="40" cy="50" rx="28" ry="12" fill="#FFFFFF" stroke="#F1E4D9" strokeWidth="2" />
          <ellipse cx="40" cy="47" rx="19" ry="7" fill={a} />
          <path d="M28 46c6-4 18-4 24 0" stroke={b} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="46" r="2.4" fill="#8B5A2B" opacity=".6" />
          <path d="M58 30l10-8 3 4-10 9Z" fill="#E8C68F" /><path d="M54 33l10-9 2 3-10 9Z" fill="#F3D8A6" />
        </>
      )}
      {category === "Drinks" && (
        <>
          <path d="M26 20h28l-4 44a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4Z" fill="#FFFFFF" stroke="#E7D8CB" strokeWidth="2" />
          <path d="M28 32h24l-3 31a3 3 0 0 1-3 3H34a3 3 0 0 1-3-3Z" fill={a} />
          <path d="M29 38h22" stroke="#FFFFFF" strokeWidth="2" opacity=".5" />
          <path d="M46 10 42 34" stroke="#2B2739" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="51" cy="24" r="6" fill="#FBD677" stroke="#E3B33E" strokeWidth="1.5" />
          <path d="M33 30c2-4 6-5 9-3" stroke="#6CB56A" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      )}
      {category === "Desserts" && (
        <>
          <ellipse cx="40" cy="54" rx="30" ry="11" fill="#FFFFFF" stroke="#F1E4D9" strokeWidth="2" />
          <path d="M22 50V38l18-10 18 10v12c-6 4-30 4-36 0Z" fill={a} />
          <path d="M22 38l18-10 18 10-18 8Z" fill={b} />
          <path d="M26 39l14-7 14 7" stroke="#FFF6E5" strokeWidth="1.5" fill="none" strokeDasharray="2 3" />
          <circle cx="40" cy="30" r="3" fill="#6CB56A" />
        </>
      )}
    </svg>
  );
}
