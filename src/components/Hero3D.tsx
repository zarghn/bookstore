"use client";

import { useEffect, useRef } from "react";
import type { Book } from "@/data/books";
import { readFonts } from "@/three/canvasTextures";
import { createHeroScene, type HeroHandle } from "@/three/heroScene";
import { useStore } from "@/lib/store";

/** Mounts the three.js hero book into its container and keeps it in sync with app state. */
export default function Hero3D({ book }: { book: Book }) {
  const { state } = useStore();
  const wrap = useRef<HTMLDivElement>(null);
  const handle = useRef<HeroHandle | null>(null);

  // Latest values for the one-off creation step (avoid re-creating the scene).
  const init = useRef({ book, lamp: state.prefs.lamp, still: state.prefs.motion });
  init.current = { book, lamp: state.prefs.lamp, still: state.prefs.motion };

  // Create once, after the display fonts are ready (canvas covers need them).
  useEffect(() => {
    let cancelled = false;
    const el = wrap.current;
    if (!el) return;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      const v = init.current;
      handle.current = createHeroScene({
        container: el,
        book: v.book,
        fonts: readFonts(),
        lampOn: v.lamp,
        still: v.still,
      });
    });
    return () => {
      cancelled = true;
      handle.current?.dispose();
      handle.current = null;
    };
  }, []);

  useEffect(() => handle.current?.setBook(book), [book]);
  useEffect(() => handle.current?.setLamp(state.prefs.lamp), [state.prefs.lamp]);
  useEffect(() => handle.current?.setStill(state.prefs.motion), [state.prefs.motion]);

  return (
    <div
      ref={wrap}
      aria-label="Interactive 3D book. Drag to rotate."
      className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing [&_canvas]:block [&_canvas]:h-full [&_canvas]:w-full"
    />
  );
}
