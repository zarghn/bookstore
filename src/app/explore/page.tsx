"use client";

import { useEffect, useMemo, useState } from "react";
import { BOOKS, CATS, LISTS, SORTS, type CatKey } from "@/data/books";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sound";
import BookCard from "@/components/BookCard";
import { SearchIcon } from "@/components/Icons";

export default function ExplorePage() {
  const { state, dispatch } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CatKey | "all">("all");
  const [sort, setSort] = useState(0);
  const listId = state.listFilter;
  const list = LISTS.find((l) => l.id === listId) ?? null;

  // Opening a curated list starts from a clean slate.
  useEffect(() => {
    if (listId) {
      setCat("all");
      setQ("");
    }
  }, [listId]);

  // Search icon in the app bar links here with ?focus=1.
  useEffect(() => {
    if (window.location.search.includes("focus=1")) {
      document.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
    }
  }, []);

  const results = useMemo(() => {
    let L = BOOKS.slice();
    if (list) L = L.filter((b) => list.ids.includes(b.id));
    if (cat !== "all") L = L.filter((b) => b.cat === cat);
    const term = q.trim().toLowerCase();
    if (term) {
      L = L.filter((b) =>
        `${b.title} ${b.author} ${b.pillar} ${b.syn} ${CATS[b.cat][0]}`.toLowerCase().includes(term)
      );
    }
    if (sort === 1) L.sort((a, b) => a.short.localeCompare(b.short));
    if (sort === 2) L.sort((a, b) => parseInt(b.year) - parseInt(a.year));
    if (sort === 3) L.sort((a, b) => a.price - b.price);
    return L;
  }, [list, cat, q, sort]);

  const reset = () => {
    setQ("");
    setCat("all");
    dispatch({ type: "setListFilter", id: null });
  };

  const pills: [CatKey | "all", string][] = [
    ["all", "All"],
    ...(Object.keys(CATS) as CatKey[]).map((k) => [k, CATS[k][0]] as [CatKey, string]),
  ];

  return (
    <div className="fade-up">
      <div className="px-4 pb-1 pt-4">
        <h1 className="font-serif text-[38px] leading-none text-cream-l">Explore</h1>
        <p className="mt-1.5 text-sm text-cream-m">Seven pillars of the self-making life.</p>
      </div>

      <div className="sticky top-[calc(var(--safe-t)+68px)] z-30 bg-gradient-to-b from-[rgba(5,1,2,.96)] via-[rgba(5,1,2,.96)] to-transparent pb-1 pt-2.5">
        <label className="mx-4 flex min-h-[52px] items-center gap-2.5 rounded-[18px] border border-cream/15 bg-white/[.05] px-4 focus-within:border-amber">
          <SearchIcon className="shrink-0 text-cream-m" size={20} />
          <span className="sr-only">Search</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Title, author or idea"
            autoComplete="off"
            className="h-12 min-w-0 flex-1 bg-transparent text-base font-medium text-cream-l outline-none placeholder:text-cream-m"
          />
        </label>

        <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto px-4 pb-1.5" role="group" aria-label="Filter by pillar">
          {pills.map(([k, label]) => (
            <button
              key={k}
              aria-pressed={cat === k}
              onClick={() => {
                setCat(k);
                sfx.tick(state.prefs.sound);
              }}
              className={`min-h-12 shrink-0 whitespace-nowrap rounded-full border px-4.5 text-xs font-bold tracking-[.04em] transition ${
                cat === k
                  ? "border-amber bg-amber text-[#1a0904] shadow-[0_6px_22px_rgba(255,174,43,.25)]"
                  : "border-cream/15 bg-white/[.04] text-cream"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {list && (
        <div className="mx-4 mb-2 flex items-center justify-between rounded-2xl border border-amber/25 bg-amber/[.08] py-2.5 pl-4 pr-2 text-[13px]">
          <span>List: {list.name}</span>
          <button
            className="min-h-12 min-w-[48px] font-extrabold text-amber"
            aria-label="Clear list filter"
            onClick={() => dispatch({ type: "setListFilter", id: null })}
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex items-center justify-between px-4 pb-2 pt-1 font-mono text-[11px] font-semibold uppercase tracking-[.1em] text-cream-m">
        <span>
          {results.length} {results.length === 1 ? "volume" : "volumes"}
          {cat !== "all" ? ` · ${CATS[cat][0]}` : ""}
        </span>
        <button className="min-h-12 px-1 text-amber" onClick={() => setSort((s) => (s + 1) % SORTS.length)}>
          Sort: {SORTS[sort]}
        </button>
      </div>

      <div className="flex flex-col gap-3 px-4">
        {results.length ? (
          results.map((b) => <BookCard key={b.id} book={b} />)
        ) : (
          <div className="px-7 py-12 text-center text-cream-m">
            <h3 className="mb-1.5 font-serif text-[26px] text-cream-l">Nothing on this shelf</h3>
            <p>Try a different word or clear a filter.</p>
            <button className="btn-sec mx-auto mt-4 max-w-[260px]" onClick={reset}>
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
