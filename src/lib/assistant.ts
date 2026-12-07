import { COUNTRIES, type Country } from "./data";
import { money } from "./format";

export interface Snapshot {
  sales: number;
  covers: number;
  flags: number;
  countryCode: string;
}

type Rule = [RegExp, (s: Snapshot, c: Country) => string];

const RULES: Rule[] = [
  [/today|how.?s|sales|كيف|aaj/, (s, c) => `Today you've taken ${money(s.sales, c)} from ${s.covers} covers, 12% ahead of last Monday. Chicken Mandi is the best seller and the kitchen is averaging 11 minutes a ticket.`],
  [/ramadan|last year|compare/, (s, c) => `This Ramadan is running 18% ahead of last year at ${money(s.sales * 24, c)}. Iftar covers are up 22%, suhoor is down 9%. A suhoor family combo would help.`],
  [/staff|discount|fraud|issue/, (s) => `Rashid has given ${3 + s.flags} discounts today, all on cash bills. The team average is one. It's flagged on the Guardian board.`],
  [/stock|lamb|run out/, () => `At this pace lamb runs out around 8 pm. I can send Al Khayam Meats an order for 6 kg on WhatsApp.`],
  [/tomorrow|forecast|predict/, (s, c) => `Tomorrow looks like about 160 covers and ${money(s.sales * 1.15, c)}, peaking 6:10–7:00 pm at iftar. Two extra staff on that window would cover it.`],
  [/profit|margin|price/, (_s, c) => `Lamb Mandi earns the most per plate at ${money(35, c)}. Fish Harees is the weakest: few orders and a 57% margin. See Menu insights for a suggestion.`],
];

export function answer(question: string, snap: Snapshot): string {
  const c = COUNTRIES.find((x) => x.code === snap.countryCode) ?? COUNTRIES[0];
  const rule = RULES.find(([r]) => r.test(question.toLowerCase()));
  return rule
    ? rule[1](snap, c)
    : "I looked across today's orders, stock and staff. Ask me about sales, staff, stock, Ramadan, tomorrow's forecast or profit.";
}
