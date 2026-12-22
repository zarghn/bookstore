"use client";

import { useEffect } from "react";
import { CATS, BOOKS, type Book } from "@/data/books";
import { money } from "@/lib/format";
import { sfx } from "@/lib/sound";
import { useStore } from "@/lib/store";
import { useSheetDrag } from "@/lib/useSheetDrag";
import Cover from "./Cover";
import SaveButton from "./SaveButton";
import { BagIcon, BookIcon, CloseIcon } from "./Icons";

const shelfLabel = (s: { st: string } | undefined) =>
  !s
    ? "Add to My Shelf"
    : "✓ " + ({ want: "Want to read", reading: "Reading", done: "Finished" } as Record<string, string>)[s.st];

export default function BookSheet() {
  const { state, dispatch, book } = useStore();
  const enableSound = state.prefs.sound;

  // Play the open chord whenever a new dossier appears.
  useEffect(() => {
    if (book) sfx.open(enableSound);
  }, [book?.id, enableSound]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => dispatch({ type: "closeBook" });
  const { sheetRef, handleProps } = useSheetDrag(close);

  if (!book) return null;
  const b: Book = book;
  const entry = state.shelf[b.id];
  const related = BOOKS.filter((x) => x.cat === b.cat && x.id !== b.id).slice(0, 4);

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-[rgba(5,1,2,.72)] backdrop-blur-[5px]" onClick={close} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Dossier: ${b.title}`}
        ref={sheetRef}
        className="sheet-enter fixed inset-x-0 bottom-0 z-[70] mx-auto flex h-[92dvh] max-w-[640px] flex-col rounded-t-[30px] border border-b-0 border-amber/25 bg-gradient-to-b from-[#1d080b] to-[#0b0304] shadow-[0_-30px_80px_rgba(0,0,0,.9)]"
      >
        <div className="flex cursor-grab flex-col items-stretch px-4 pb-2 pt-2.5" {...handleProps}>
          <span className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-cream/25" />
          <div className="flex items-center justify-between">
          <span className="tag">ARCHIVE // {b.num}</span>
          <div className="flex gap-2">
            <SaveButton id={b.id} title={b.short} />
            <button className="icon-btn" aria-label="Close dossier" onClick={close}>
              <CloseIcon />
            </button>
          </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain pb-6">
          <div className="mx-auto w-[60%] max-w-[260px] pt-2 [perspective:900px]">
            <Cover book={b} />
          </div>

          <div className="space-y-3 px-5 pt-5">
            <div className="flex flex-wrap gap-2">
              <span className="tag">{b.pillar}</span>
              <span className="tag">First published {b.year}</span>
            </div>
            <h2 className="serif-title font-serif text-[34px]">{b.title}</h2>
            <p className="text-[13px] text-cream-m">By {b.author}</p>
            <blockquote className="border-l-2 border-amber pl-3.5 font-serif text-[19px] italic text-cream">
              “{b.quote}”
            </blockquote>

            <span className="lbl pt-3">Executive Briefing</span>
            <p className="text-[14.5px] leading-relaxed text-cream">{b.syn}</p>

            <div className="rounded-2xl border border-amber/20 bg-amber/[.06] p-4">
              <span className="lbl">Core Principle</span>
              <b className="mt-1 block font-serif text-[21px] text-cream-l">{b.law}</b>
            </div>

            <button className="btn-sec w-full" onClick={() => dispatch({ type: "openReader", id: b.id })}>
              <BookIcon /> Read Sample
            </button>

            <span className="lbl pt-6">More in {CATS[b.cat][0]}</span>
            <div className="scroll-x !px-0">
              {related.map((r) => (
                <button
                  key={r.id}
                  onClick={() => dispatch({ type: "openBook", id: r.id })}
                  className="w-[46%] max-w-[190px] shrink-0 snap-start text-left"
                >
                  <Cover book={r} className="mb-2" />
                  <h3 className="font-serif text-[18px] leading-tight text-cream-l">{r.short}</h3>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 border-t border-amber/10 bg-[rgba(8,2,3,.9)] p-3.5 pb-[calc(14px+var(--safe-b))]">
          <button className="btn-sec" onClick={() => dispatch({ type: "cycleShelf", id: b.id })}>
            <BookIcon size={20} />
            <span>{shelfLabel(entry)}</span>
          </button>
          <button className="btn-pri whitespace-nowrap" onClick={() => dispatch({ type: "addCart", id: b.id })}>
            <BagIcon size={20} />
            <span>Purchase · {money(b.price)}</span>
          </button>
        </div>
      </aside>
    </>
  );
}

