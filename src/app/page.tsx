"use client";

import { useRouter } from "next/navigation";
import { BY_ID, LISTS } from "@/data/books";
import { useStore } from "@/lib/store";
import Hero from "@/components/Hero";
import Shelf3D from "@/components/Shelf3D";
import Cover from "@/components/Cover";

export default function HomePage() {
  const router = useRouter();
  const { dispatch } = useStore();

  const openList = (id: string) => {
    dispatch({ type: "setListFilter", id });
    router.push("/explore");
  };

  return (
    <div className="fade-up">
      <div className="pt-2.5">
        <Hero />
      </div>

      <div className="mx-4 mt-9 mb-3.5 flex items-baseline justify-between">
        <h2 className="font-serif text-[30px] leading-none text-cream-l">The Virtual Shelf</h2>
        <span className="lbl !text-[11px]">Tap a book</span>
      </div>
      <Shelf3D />

      <div className="mx-4 mt-9 mb-3.5 flex items-baseline justify-between">
        <h2 className="font-serif text-[30px] leading-none text-cream-l">Curated Lists</h2>
        <span className="lbl !text-[11px]">By mood</span>
      </div>

      <div className="scroll-x">
        {LISTS.map((l) => (
          <button
            key={l.id}
            onClick={() => openList(l.id)}
            aria-label={`Open list ${l.name}`}
            className="flex w-[80%] max-w-[310px] shrink-0 snap-start flex-col gap-3.5 rounded-3xl border border-amber/20 bg-[linear-gradient(150deg,rgba(84,16,22,.6),rgba(14,4,5,.92))] p-4.5 text-left"
          >
            <div className="relative h-[104px]">
              {l.ids.slice(0, 4).map((id, i) => (
                <div
                  key={id}
                  className="absolute bottom-0 w-[68px] shadow-[-4px_8px_18px_rgba(0,0,0,.6)]"
                  style={{ left: i * 46, zIndex: i, transform: `rotate(${(i - 1.5) * 3}deg)` }}
                >
                  <Cover book={BY_ID[id]} sheen={false} />
                </div>
              ))}
            </div>
            <div>
              <h3 className="font-serif text-[26px] leading-none text-cream-l">{l.name}</h3>
              <p className="mt-1 text-[13px] text-cream-m">{l.sub}</p>
            </div>
            <div className="flex justify-between font-mono text-[11px] font-semibold uppercase tracking-[.12em] text-amber">
              <span>{l.ids.length} books</span>
              <span>View →</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
