export type Category = "Mains" | "Starters" | "Drinks" | "Desserts";

export interface MenuItem {
  id: string;
  en: string;
  ar: string;
  category: Category;
  /** Base price in AED */
  price: number;
  /** Food cost in AED */
  cost: number;
  /** Average plates sold per day */
  popularity: number;
  tone: "sage" | "sky" | "blush" | "butter" | "lilac";
}

export const MENU: MenuItem[] = [
  { id: "cm", en: "Chicken Mandi", ar: "مندي دجاج", category: "Mains", price: 38, cost: 13, popularity: 92, tone: "butter" },
  { id: "lm", en: "Lamb Mandi", ar: "مندي لحم", category: "Mains", price: 62, cost: 27, popularity: 81, tone: "blush" },
  { id: "mz", en: "Chicken Mazbi", ar: "مظبي دجاج", category: "Mains", price: 36, cost: 12, popularity: 54, tone: "butter" },
  { id: "kb", en: "Chicken Kabsa", ar: "كبسة دجاج", category: "Mains", price: 34, cost: 11, popularity: 63, tone: "blush" },
  { id: "fh", en: "Fish Harees", ar: "هريس سمك", category: "Mains", price: 44, cost: 19, popularity: 22, tone: "sky" },
  { id: "sh", en: "Shawarma Plate", ar: "صحن شاورما", category: "Mains", price: 28, cost: 8, popularity: 70, tone: "lilac" },
  { id: "hm", en: "Hummus", ar: "حمص", category: "Starters", price: 14, cost: 3, popularity: 66, tone: "butter" },
  { id: "ft", en: "Fattoush", ar: "فتوش", category: "Starters", price: 16, cost: 4, popularity: 58, tone: "sage" },
  { id: "mt", en: "Mutabal", ar: "متبل", category: "Starters", price: 15, cost: 3.5, popularity: 31, tone: "lilac" },
  { id: "ls", en: "Lentil Soup", ar: "شوربة عدس", category: "Starters", price: 12, cost: 2.5, popularity: 49, tone: "butter" },
  { id: "lb", en: "Laban", ar: "لبن", category: "Drinks", price: 6, cost: 1.2, popularity: 77, tone: "sky" },
  { id: "lmn", en: "Lemon Mint", ar: "ليمون بالنعناع", category: "Drinks", price: 14, cost: 2, popularity: 72, tone: "sage" },
  { id: "kh", en: "Arabic Coffee", ar: "قهوة عربية", category: "Drinks", price: 10, cost: 1.5, popularity: 40, tone: "butter" },
  { id: "jl", en: "Jallab", ar: "جلاب", category: "Drinks", price: 13, cost: 2.4, popularity: 35, tone: "blush" },
  { id: "kn", en: "Kunafa", ar: "كنافة", category: "Desserts", price: 22, cost: 6, popularity: 60, tone: "butter" },
  { id: "ua", en: "Umm Ali", ar: "أم علي", category: "Desserts", price: 20, cost: 5, popularity: 41, tone: "blush" },
  { id: "dt", en: "Dates Platter", ar: "طبق تمر", category: "Desserts", price: 18, cost: 6, popularity: 30, tone: "lilac" },
];

export const RUSH_MENU = ["cm", "lm", "dt", "lb", "ls", "jl"];

/** Item frequently bought together, used for upsell suggestions */
export const PAIRINGS: Record<string, string> = { cm: "lb", lm: "lmn", kb: "lb", mz: "hm", sh: "ft", hm: "ft", kn: "kh" };

export const menuItem = (id: string) => MENU.find((m) => m.id === id)!;

export interface Country {
  code: string;
  name: string;
  currency: string;
  /** Multiplier from AED */
  rate: number;
  tax: number;
  taxLabel: string;
  decimals: number;
}

export const COUNTRIES: Country[] = [
  { code: "AE", name: "UAE", currency: "AED", rate: 1, tax: 0.05, taxLabel: "VAT 5%", decimals: 2 },
  { code: "SA", name: "Saudi Arabia", currency: "SAR", rate: 1.02, tax: 0.15, taxLabel: "VAT 15% · ZATCA", decimals: 2 },
  { code: "KW", name: "Kuwait", currency: "KWD", rate: 0.084, tax: 0, taxLabel: "No VAT", decimals: 3 },
  { code: "QA", name: "Qatar", currency: "QAR", rate: 0.99, tax: 0, taxLabel: "No VAT", decimals: 2 },
  { code: "BH", name: "Bahrain", currency: "BHD", rate: 0.1, tax: 0.1, taxLabel: "VAT 10%", decimals: 3 },
  { code: "OM", name: "Oman", currency: "OMR", rate: 0.105, tax: 0.05, taxLabel: "VAT 5%", decimals: 3 },
  { code: "IN", name: "India", currency: "INR", rate: 22.7, tax: 0.05, taxLabel: "GST 5%", decimals: 0 },
];

