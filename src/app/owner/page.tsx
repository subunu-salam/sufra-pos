"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Phone, PhoneOff, PhoneIncoming, Play, Send } from "lucide-react";
import { useStore } from "@/lib/store";
import { answer as localAnswer, type Snapshot } from "@/lib/assistant";
import { money } from "@/lib/format";
import { Button, Card, Meter, PageHeader } from "@/components/ui";

interface Msg { from: "me" | "ai"; text: string }
const PROMPTS = ["How's today?", "Compare this Ramadan to last year", "Any staff issues?", "Will lamb run out?", "Forecast tomorrow", "Which dish makes most profit?"];

function speak(text: string) {
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.02;
    window.speechSynthesis.speak(u);
  } catch { /* speech not available */ }
}

export default function OwnerPage() {
  const s = useStore();
  const snap: Snapshot = { sales: s.sales, covers: s.covers, flags: s.flags.length - 3, countryCode: s.country.code };
  const snapRef = useRef(snap);
  snapRef.current = snap;
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "ai", text: "Good evening, Ahmed. Nine tables are seated and the kitchen is running at 11 minutes. What would you like to know?" }]);
  const [q, setQ] = useState("");
  const [call, setCall] = useState<{ text: string; incoming: boolean } | null>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  const ask = useCallback(async (question: string) => {
    setMsgs((m) => [...m, { from: "me", text: question }]);
    let text: string;
    try {
      const r = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, snapshot: snapRef.current }) });
      text = (await r.json()).answer;
    } catch {
      text = localAnswer(question, snapRef.current);
    }
    setMsgs((m) => [...m, { from: "ai", text }]);
  }, []);

  const startCall = useCallback((incoming: boolean) => {
    const text = incoming
      ? `Ahmed, this is your restaurant. A refund of ${money(420, s.country)} was made on table 9 after payment, by Rashid. Press 1 to block it or 2 to approve.`
      : `Hello Ahmed. ${localAnswer("how is today", snapRef.current)}`;
    setCall({ text, incoming });
    speak(text);
  }, [s.country]);

  const hangUp = () => { try { window.speechSynthesis.cancel(); } catch {} setCall(null); };

  useEffect(() => { chatRef.current?.scrollTo({ top: 1e6, behavior: "smooth" }); }, [msgs]);
  useEffect(() => {
    const onCall = () => startCall(false);
    const onHang = () => hangUp();
    const onAsk = (e: Event) => ask((e as CustomEvent<string>).detail);
    window.addEventListener("sufra:call", onCall);
    window.addEventListener("sufra:hangup", onHang);
    window.addEventListener("sufra:ask", onAsk);
    return () => { window.removeEventListener("sufra:call", onCall); window.removeEventListener("sufra:hangup", onHang); window.removeEventListener("sufra:ask", onAsk); };
  }, [ask, startCall]);

  const score = Math.max(60, 94 - (s.flags.length - 3) * 3);
  const summary = `Al Bait Mandi closed at ${money(s.sales, s.country)}, up 12% on last Monday, from ${s.covers} covers. Chicken Mandi sold best. ${s.flags.length > 3 ? `${s.flags.length - 3} new Guardian alert(s) on Rashid's shift.` : "No staff issues."} Tomorrow expect a strong iftar: prep 40 mandi and order 6 kg of lamb.`;

  return (
    <>
      <PageHeader title="Owner app" sub="What the owner sees on their phone: live numbers, an assistant that answers in plain language, and a phone line to the restaurant." />
      <div className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[360px] rounded-[40px] border border-line bg-ink p-3 shadow-soft">
          <div className="flex h-[680px] flex-col overflow-hidden rounded-[30px] bg-bone">
            <div className="rounded-b-[28px] bg-sage-700 px-5 pb-4 pt-7 text-paper">
              <div className="text-xs opacity-90">Good evening, Ahmed · today, live</div>
              <div className="tabular text-3xl font-semibold tracking-tight">{money(s.sales, s.country)}</div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-paper/20 py-2"><div className="tabular text-base font-semibold">{s.covers}</div>covers</div>
                <div className="rounded-xl bg-paper/20 py-2"><div className="tabular text-base font-semibold">{money(s.sales / s.covers, s.country).split(" ")[1]}</div>avg bill</div>
                <div className="rounded-xl bg-butter-200 py-2 text-ink"><div className="text-base font-semibold">+12%</div>vs last Mon</div>
              </div>
            </div>
            <div ref={chatRef} className="flex-1 space-y-2 overflow-auto px-4 py-2">
              {msgs.map((m, i) => (
                <div key={i} className={m.from === "me"
                  ? "ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-sm text-paper"
                  : "animate-rise max-w-[88%] rounded-2xl rounded-bl-md bg-paper px-3.5 py-2 text-sm"}>{m.text}</div>
              ))}
            </div>
            <div className="flex gap-2 overflow-x-auto px-4 pb-2">
              {PROMPTS.map((p) => <button key={p} onClick={() => ask(p)} className="h-8 flex-none rounded-full border border-line bg-paper px-3 text-xs">{p}</button>)}
            </div>
            <form className="flex gap-2 p-3" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { ask(q.trim()); setQ(""); } }}>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your restaurant" className="h-11 flex-1 rounded-xl border border-line bg-paper px-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-sage-400" />
              <button aria-label="Send" className="grid h-11 w-11 place-items-center rounded-xl bg-sage-700 text-paper"><Send size={17} /></button>
            </form>
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-semibold">Call your restaurant</h3>
            <p className="mt-1 text-[15px] text-ink-soft">The owner rings the restaurant&apos;s number and asks &ldquo;How&apos;s today?&rdquo; in Arabic, English or Hindi. When something serious happens, the restaurant calls the owner.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => startCall(false)}><Phone size={16} />Owner calls in</Button>
              <Button variant="outline" onClick={() => startCall(true)}><PhoneIncoming size={16} />Restaurant calls owner</Button>
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="font-semibold">Nightly WhatsApp summary</h3>
            <div className="mt-3 rounded-2xl rounded-tl-md bg-mint-100 p-4 text-[15px] text-ink">{summary}</div>
            <Button className="mt-3" variant="outline" onClick={() => speak(summary)}><Play size={15} />Play voice note</Button>
          </Card>
          <Card className="p-5">
            <div className="flex items-baseline justify-between"><h3 className="font-semibold">Shift score</h3><span className="tabular text-3xl font-semibold">{score}</span></div>
            <div className="mt-4 space-y-3 text-sm">
              {[["Kitchen speed", 96], ["Waste", 88], ["Discount control", Math.max(50, 92 - (s.flags.length - 3) * 6)], ["Guest rating", 94]].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_minmax(0,1fr)_32px] items-center gap-3">
                  <span className="text-ink-soft">{k}</span><Meter value={Number(v)} tone={Number(v) < 75 ? "blush" : "sage"} /><span className="tabular text-end">{v}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {call && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-ink/40 p-6 backdrop-blur-sm">
          <div className="animate-rise w-full max-w-sm rounded-[28px] bg-paper p-8 text-center shadow-soft">
            <div className="text-xs text-ink-faint">{call.incoming ? "Incoming · Al Bait Mandi" : "Calling Al Bait Mandi"}</div>
            <div className="mx-auto my-6 grid h-20 w-20 place-items-center rounded-full bg-sage-100 text-sage-700 animate-breathe"><Phone size={30} /></div>
            <p className="text-[15px] leading-relaxed">{call.text}</p>
            <Button variant="danger" className="mt-6" onClick={hangUp}><PhoneOff size={16} />End call</Button>
          </div>
        </div>
      )}
    </>
  );
}
