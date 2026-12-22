"use client";

import { useStore } from "@/lib/store";
import { type Book } from "@/data/books";
import { coverAuthor, money } from "@/lib/format";
import Cover from "./Cover";
import SaveButton from "./SaveButton";

/** Result card used on Explore and the Saved tab. */
export default function BookCard({ book: b }: { book: Book }) {
  const { dispatch } = useStore();
  return (
    <div className="grid min-h-[120px] grid-cols-[82px_1fr_48px] items-center gap-3.5 rounded-[20px] border border-cream/10 bg-white/[.03] p-3">
      <button
        type="button"
        aria-label={`Open ${b.title}`}
        onClick={() => dispatch({ type: "openBook", id: b.id })}
        className="col-span-2 grid grid-cols-[82px_1fr] items-center gap-3.5 rounded-xl text-left transition active:scale-[.99]"
      >
        <Cover book={b} className="w-[82px] shadow-[-4px_8px_16px_rgba(0,0,0,.55)]" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="tag">{b.pillar}</span>
          <span className="serif-title font-serif text-[21px]">{b.short}</span>
          <span className="text-[12.5px] text-cream-m">
            {coverAuthor(b)} · {b.year}
          </span>
          <span className="price">{money(b.price)}</span>
        </div>
      </button>
      <SaveButton id={b.id} title={b.short} />
    </div>
  );
}
