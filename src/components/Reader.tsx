"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BY_ID, PRACTICE, type Book } from "@/data/books";
import { sfx } from "@/lib/sound";
import { useStore, type Face, type RTheme } from "@/lib/store";
import { ChevronL, ChevronR, TypeIcon } from "./Icons";

interface SamplePage {
  kicker: string;
  heading: string;
  paragraphs?: string[];
  quote?: string;
  list?: string[];
  after?: string[];
  fine?: string;
}

/** Original editorial primer written for the app (not excerpted from the book). */
function samplePages(b: Book): SamplePage[] {
  const lc = b.pillar.toLowerCase();
  return [
    {
      kicker: `Preface · ${b.num}`,
      heading: "Why this book, why now",
      paragraphs: [
        `Some books are read once and shelved. Others quietly change how an ordinary Tuesday feels. ${b.short} belongs to the second kind.`,
        `First published in ${b.year}, it circles one question — ${lc} — and has kept readers returning ever since.`,
        b.syn,
      ],
    },
    {
      kicker: "The core idea",
      heading: "Hold one principle",
      paragraphs: [`If you remember a single line, make it this: ${b.law}.`],
      quote: b.quote,
      after: ["Hold the idea loosely at first. Carry it through one unremarkable day and see where it fits — and where it does not."],
    },
    {
      kicker: "Practice",
      heading: "A five-minute experiment",
      list: [
        PRACTICE[b.cat],
        "Write the principle on a card and keep it where you will see it tonight.",
        "Before bed, write one sentence about what happened. Nothing more.",
      ],
    },
    {
      kicker: "How to read it",
      heading: "Make room for the book",
      paragraphs: [
        "Ten pages a day is enough. Read with a pencil, and underline only the sentences you would argue with out loud.",
        "When a chapter irritates you, slow down: that is often the page doing its work.",
      ],
      fine: "This preview is an original Keymode editorial primer written for this app — it is not an excerpt from the book.",
    },
  ];
}

const THEMES: [RTheme, string][] = [
  ["night", "Night"],
  ["amber", "Amber"],
  ["sepia", "Sepia"],
];