export type TableStatus = "free" | "seated" | "ordering" | "bill";

export interface Table {
  n: number;
  seats: number;
  shape: "round" | "square" | "long";
  status: TableStatus;
  zone: "Hall" | "Majlis" | "Terrace";
}

export const INITIAL_TABLES: Table[] = [
  { n: 1, seats: 2, shape: "round", status: "free", zone: "Hall" },
  { n: 2, seats: 4, shape: "square", status: "seated", zone: "Hall" },
  { n: 3, seats: 4, shape: "square", status: "ordering", zone: "Hall" },
  { n: 4, seats: 4, shape: "round", status: "bill", zone: "Hall" },
  { n: 5, seats: 6, shape: "long", status: "seated", zone: "Hall" },
  { n: 6, seats: 2, shape: "round", status: "free", zone: "Hall" },
  { n: 7, seats: 8, shape: "long", status: "ordering", zone: "Majlis" },
  { n: 8, seats: 8, shape: "long", status: "seated", zone: "Majlis" },
  { n: 9, seats: 6, shape: "square", status: "free", zone: "Majlis" },
  { n: 10, seats: 4, shape: "round", status: "bill", zone: "Terrace" },
  { n: 11, seats: 4, shape: "round", status: "seated", zone: "Terrace" },
  { n: 12, seats: 2, shape: "round", status: "free", zone: "Terrace" },
];

export interface StockItem {
  name: string;
  unit: string;
  onHand: number;
  needed: number;
  runsOut: string;
  supplier?: string;
  reorder?: number;
}

export const STOCK: StockItem[] = [
  { name: "Lamb", unit: "kg", onHand: 7, needed: 14, runsOut: "8:05 pm", supplier: "Al Khayam Meats", reorder: 6 },
  { name: "Chicken", unit: "kg", onHand: 22, needed: 30, runsOut: "tomorrow" },
  { name: "Basmati rice", unit: "kg", onHand: 40, needed: 48, runsOut: "in 3 days" },
  { name: "Lemons", unit: "kg", onHand: 2, needed: 8, runsOut: "7:30 pm", supplier: "Fresh Farm Co.", reorder: 5 },
  { name: "Dates", unit: "kg", onHand: 9, needed: 10, runsOut: "tomorrow" },
];

export interface Restaurant {
  name: string;
  city: string;
  country: string;
  currency: string;
  terminals: number;
  plan: "Starter" | "Pro";
  status: "Live" | "Pending";
}

export const RESTAURANTS: Restaurant[] = [
  { name: "Al Bait Mandi", city: "Dubai", country: "UAE", currency: "AED", terminals: 3, plan: "Pro", status: "Live" },
  { name: "Burj Shawarma", city: "Riyadh", country: "Saudi Arabia", currency: "SAR", terminals: 2, plan: "Starter", status: "Pending" },
  { name: "Gulf Grill House", city: "Kuwait City", country: "Kuwait", currency: "KWD", terminals: 4, plan: "Pro", status: "Pending" },
  { name: "Spice Route", city: "Bengaluru", country: "India", currency: "INR", terminals: 2, plan: "Starter", status: "Live" },
  { name: "Doha Bites", city: "Doha", country: "Qatar", currency: "QAR", terminals: 1, plan: "Starter", status: "Pending" },
];

export const SCANNED_MENU: { en: string; ar: string; category: Category; price: number }[] = [
  { en: "Chicken Mandi", ar: "مندي دجاج", category: "Mains", price: 38 },
  { en: "Lamb Ouzi", ar: "أوزي لحم", category: "Mains", price: 75 },
  { en: "Mixed Grill", ar: "مشاوي مشكلة", category: "Mains", price: 58 },
  { en: "Hummus Beiruti", ar: "حمص بيروتي", category: "Starters", price: 16 },
  { en: "Moutabal", ar: "متبل", category: "Starters", price: 15 },
  { en: "Mint Lemonade", ar: "ليمون بالنعناع", category: "Drinks", price: 14 },
  { en: "Karak Tea", ar: "شاي كرك", category: "Drinks", price: 5 },
  { en: "Kunafa Nabulsi", ar: "كنافة نابلسية", category: "Desserts", price: 24 },
];
