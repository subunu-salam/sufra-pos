// Downloads every dish photo used by the showcase into public/showcase/img at build time,
// so photos are served from our own domain (and Vercel's image CDN) instead of TheMealDB.
import { readFile, mkdir, access, writeFile } from "node:fs/promises";
import path from "node:path";

const html = await readFile("public/showcase/index.html", "utf8");
// Photo links are written as IMG_M+'file.jpg' (meals) and IMG_D+'file.jpg' (drinks)
const MEAL = "https://www.themealdb.com/images/media/meals/";
const DRINK = "https://www.thecocktaildb.com/images/media/drink/";
const urls = [...new Set([
  ...[...html.matchAll(/IMG_M\+'([\w-]+\.jpg)'/g)].map((m) => MEAL + m[1]),
  ...[...html.matchAll(/IMG_D\+'([\w-]+\.jpg)'/g)].map((m) => DRINK + m[1]),
  ...[...html.matchAll(/RU\+'((?:men|women)\/\d+\.jpg)'/g)].map((m) => "https://randomuser.me/api/portraits/" + m[1]),
  ...(html.match(/https:\/\/www\.the(?:meal|cocktail)db\.com\/images\/media\/(?:meals|drink)\/[\w-]+\.jpg/g) || []),
])];
const dir = "public/showcase/img";
await mkdir(dir, { recursive: true });

let ok = 0, skip = 0, fail = 0;
await Promise.all(urls.map(async (u) => {
  const file = path.join(dir, u.includes("randomuser.me") ? "staff-" + u.split("/").slice(-2).join("-") : u.split("/").pop());
  try { await access(file); skip++; return; } catch {}
  // TheMealDB serves a lighter resized copy at /medium; drinks only have the original
  const src = u.includes("themealdb") ? u + "/medium" : u;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(src, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(String(r.status));
      await writeFile(file, Buffer.from(await r.arrayBuffer()));
      ok++; return;
    } catch (e) { if (attempt === 2) { fail++; console.warn("photo failed:", u, e.message); } }
  }
}));
console.log(`photos: ${ok} downloaded, ${skip} cached, ${fail} failed, ${urls.length} total`);
