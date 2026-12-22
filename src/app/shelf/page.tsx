"use client";

import Link from "next/link";
import { useState } from "react";
import { BY_ID, type Book } from "@/data/books";
import { useStore, type ShelfStatus } from "@/lib/store";
import { sfx } from "@/lib/sound";
import BookCard from "@/components/BookCard";
import Cover from "@/components/Cover";
import { TrashIcon } from "@/components/Icons";

type Tab = "reading" | "want" | "done" | "saved";
const TABS: [Tab, string][] = [
  ["reading", "Reading"],
  ["want", "Want"],
  ["done", "Finished"],
  ["saved", "Saved"],
];
const STATUS_BTNS: [ShelfStatus, string][] = [
  ["want", "Want"],
  ["reading", "Reading"],
  ["done", "Done"],
];

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="px-7 py-12 text-center text-cream-m">
      <h3 className="mb-1.5 font-serif text-[26px] text-cream-l">{title}</h3>
      <p>{text}</p>
      <Link href="/explore" className="btn-pri mx-auto mt-4 max-w-[260px]">
        Explore books
      </Link>
    </div>
  );
}

export default function ShelfPage() {
  const { state, dispatch } = useStore();
  const [tab, setTab] = useState<Tab>("reading");

  const entries = Object.entries(state.shelf).map(([id, v]) => ({ b: BY_ID[Number(id)], ...v }));
  const byStatus = (st: ShelfStatus) => entries.filter((e) => e.st === st);
  const reading = byStatus("reading");
  const avg = reading.length ? Math.round(reading.reduce((a, e) => a + e.pr, 0) / reading.length) : 0;

  const stackSrc: Book[] =
    tab === "saved"
      ? state.saved.map((id) => BY_ID[id])
      : byStatus(tab as ShelfStatus).map((e) => e.b);

  const finishIfFull = (value: string, id: number) => {
    if (Number(value) >= 100) {
      dispatch({ type: "setStatus", id, st: "done" });
      dispatch({ type: "toast", msg: "Finished! Moved to Finished." });
    }
  };

  const count = (t: Tab) => (t === "saved" ? state.saved.length : byStatus(t as ShelfStatus).length);

  return (
    <div className="fade-up">
      <div className="px-4 pb-1 pt-4">
        <h1 className="font-serif text-[38px] leading-none text-cream-l">My Shelf</h1>
        <p className="mt-1.5 text-sm text-cream-m">Your reading life, stacked beautifully.</p>
      </div>

      {/* Stack of spines for the active tab */}
      <div
        className="relative mx-4 mt-4 flex h-[236px] flex-col-reverse items-center justify-start overflow-hidden rounded-[26px] border border-amber/20 pb-6"
        style={{ background: "radial-gradient(70% 70% at 50% 15%, rgba(255,174,43,.18), rgba(56,10,14,.35) 55%, rgba(7,2,3,.9))" }}
      >
        <span className="absolute left-4 top-3.5 font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-amber">
          {TABS.find((t) => t[0] === tab)?.[1]} stack
        </span>
        {stackSrc.length === 0 && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-mono text-[10px] uppercase tracking-[.16em] text-cream-m">
            Your stack is empty
          </span>
        )}
        {stackSrc.slice(0, 7).map((b) => {
          const w = 190 + ((b.id * 37) % 90);
          const dx = ((b.id * 13) % 34) - 17;
          const rot = (((b.id * 7) % 9) - 4) / 4;
          return (
            <div
              key={b.id}
              className="stack-spine relative z-[1] flex items-center justify-center overflow-hidden whitespace-nowrap rounded-[3px] px-3 font-sans text-[10.5px] font-extrabold uppercase tracking-[.14em]"
              style={{
                width: w,
                background: b.bg,
                color: b.pri,
                ["--dx" as string]: `${dx}px`,
                ["--rot" as string]: `${rot}deg`,
              }}
            >
              {b.short}
            </div>
          );
        })}
        <div className="absolute inset-x-[12%] bottom-[22px] h-1.5 rounded bg-[linear-gradient(#4a2418,#1a0b08)] shadow-[0_8px_14px_rgba(0,0,0,.7)]" />
      </div>

      <div className="mx-4 mt-3.5 grid grid-cols-3 gap-2.5">
        <Stat value={entries.length} label="On shelf" />
        <Stat value={byStatus("done").length} label="Finished" />
        <Stat value={`${avg}%`} label="Avg progress" />
      </div>

      <div className="mx-4 mt-3.5 grid grid-cols-4 gap-1 rounded-full border border-cream/10 bg-white/[.04] p-1" role="tablist" aria-label="Shelf sections">
        {TABS.map(([k, l]) => {
          const n = count(k);
          return (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => {
                setTab(k);
                sfx.tick(state.prefs.sound);
              }}
              className={`min-h-12 rounded-full text-xs font-bold tracking-[.02em] transition ${
                tab === k ? "bg-amber/15 text-amber shadow-[inset_0_0_0_1px_rgba(255,174,43,.35)]" : "text-cream-m"
              }`}
            >
              {l}
              {n ? ` · ${n}` : ""}
            </button>
          );
        })}
      </div>

      <div className="mt-3.5 flex flex-col gap-3 px-4">
        {tab === "saved" ? (
          state.saved.length ? (
            state.saved.map((id) => <BookCard key={id} book={BY_ID[id]} />)
          ) : (
            <EmptyState title="No saved dossiers" text="Tap the bookmark on any book to keep its dossier here." />
          )
        ) : byStatus(tab as ShelfStatus).length ? (
          byStatus(tab as ShelfStatus).map((e) => (
            <article key={e.b.id} className="flex flex-col gap-3 rounded-[22px] border border-cream/10 bg-white/[.035] p-3.5">
              <div className="grid cursor-pointer grid-cols-[62px_1fr_48px] items-center gap-3.5">
                <button
                  className="text-left"
                  aria-label={`Open ${e.b.title}`}
                  onClick={() => dispatch({ type: "openBook", id: e.b.id })}
                >
                  <Cover book={e.b} />
                </button>
                <div className="min-w-0">
                  <h3 className="font-serif text-[21px] leading-tight text-cream-l">{e.b.short}</h3>
                  <p className="text-[12.5px] text-cream-m">{e.b.author}</p>
                </div>
                <button
                  className="icon-btn bg-transparent"
                  aria-label={`Remove ${e.b.short} from shelf`}
                  onClick={() => dispatch({ type: "unshelf", id: e.b.id })}
                >
                  <TrashIcon />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/35 p-1" role="group" aria-label="Reading status">
                {STATUS_BTNS.map(([k, l]) => (
                  <button
                    key={k}
                    aria-pressed={e.st === k}
                    onClick={() => dispatch({ type: "setStatus", id: e.b.id, st: k })}
                    className={`min-h-12 rounded-xl text-xs font-bold ${
                      e.st === k ? "bg-amber/15 text-amber" : "text-cream-m"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              {e.st === "reading" && (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={e.pr}
                    aria-label={`Progress for ${e.b.short}`}
                    className="h-12 flex-1"
                    onChange={(ev) =>
                      dispatch({ type: "setProgress", id: e.b.id, pr: Number(ev.target.value) })
                    }
                    onPointerUp={(ev) => finishIfFull(ev.currentTarget.value, e.b.id)}
                    onKeyUp={(ev) => finishIfFull(ev.currentTarget.value, e.b.id)}
                  />
                  <b className="min-w-[42px] text-right font-mono text-xs text-amber">{e.pr}%</b>
                </div>
              )}
            </article>
          ))
        ) : (
          <EmptyState
            title={
              tab === "reading"
                ? "Nothing in progress"
                : tab === "want"
                ? "Your wishlist is empty"
                : "No finished books yet"
            }
            text="Open any dossier and add it to your shelf."
          />
        )}
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-[18px] border border-cream/10 bg-white/[.035] px-2.5 py-3.5 text-center">
      <b className="block font-serif text-[30px] leading-none text-cream-l">{value}</b>
      <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[.12em] text-cream-m">{label}</span>
    </div>
  );
}
