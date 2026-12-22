"use client";

import { useState } from "react";
import { BY_ID, FEATURED } from "@/data/books";
import { coverAuthor } from "@/lib/format";
import { useStore } from "@/lib/store";
import Hero3D from "./Hero3D";
import { ChevronL, ChevronR } from "./Icons";

/** "Book of the Month": three.js book with the app's caption and controls. */
export default function Hero() {
  const { state, dispatch } = useStore();
  const [idx, setIdx] = useState(0);
  const book = BY_ID[FEATURED[idx]];
  const cycle = (d: number) => setIdx((i) => (i + d + FEATURED.length) % FEATURED.length);

  return (
    <section
      aria-label="Book of the month"
      className="relative mx-4 mt-2.5 h-[min(66dvh,540px)] min-h-[430px] overflow-hidden rounded-[30px] border border-amber/25 shadow-[0_30px_70px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,200,120,.1)]"
      style={{ background: "radial-gradient(90% 65% at 50% 22%, #3b1810 0%, #14060a 55%, #070203 100%)" }}
    >
      <Hero3D book={book} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[3] flex items-start justify-between pl-4 pr-2 pt-3.5">
        <span className="tag bg-[rgba(8,2,3,.6)] backdrop-blur-md">Book of the Month</span>
        <button
          className="pointer-events-auto flex min-h-12 items-center gap-2 rounded-full border border-amber/20 bg-[rgba(14,4,5,.72)] px-4 font-mono text-[11px] font-semibold uppercase tracking-[.12em] backdrop-blur-md"
          aria-pressed={state.prefs.lamp}
          onClick={() => dispatch({ type: "setPref", key: "lamp", value: !state.prefs.lamp })}
        >
          <i
            className={`h-2 w-2 rounded-full transition-all ${
              state.prefs.lamp ? "bg-amber shadow-[0_0_10px_#ffae2b]" : "bg-cream/30"
            }`}
          />
          {state.prefs.lamp ? "Lamp on" : "Lamp off"}
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-[3] bg-gradient-to-t from-[rgba(5,1,2,.96)] via-[rgba(5,1,2,.55)] to-transparent px-[18px] pb-[18px] pt-16">
        <div key={book.id} className="fade-up">
          <h2 className="serif-title mt-2 font-serif text-[32px]">{book.short}</h2>
          <p className="text-[13px] text-cream-m">
            {coverAuthor(book)} · {book.pillar.toLowerCase()}
          </p>
        </div>
        <div className="mt-3.5 flex items-center gap-2.5">
          <button
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-amber/30 bg-[rgba(8,2,3,.6)]"
            aria-label="Previous featured book"
            onClick={() => cycle(-1)}
          >
            <ChevronL />
          </button>
          <button className="btn-pri flex-1" onClick={() => dispatch({ type: "openBook", id: book.id })}>
            Open Dossier
          </button>
          <button
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-amber/30 bg-[rgba(8,2,3,.6)]"
            aria-label="Next featured book"
            onClick={() => cycle(1)}
          >
            <ChevronR />
          </button>
        </div>
      </div>
    </section>
  );
}