export default function Reader() {
  const { state, dispatch } = useStore();
  const id = state.readerId;
  const open = id !== null;
  const b = id !== null ? BY_ID[id] : null;
  const pages = useMemo(() => (b ? samplePages(b) : []), [b]);
  const [index, setIndex] = useState(0);
  const [panel, setPanel] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const { rtheme, face, font, sound } = state.prefs;

  // Reset to the first page whenever a new sample opens.
  useEffect(() => {
    if (!open) return;
    setIndex(0);
    setPanel(false);
    scroller.current?.scrollTo({ left: 0 });
    sfx.page(sound);
  }, [open, id, sound]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const go = (i: number) => {
    const n = Math.max(0, Math.min(pages.length - 1, i));
    const el = scroller.current;
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: state.prefs.motion ? "auto" : "smooth" });
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (i !== index) {
      setIndex(i);
      sfx.page(sound);
    }
  };

  if (!open || !b) return null;

  const close = () => dispatch({ type: "closeReader" });
  const pref = (key: "font" | "face" | "rtheme", value: number | string) =>
    dispatch({ type: "setPref", key, value: value as never });

  return (
    <div
      data-theme={rtheme}
      role="dialog"
      aria-modal="true"
      aria-label={`Sample reader: ${b.short}`}
      className="fixed inset-0 z-[90] flex flex-col bg-[var(--rbg)] text-[var(--rtx)] [&_.r-accent]:text-[var(--rac)]"
      style={{ ["--rfs" as string]: `${font}px` }}
    >
      <div className="flex items-center justify-between px-3 pb-2 pt-[calc(12px+var(--safe-t))]">
        <button className="icon-btn border-current/20 bg-transparent" aria-label="Close reader" onClick={close}>
          <ChevronL />
        </button>
        <div className="max-w-[55%] truncate font-mono text-[11px] uppercase tracking-[.14em] opacity-70">{b.short}</div>
        <button
          className="icon-btn bg-transparent"
          aria-label="Typography options"
          aria-expanded={panel}
          onClick={() => setPanel((p) => !p)}
        >
          <TypeIcon />
        </button>
      </div>

      {panel && (
        <div className="mx-3 mb-2 space-y-3 rounded-2xl border border-current/15 bg-black/10 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span>Size</span>
            <div className="flex gap-2">
              <button className="btn-sec !min-h-12 !px-4 !text-current" onClick={() => pref("font", Math.max(15, font - 2))} aria-label="Smaller text">A−</button>
              <button className="btn-sec !min-h-12 !px-4 !text-current" onClick={() => pref("font", Math.min(30, font + 2))} aria-label="Larger text">A+</button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span>Face</span>
            <div className="flex gap-2">
              {(["serif", "sans"] as Face[]).map((f) => (
                <button key={f} aria-pressed={face === f} className={`min-h-12 rounded-xl px-4 capitalize ${face === f ? "bg-amber text-[#1a0904]" : "border border-current/20"}`} onClick={() => pref("face", f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span>Theme</span>
            <div className="flex gap-2">
              {THEMES.map(([k, l]) => (
                <button key={k} aria-pressed={rtheme === k} className={`min-h-12 rounded-xl px-3 ${rtheme === k ? "bg-amber text-[#1a0904]" : "border border-current/20"}`} onClick={() => pref("rtheme", k)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div
        ref={scroller}
        onScroll={onScroll}
        className="no-scrollbar flex flex-1 snap-x snap-mandatory overflow-x-auto"
      >
        {pages.map((p, i) => (
          <article
            key={i}
            className={`flex h-full w-full shrink-0 snap-center flex-col overflow-y-auto px-7 pb-8 pt-6 ${face === "sans" ? "font-sans" : "font-serif"}`}
            style={{ fontSize: `${font}px`, lineHeight: 1.6 }}
          >
            <div className="r-accent font-mono text-[11px] uppercase tracking-[.16em]">{p.kicker}</div>
            <h2 className="mb-4 mt-2 font-serif text-[1.6em] leading-tight">{p.heading}</h2>
            {p.paragraphs?.map((t, j) => (
              <p key={j} className="mb-4" dangerouslySetInnerHTML={{ __html: t }} />
            ))}
            {p.quote && (
              <blockquote className="my-4 border-l-2 border-[var(--rac)] pl-4 italic">“{p.quote}”</blockquote>
            )}
            {p.after?.map((t, j) => (
              <p key={j} className="mb-4">{t}</p>
            ))}
            {p.list && (
              <ol className="mb-4 list-decimal space-y-2 pl-5">
                {p.list.map((t, j) => (
                  <li key={j}>{t}</li>
                ))}
              </ol>
            )}
            {p.fine && <p className="mt-auto pt-6 text-[0.7em] opacity-60">{p.fine}</p>}
          </article>
        ))}
      </div>

      <div className="flex items-center gap-3 px-3 pb-[calc(14px+var(--safe-b))] pt-2">
        <button className="icon-btn border-current/20 bg-transparent" aria-label="Previous page" onClick={() => go(index - 1)}>
          <ChevronL />
        </button>
        <div className="flex flex-1 flex-col items-center gap-1.5">
          <div className="h-[3px] w-full overflow-hidden rounded bg-current/15">
            <i className="block h-full bg-[var(--rac)] transition-all" style={{ width: `${((index + 1) / pages.length) * 100}%` }} />
          </div>
          <span className="font-mono text-[11px] tracking-[.14em] opacity-70">
            PAGE {index + 1} / {pages.length}
          </span>
        </div>
        <button className="icon-btn border-current/20 bg-transparent" aria-label="Next page" onClick={() => go(index + 1)}>
          <ChevronR />
        </button>
      </div>
    </div>
  );
}

