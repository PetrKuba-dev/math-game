# Počítání pro Rozárku!

Matematická survival hra pro děti (6–7 let). Nekonečné levely, mince, životy, obchod a inventář.

## Spuštění

```bash
npm install
npm run dev
```

## Skripty

- `npm run dev` – vývojový server
- `npm run build` – produkční build
- `npm run test` – Vitest testy
- `npm run preview` – náhled buildu

## Deploy na Vercel

1. Nahraj repozitář na GitHub (nebo jiný git host podporovaný Vercel).
2. Na [vercel.com](https://vercel.com) → **Add New Project** → importuj repo.
3. Vercel obvykle sama rozpozná Vite (`npm run build`, výstup `dist`). Hodnoty jsou také v `vercel.json`.
4. **Environment Variables** nejsou potřeba — aplikace běží čistě v prohlížeči (localStorage).
5. Po deployi ověř hru v produkci; lokálně: `npm run build` a `npm run preview`.

## Stack

Vite, React, TypeScript, Tailwind CSS, Framer Motion
