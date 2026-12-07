"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { COUNTRIES, INITIAL_TABLES, RESTAURANTS, type Restaurant, menuItem, type Country, type Table, type TableStatus } from "./data";

export interface CartLine { id: string; qty: number; note?: string }
export interface Ticket { no: number; table: number | null; channel: string; lines: CartLine[]; createdAt: number }
export interface Flag { id: string; level: "high" | "medium"; title: string; detail: string; time: string }
export interface Toast { id: number; text: string }
export type OrderType = "Dine-in" | "Takeaway" | "Delivery";

const now = () => Date.now();

const INITIAL_FLAGS: Flag[] = [
  { id: "f1", level: "high", title: "Refund after payment", detail: "Table 9 refunded 6 min after a card payment. Owner was called.", time: "7:42 pm" },
  { id: "f2", level: "high", title: "Cash bill never printed", detail: "Order #087 closed as cash with no receipt. Held for review.", time: "6:15 pm" },
  { id: "f3", level: "medium", title: "Drawer opened, no sale", detail: "Cash drawer opened at 5:02 pm with no transaction.", time: "5:02 pm" },
];

const SIM_FLAGS: Omit<Flag, "id" | "time">[] = [
  { level: "high", title: "Item removed after printing", detail: "2 × Lamb Mandi removed from table 3 after the kitchen ticket printed." },
  { level: "medium", title: "Same card, repeat discounts", detail: "Loyalty discount used 4 times today on one card." },
  { level: "high", title: "Voids at shift end", detail: "Three voids in the last 5 minutes before Rashid clocked out." },
];

function useStoreValue() {
  const [country, setCountry] = useState<Country>(COUNTRIES[0]);
  const [arabic, setArabic] = useState(false);
  const [offline, setOffline] = useState(false);
  const [queued, setQueued] = useState(0);
  const [rush, setRush] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [discount, setDiscount] = useState(0);
  const [orderType, setOrderType] = useState<OrderType>("Dine-in");
  const [tableNo, setTableNo] = useState(7);
  const [tables, setTables] = useState<Table[]>(INITIAL_TABLES);
  const [tickets, setTickets] = useState<Ticket[]>(() => [
    { no: 98, table: 2, channel: "Dine-in", lines: [{ id: "lm", qty: 2 }, { id: "hm", qty: 1 }], createdAt: now() - 13 * 60000 },
    { no: 99, table: 5, channel: "Dine-in", lines: [{ id: "cm", qty: 1, note: "No onion" }], createdAt: now() - 9 * 60000 },
    { no: 100, table: null, channel: "Talabat", lines: [{ id: "kb", qty: 2 }, { id: "kn", qty: 1 }], createdAt: now() - 3 * 60000 },
  ]);
  const nextNo = useRef(101);
  const [sales, setSales] = useState(4820);
  const [covers, setCovers] = useState(126);
  const [flags, setFlags] = useState<Flag[]>(INITIAL_FLAGS);
  const [recovered, setRecovered] = useState(3860);
  const [soldOut] = useState<string[]>(["fh"]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [partners, setPartners] = useState<Restaurant[]>(RESTAURANTS);
  const addPartner = useCallback((r: Restaurant) => setPartners((p) => [r, ...p]), []);

  const toast = useCallback((text: string) => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const addToCart = useCallback((id: string, qty = 1, note?: string) => {
    setCart((c) => {
      const hit = c.find((l) => l.id === id && l.note === note);
      if (hit) return c.map((l) => (l === hit ? { ...l, qty: l.qty + qty } : l));
      return [...c, { id, qty, note }];
    });
  }, []);

  const removeLine = useCallback((index: number) => {
    setCart((c) => c.flatMap((l, i) => (i !== index ? [l] : l.qty > 1 ? [{ ...l, qty: l.qty - 1 }] : [])));
  }, []);

  const totals = useMemo(() => {
    const sub = cart.reduce((s, l) => s + menuItem(l.id).price * l.qty, 0) * (1 - discount);
    const tax = sub * country.tax;
    return { sub, tax, total: sub + tax };
  }, [cart, discount, country]);

  const setTableStatus = useCallback((n: number, status: TableStatus) => {
    setTables((ts) => ts.map((t) => (t.n === n ? { ...t, status } : t)));
  }, []);

  const simIndex = useRef(0);
  const raiseFlag = useCallback(
    (f?: Omit<Flag, "id" | "time">) => {
      const next = f ?? SIM_FLAGS[simIndex.current++ % SIM_FLAGS.length];
      setFlags((fs) => [{ ...next, id: String(Math.random()), time: "just now" }, ...fs]);
      setRecovered((r) => r + 140);
      toast(`Guardian: ${next.title}`);
    },
    [toast],
  );

  const sendToKitchen = useCallback(() => {
    if (!cart.length) return toast("Add something to the order first");
    const no = nextNo.current++;
    setTickets((t) => [...t, { no, table: orderType === "Dine-in" ? tableNo : null, channel: orderType, lines: cart, createdAt: now() }]);
    if (orderType === "Dine-in") setTables((ts) => ts.map((t) => (t.n === tableNo && t.status !== "bill" ? { ...t, status: "ordering" } : t)));
    toast(`Order #${no} is on the kitchen screen. Ready in about ${9 + tickets.length * 2} min.`);
  }, [cart, orderType, tableNo, tickets.length, toast]);

  const pay = useCallback(
    (method: "Card" | "Cash") => {
      if (!cart.length) return;
      setSales((s) => s + totals.total);
      setCovers((c) => c + Math.max(1, Math.round(cart.reduce((s, l) => s + l.qty, 0) / 2)));
      if (offline) setQueued((q) => q + 1);
      toast(`${method} payment received${offline ? " and saved offline" : ""}. ${country.code === "SA" ? "ZATCA QR invoice printed." : "Receipt printed."}`);
      setCart([]);
      setDiscount(0);
    },
    [cart, totals.total, offline, country.code, toast],
  );

  const bump = useCallback(
    (no: number) => {
      const t = tickets.find((x) => x.no === no);
      if (t?.table) setTables((tb) => tb.map((x) => (x.n === t.table ? { ...x, status: "seated" } : x)));
      setTickets((ts) => ts.filter((x) => x.no !== no));
      toast(`Order #${no} is ready. The waiter has been notified.`);
    },
    [tickets, toast],
  );

  const toggleOffline = useCallback(() => {
    if (offline) {
      if (queued) toast(`Back online. ${queued} offline order${queued > 1 ? "s" : ""} synced.`);
      setQueued(0);
    } else toast("Connection lost. Orders and payments keep working on the terminal.");
    setOffline(!offline);
  }, [offline, queued, toast]);

  const toggleDiscount = useCallback(() => {
    if (!discount) raiseFlag({ level: "medium", title: "Repeat discount by Rashid", detail: "Third discount from the same cashier today. Owner notified quietly." });
    setDiscount(discount ? 0 : 0.1);
  }, [discount, raiseFlag]);

  return {
    country, setCountry, arabic, setArabic, offline, queued, toggleOffline, rush, setRush,
    cart, setCart, addToCart, removeLine, discount, toggleDiscount, totals, orderType, setOrderType, tableNo, setTableNo,
    tables, setTableStatus, tickets, sendToKitchen, bump, pay, sales, covers, flags, raiseFlag, recovered, soldOut,
    toasts, toast, partners, setPartners, addPartner,
  };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
