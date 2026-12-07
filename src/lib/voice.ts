import type { CartLine } from "./store";

const NUM: Record<string, number> = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6 };
const PHRASES: [string, string][] = [
  ["chicken mandi", "cm"], ["lamb mandi", "lm"], ["mandi", "cm"], ["mazbi", "mz"], ["kabsa", "kb"], ["harees", "fh"],
  ["shawarma", "sh"], ["hummus", "hm"], ["fattoush", "ft"], ["mutabal", "mt"], ["soup", "ls"], ["laban", "lb"],
  ["lemon", "lmn"], ["coffee", "kh"], ["jallab", "jl"], ["kunafa", "kn"], ["umm ali", "ua"], ["dates", "dt"],
];

/** Parses phrases such as "two chicken mandi one without onion table 7" */
export function parseVoiceOrder(text: string): { lines: CartLine[]; table?: number } {
  const w = text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  const lines: CartLine[] = [];
  let table: number | undefined;
  for (let i = 0; i < w.length; i++) {
    if (w[i] === "table" && w[i + 1] && Number(w[i + 1])) {
      table = Number(w[i + 1]);
      i++;
      continue;
    }
    const hit = PHRASES.find(([p]) => p.split(" ").every((part, j) => w[i + j] === part));
    if (!hit) continue;
    let qty = NUM[w[i - 1]] ?? 1;
    let j = i + hit[0].split(" ").length;
    if (NUM[w[j]] && ["without", "no", "extra"].includes(w[j + 1]) && w[j + 2]) {
      const n = Math.min(qty, NUM[w[j]]);
      const word = w[j + 2];
      lines.push({ id: hit[1], qty: n, note: `${w[j + 1] === "extra" ? "Extra" : "No"} ${word}` });
      qty -= n;
      j += 3;
    }
    if (qty > 0) lines.push({ id: hit[1], qty });
    i = j - 1;
  }
  return { lines, table };
}
