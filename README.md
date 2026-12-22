![Uploading 04-dossier.png…]()
# 📚 KEYMODE (PERSONAL TEST)
A front-end bookstore for self-making books, rebuilt with **Next.js**, **TypeScript**, **Tailwind CSS**, and **three.js**. It features a lit 3D book of the month, a virtual bookcase you can actually walk up to, a sample reader, and a shelf for tracking what you are reading.

🎨 The entire UI, the 3D scenes, and the covers are custom-built. Covers are drawn procedurally, so the project needs no image assets.

📱 Project Preview

<img width="1344" height="756" alt="Gemini_Generated_Image_86f8b59ec04d3b5b" src="https://github.com/user-attachments/assets/2aaf1ef2-83bb-4a81-89c6-51b3f0374e4e" />

## ✨ Features

### 🏠 Home
- **Book of the Month**: a three.js hardcover you can drag to turn, lit by a pendant lamp with dust motes
- **The Virtual Shelf**: 36 volumes on a walnut bookcase, with hover lift, tooltips, and tap-to-open
- **Curated Lists**: mood-based collections that open filtered in Explore

### 🔍 Explore
- Search by title, author, or idea
- Filter by one of seven pillars
- Sort by curated order, A–Z, newest, or price

### 📖 Dossier
- Executive briefing, core principle, and back-cover quote for every book
- Save to your dossiers, add to your shelf, or purchase
- Swipe down or press Escape to close

### 📘 Sample Reader
- Paged, snap-scrolling reader with an original editorial preview
- Font size, serif or sans face, and Night, Amber, or Sepia themes

### 🗂️ My Shelf
- Stacked spine view of the active tab
- Want to read, Reading, and Finished states
- Progress slider; releasing it at 100% marks the book as finished
- Saved dossiers tab

### 🛒 Profile & Checkout
- Basket with quantity controls, free shipping over $60, and optional gift wrapping
- Checkout preview with delivery and payment options (no payment is processed)

### ⚙️ Preferences
- Sound effects (synthesized with Web Audio, no audio files)
- Warm lamp lighting, which also controls the 3D scenes
- Film grain, reduced motion, reader theme, and text size

### 📱 Navigation
- Bottom navigation bar and app bar, designed for phones
- The Android and browser back buttons close open sheets instead of leaving the app
- All state persists in `localStorage`

---

## 🛠️ Tech Stack

- **Next.js 14** (App Router) and **React 18**
- **TypeScript** (strict mode)
- **Tailwind CSS 3** for styling, plus hand-written CSS for animations
- **three.js 0.160**: hero book, bookcase, lighting, and raycasting
- **GSAP 3**: hover, lamp, and pull-cord tweens
- **Web Audio API**: UI sounds
- **Google Fonts** through `next/font`: Cinzel, Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono, Vazirmatn

---

## 📁 Project Structure

```
keymode/
│
├── src/
│   ├── app/                 # Routes: home, explore, shelf, profile
│   ├── components/          # UI: sheets, reader, nav, Hero3D, Shelf3D
│   ├── three/               # three.js scenes and canvas textures
│   ├── data/                # 36-volume catalog and bookcase layout
│   └── lib/                 # Store, sound, formatting, sheet gestures
│
├── public/
├── package.json
└── tailwind.config.ts
```

---

## 🚀 Getting Started

Requires **Node.js 18.18** or newer.

```bash
git clone https://github.com/zarghn/bookstore.git
cd bookstore
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

> The 3D scenes need WebGL. Most modern browsers support it.

---

## ⚠️ Current Limitations

- Front-end only: there is no backend, database, or accounts
- Bookmarks, shelf progress, and the basket are stored only in the browser (`localStorage`)
- Checkout is a preview. No payment is taken and no order is sent anywhere
- The sample reader contains original editorial previews, not excerpts from the books
- Some decorative 3D details from the original concept (wall clock, framed poster, vase, window) are not included yet
- Sound effects use a synthesized oscillator, not recorded audio

---

## 🗺️ Roadmap

- [ ] Add screenshots and a live demo
- [ ] Restore the remaining 3D decor (clock, poster, vase)
- [ ] Add a real backend for orders and accounts
- [ ] Add keyboard navigation for the 3D bookcase
- [ ] Add a light theme for the reader and app
- [ ] Add per-book reading notes

---

## 📚 What This Project Covers

- Building a multi-route Next.js app with the App Router
- Typed state management with `useReducer` and `localStorage` persistence
- Integrating three.js with React: lifecycle, disposal, and lazy loading with `IntersectionObserver`
- Raycasting for hover and tap on 3D objects
- Procedural textures drawn with the Canvas 2D API
- Overlay stacks that sync with the browser history and back button
- Swipe-to-dismiss gestures for bottom sheets
- Responsive, mobile-first layout with safe-area handling

---

## 🙏 Inspiration

The concept of a curated, self-making bookstore is the author's own. The visual language draws on warm lamplight and old library interiors, and the implementation is an independent rebuild.

---

## 📄 License

This project is created for learning and educational purposes.
