# Sufra · Restaurant OS (demo)

Sufra is a point-of-sale and restaurant operating system for GCC and Indian restaurants. It covers the register, the kitchen screen, the floor plan, table ordering by QR, and an AI assistant on the owner's phone.

This repository is the **interactive demo**. Everything runs in the browser with sample data for one restaurant (Al Bait Mandi, Dubai Marina), so it can be shown without any backend.

## What's in the demo

| Screen | Route | What it shows |
| --- | --- | --- |
| Register | `/pos` | Tap ordering for dine-in, takeaway and delivery; voice ordering; upsell prompts; split bills; card and cash; Arabic menu (RTL) |
| Kitchen | `/kitchen` | Live tickets that change colour as they run late, with predicted wait times |
| Floor | `/floor` | Hall, majlis and terrace tables with live status |
| Table ordering | `/guest` | Guest phone view: each guest pays their own share, low ratings go privately to the owner |
| Owner app | `/owner` | Live sales, assistant chat, "call your restaurant", nightly WhatsApp summary, shift score |
| Guardian | `/guardian` | Fraud and leakage alerts, staff risk board |
| Inventory | `/inventory` | Stock forecast and one-tap supplier orders on WhatsApp |
| Menu import | `/menu-import` | Photo of a paper menu becomes a bilingual digital menu |
| Menu insights | `/insights` | Margin and popularity per dish, price simulator |
| Sign up | `/signup` | Restaurant registration: country, billing currency (AED, SAR, KWD, QAR, BHD, OMR, INR), details and plan; new sign-ups land in Partners as Pending |
| Partners | `/admin` | Sufra's own panel to approve restaurants and assign terminals |

The top bar also has a country switch (AED, SAR, KWD, QAR, BHD, OMR, INR with the matching VAT or GST), Arabic, an offline mode, Iftar mode and a **Guided tour** that walks through the whole product in about 40 seconds.

> The AI answers, menu scan and fraud alerts are scripted for the demo. `src/app/api/assistant/route.ts` is where a real model provider plugs in.

## Standalone showcase demo

`public/showcase/index.html` is a single-file sales demo of the whole product, served as the **home page (`/`)** once deployed (see `next.config.mjs`; the old routes such as `/pos` redirect to it). It needs no build and also opens straight from the file.

- Staff PIN login (demo PIN 1234) and Face ID clock-in
- POS with 55 dishes, modifiers, deals, AI upsell, voice ordering, split bills, card / cash / Apple Pay, ZATCA QR (SAR) and GST (INR) receipts
- Tables, kitchen display with AI prep times, delivery hub (Talabat, Deliveroo, Careem, Jahez, HungerStation, Swiggy, Zomato), order history
- Owner dashboard, Guardian fraud alerts with "Sufra calls the owner", AI assistant with calls in English, Arabic and Hindi, WhatsApp closing summary
- Photo-to-menu, stock forecast with WhatsApp supplier orders, restaurant sign-up and DevX admin with device management
- Ramadan mode, offline test, Arabic RTL, light and dark themes, all GCC currencies and INR

Orders, menu changes, sign-ups and stock are saved in the browser (localStorage), so the app keeps its state between visits. Voice ordering uses the browser’s speech recognition where available.

## Tech stack

- Next.js 14 (App Router) with TypeScript
- Tailwind CSS with a warm coral palette (`tailwind.config.ts`)
- React context for shared demo state (`src/lib/store.tsx`)
- lucide-react icons, Poppins and IBM Plex Sans Arabic via `next/font`

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Node 18.17 or later is required.

## Deploy on Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected settings (Framework: Next.js, build `next build`) and deploy.

No environment variables are needed for the demo. `.env.example` lists the optional key for a real assistant.

## Project structure

```
src/
  app/
    layout.tsx           app shell, fonts, state provider
    pos/ kitchen/ floor/ guest/ owner/ guardian/
    inventory/ menu-import/ insights/ admin/
    api/assistant/       owner assistant endpoint
  components/            Shell (sidebar, top bar, tour), UI primitives, logo
  lib/                   sample data, store, voice-order parser, assistant rules
```

## Notes for the team

- Demo state resets on a full page reload by design.
- Speech in the owner app uses the browser's built-in voice; Chrome gives the best result.
- Production work will reuse existing services: the voice engine, HRMS Face ID attendance, accounts and the partner admin panel.
