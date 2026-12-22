"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { readFonts } from "@/three/canvasTextures";
import { createShelfScene, type ShelfHandle } from "@/three/shelfScene";

/** "The Virtual Shelf": the three.js bookcase. Builds lazily when it nears the viewport. */
export default function Shelf3D() {
  const { state, dispatch } = useStore();
  const wrap = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const handle = useRef<ShelfHandle | null>(null);
  const lampRef = useRef(state.prefs.lamp);
  lampRef.current = state.prefs.lamp;

  useEffect(() => {
    const el = wrap.current;
    const tooltip = tip.current;
    if (!el || !tooltip) return;
    let cancelled = false;
    let created: ShelfHandle | null = null;

    const start = async () => {
      await document.fonts.ready;
      if (cancelled) return;
      created = createShelfScene({
        container: el,
        tooltip,
        fonts: readFonts(),
        lampOn: lampRef.current,
        onOpen: (id) => dispatch({ type: "openBook", id }),
        onTogglePull: () => dispatch({ type: "setPref", key: "lamp", value: !lampRef.current }),
      });
      handle.current = created;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !created) {
          io.disconnect();
          void start();
        }
      },
      { rootMargin: "400px" }
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      created?.dispose();
      handle.current = null;
    };
  }, [dispatch]);

  useEffect(() => {
    handle.current?.setLamp(state.prefs.lamp);
  }, [state.prefs.lamp]);

  return (
    <section
      aria-label="Virtual bookshelf with 36 volumes"
      className="relative mx-4 mt-2.5 h-[min(70dvh,560px)] min-h-[440px] overflow-hidden rounded-[26px] border border-amber/20 bg-[#030101]"
    >
      <div ref={wrap} className="absolute inset-0 [&_canvas]:block [&_canvas]:h-full [&_canvas]:w-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3.5">
        <span className="tag bg-[rgba(8,2,3,.6)] backdrop-blur-md">36 Volumes</span>
        <button
          className="pointer-events-auto flex min-h-12 items-center gap-2 rounded-full border border-amber/20 bg-[rgba(14,4,5,.72)] px-4 font-mono text-[11px] font-semibold uppercase tracking-[.12em] backdrop-blur-md"
          aria-pressed={state.prefs.lamp}
          onClick={() => dispatch({ type: "setPref", key: "lamp", value: !state.prefs.lamp })}
        >
          <i className={`h-2 w-2 rounded-full ${state.prefs.lamp ? "bg-amber shadow-[0_0_10px_#ffae2b]" : "bg-cream/30"}`} />
          {state.prefs.lamp ? "Lamp: on" : "Lamp: off"}
        </button>
      </div>

      <p className="pointer-events-none absolute inset-x-0 bottom-3 z-10 text-center font-mono text-[10px] uppercase tracking-[.16em] text-cream/40">
        Tap any spine to open its dossier
      </p>

      <div
        ref={tip}
        className="pointer-events-none fixed z-[80] w-[240px] -translate-x-1/2 -translate-y-full rounded-xl border border-amber/30 bg-[rgba(12,4,5,.95)] p-3 opacity-0 transition-opacity duration-200"
      >
        <div className="mb-1.5 flex items-center gap-2">
          <span data-f="swatch" className="h-3 w-3 rounded-sm" />
          <span data-f="num" className="font-mono text-[10px] tracking-[.12em] text-amber" />
        </div>
        <div data-f="pillar" className="font-mono text-[9px] uppercase tracking-[.14em] text-cream-m" />
        <div data-f="title" className="font-serif text-[17px] leading-tight text-cream-l" />
        <div data-f="author" className="mt-0.5 text-xs text-cream-m" />
      </div>
    </section>
  );
}
