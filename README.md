# KEYMODE — فروشگاه کتاب کیمود

Next.js (App Router) + TypeScript + Tailwind CSS version of the KEYMODE bookstore prototype.

## Stack
- Next.js 14 (App Router), React 18
- three.js 0.160 (3D hero book and 3D bookcase), GSAP for tweens
- TypeScript (strict)
- Tailwind CSS 3
- Google Fonts through `next/font` (Cinzel, Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono, Vazirmatn)

## Getting started
```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

## Structure
```
src/
  app/
    layout.tsx          Root layout, fonts, metadata, app shell
    globals.css         Tokens, sheet animations, 3D book styles
    page.tsx            Home: hero book, virtual shelf, curated lists
    explore/page.tsx    Search, pillar filters, sorting, list filter
    shelf/page.tsx      My Shelf: stacks, stats, status tabs, progress
    profile/page.tsx    Reader card, basket, preferences
  components/           Hero, Hero3D, Shelf3D, Cover (SVG covers), BookSheet,
                        CheckoutSheet, Reader, AppBar, BottomNav, Toast, Icons
  data/
    catalog.json        36 volumes, categories, lists, practice notes
    shelf3d.json        Bookcase layout (shelf, size and lean for each volume)
    books.ts            Typed catalog + derived prices
  three/
    canvasTextures.ts   Canvas textures for covers, spines and pages
    heroScene.ts        three.js hero book (lights, lamp, drag-to-turn)
    shelfScene.ts       three.js bookcase (room, 3 tiers, 36 books, pendant lamp, pull cord)
  lib/
    store.tsx           Global state (useReducer + localStorage persistence)
    sound.ts            Web Audio UI sounds (no audio files)
    format.ts           Money and author formatting
```

## Notes
- State is saved to `localStorage` under `keymode-mobile-v1`, the same key as the original prototype.
- Covers are drawn as SVG, so no image assets are required.
- Checkout is a preview only. No payment is processed.
