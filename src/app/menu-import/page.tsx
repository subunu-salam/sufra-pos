"use client";

import { useEffect, useRef, useState } from "react";
import { ImageUp, FileImage, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { SCANNED_MENU } from "@/lib/data";
import { money } from "@/lib/format";
import { Button, Card, PageHeader } from "@/components/ui";

export default function MenuImportPage() {
  const s = useStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [rows, setRows] = useState(0);
  const [scanning, setScanning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const scan = (src?: string) => {
    timers.current.forEach(clearTimeout);
    setPreview(src ?? null);
    setRows(0);
    setScanning(true);
    timers.current = SCANNED_MENU.map((_, i) => setTimeout(() => {
      setRows(i + 1);
      if (i === SCANNED_MENU.length - 1) setScanning(false);
    }, 600 + i * 380));
  };
  const readFile = (f?: File) => { if (!f) return; const r = new FileReader(); r.onload = () => scan(String(r.result)); r.readAsDataURL(f); };

  useEffect(() => {
    const on = () => scan();
    window.addEventListener("sufra:scan", on);
    return () => { window.removeEventListener("sufra:scan", on); timers.current.forEach(clearTimeout); };
  }, []);

  const done = rows === SCANNED_MENU.length;
  return (
    <>
      <PageHeader title="Menu import" sub="Photograph the paper menu. Sufra reads the dishes and prices and builds the digital menu in Arabic and English." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); readFile(e.dataTransfer.files[0]); }}
          className="relative grid min-h-[380px] place-items-center overflow-hidden rounded-xl2 border-2 border-dashed border-line bg-paper p-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {preview ? <img src={preview} alt="Uploaded menu" className="max-h-[340px] rounded-xl object-contain" /> : (
            <div>
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-sky-100 text-sky-600"><ImageUp size={24} /></div>
              <p className="font-medium">Drop a photo of the menu</p>
              <p className="mt-1 text-sm text-ink-soft">JPG or PNG, any angle</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-sage-700 px-4 text-sm font-medium text-paper">
                  <Upload size={15} />Choose photo
                  <input type="file" accept="image/*" hidden onChange={(e) => readFile(e.target.files?.[0])} />
                </label>
                <Button variant="outline" onClick={() => scan()}><FileImage size={15} />Use sample menu</Button>
              </div>
            </div>
          )}
          {scanning && <div className="animate-sweep absolute inset-x-0 h-1 bg-sage-400/70 shadow-[0_0_24px_#9DB59A]" />}
        </div>
        <Card className="p-5">
          <h3 className="font-semibold">{scanning ? "Reading dishes and prices…" : done ? `Found ${rows} dishes in 4 categories` : "Waiting for a photo"}</h3>
          <table className="mt-4 w-full text-sm">
            <thead><tr className="border-b border-line text-left text-ink-faint"><th className="py-2 font-medium">English</th><th className="font-medium">Arabic</th><th className="font-medium">Section</th><th className="text-right font-medium">Price</th></tr></thead>
            <tbody>
              {SCANNED_MENU.slice(0, rows).map((r) => (
                <tr key={r.en} className="animate-rise border-b border-line last:border-0">
                  <td className="py-2.5">{r.en}</td><td dir="rtl" className="text-left font-arabic">{r.ar}</td><td className="text-ink-soft">{r.category}</td>
                  <td className="tabular text-right">{money(r.price, s.country)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {done && <Button className="mt-5 w-full" variant="primary" onClick={() => s.toast("Menu published to the register, table QR and delivery apps")}>Publish menu</Button>}
        </Card>
      </div>
    </>
  );
}
