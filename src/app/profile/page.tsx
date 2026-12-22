"use client";

import Link from "next/link";
import { BY_ID } from "@/data/books";
import { money } from "@/lib/format";
import { sfx } from "@/lib/sound";
import { useStore, type Prefs, type RTheme } from "@/lib/store";
import Cover from "@/components/Cover";
import { BagIcon } from "@/components/Icons";

const THEMES: [RTheme, string][] = [
  ["night", "Night"],
  ["amber", "Amber"],
  ["sepia", "Sepia"],
];

/** Toggle row used in preferences. */
function Switch({ on, label, sub, onClick }: { on: boolean; label: string; sub: string; onClick: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-between gap-3.5 border-t border-cream/10 text-left first:border-t-0"
    >
      <span>
        <span className="block">{label}</span>
        <small className="block text-xs text-cream-m">{sub}</small>
      </span>
      <i
        className={`relative h-8 w-[54px] shrink-0 rounded-full transition-colors ${on ? "bg-amber" : "bg-[#2a1a17]"}`}
      >
        <i
          className={`absolute top-1 left-1 h-6 w-6 rounded-full transition-transform ${
            on ? "translate-x-[22px] bg-[#1a0904]" : "bg-cream"
          }`}
        />
      </i>
    </button>
  );
}

export default function ProfilePage() {
  const { state, dispatch, totals } = useStore();
  const P = state.prefs;
  const ids = Object.keys(state.cart).map(Number);
  const t = totals("std");

  const togglePref = (key: keyof Prefs) => {
    if (key === "lamp") {
      dispatch({ type: "setPref", key, value: !P.lamp });
      sfx.lamp(!P.lamp, P.sound);
      return;
    }
    dispatch({ type: "setPref", key, value: !P[key] });
    if (key === "sound") sfx.tick(!P.sound);
  };

  return (
    <div className="fade-up">
      <div className="px-4 pb-1 pt-4">
        <h1 className="font-serif text-[38px] leading-none text-cream-l">Profile &amp; Cart</h1>
        <p className="mt-1.5 text-sm text-cream-m">Your reader card, basket and preferences.</p>
      </div>

      <div className="card flex items-center gap-3.5">
        <div
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full font-disp text-[22px] font-bold text-[#1a0904]"
          style={{ background: "linear-gradient(135deg,#ffc15a,#b8671a)", boxShadow: "0 0 0 3px rgba(255,174,43,.2)" }}
          aria-hidden
        >
          K
        </div>
        <div>
          <h2 className="font-serif text-[28px] leading-none text-cream-l">Reader Card</h2>
          <p className="mt-1 text-[13px] text-cream-m">
            {Object.keys(state.shelf).length} on shelf · {state.saved.length} dossiers saved
          </p>
        </div>
      </div>

      <div className="card">
        <h4 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-[.18em] text-amber">Your basket</h4>

        {ids.length ? (
          <>
            {ids.map((id) => {
              const b = BY_ID[id];
              const q = state.cart[id];
              return (
                <div key={id} className="grid grid-cols-[56px_1fr_auto] items-center gap-3 border-t border-cream/10 py-2.5 first:border-t-0">
                  <button type="button" className="block" aria-label={`Open ${b.title}`} onClick={() => dispatch({ type: "openBook", id })}>
                    <Cover book={b} sheen={false} />
                  </button>
                  <div className="min-w-0">
                    <h3 className="font-serif text-[19px] leading-tight text-cream-l">{b.short}</h3>
                    <p className="font-mono text-xs text-cream-m">{money(b.price)}</p>
                  </div>
                  <div className="flex items-center rounded-full border border-cream/10 bg-black/35">
                    <button className="h-12 w-12 text-xl" aria-label={`Decrease quantity of ${b.short}`} onClick={() => dispatch({ type: "qty", id, d: -1 })}>
                      −
                    </button>
                    <span className="min-w-[22px] text-center font-mono text-[13px]">{q}</span>
                    <button className="h-12 w-12 text-xl" aria-label={`Increase quantity of ${b.short}`} onClick={() => dispatch({ type: "qty", id, d: 1 })}>
                      +
                    </button>
                  </div>
                </div>
              );
            })}

            <Switch
              on={state.gift}
              label="Gift wrapping"
              sub="Oxblood paper & wax seal · +$4.00"
              onClick={() => dispatch({ type: "toggleGift" })}
            />

            <Row label="Subtotal" value={money(t.sub)} />
            {t.gift > 0 && <Row label="Gift wrapping" value={money(t.gift)} />}
            <Row label="Shipping" value={t.sh ? money(t.sh) : "Free"} />
            <div className="mt-1.5 flex justify-between border-t border-amber/20 pt-3 font-serif text-[26px] text-cream-l">
              <span>Total</span>
              <span>{money(t.total)}</span>
            </div>

            <button className="btn-pri mt-3 w-full" onClick={() => dispatch({ type: "openCheckout" })}>
              <BagIcon /> Checkout
            </button>
            <p className="mt-2 text-xs text-cream-m">Free shipping over $60. Checkout is a preview — no payment is taken.</p>
          </>
        ) : (
          <div className="px-2.5 py-6 text-center text-cream-m">
            <h3 className="mb-1 font-serif text-[26px] text-cream-l">Basket is empty</h3>
            <p>Purchased books will wait here.</p>
            <Link href="/explore" className="btn-sec mx-auto mt-4 max-w-[260px]">
              Browse the collection
            </Link>
          </div>
        )}
      </div>

      <div className="card">
        <h4 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-[.18em] text-amber">Reader preferences</h4>
        <Switch on={P.sound} label="Sound effects" sub="Lamp clicks, page turns, chimes" onClick={() => togglePref("sound")} />
        <Switch on={P.lamp} label="Warm lamp lighting" sub="Amber tungsten glow across the app" onClick={() => togglePref("lamp")} />
        <Switch on={P.grain} label="Film grain" sub="35mm texture overlay" onClick={() => togglePref("grain")} />
        <Switch on={P.motion} label="Reduce motion" sub="Calmer transitions, still 3D book" onClick={() => togglePref("motion")} />

        <div className="mt-2 border-t border-cream/10 pt-3">
          <span className="text-[15px]">Reader theme</span>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {THEMES.map(([k, l]) => (
              <button
                key={k}
                aria-pressed={P.rtheme === k}
                onClick={() => dispatch({ type: "setPref", key: "rtheme", value: k })}
                className={`min-h-14 rounded-2xl border-2 text-xs font-bold ${
                  k === "night" ? "bg-[#0b0405] text-[#e8d8c0]" : k === "sepia" ? "bg-[#dec4a9] text-[#3a1410]" : "bg-[#1a0d06] text-[#ffd9a0]"
                } ${P.rtheme === k ? "border-amber" : "border-transparent"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2 flex min-h-14 items-center gap-3">
          <span className="min-w-[92px] text-[15px]">Text size</span>
          <input
            type="range"
            min={15}
            max={28}
            step={1}
            value={P.font}
            aria-label="Reader text size"
            className="h-12 flex-1"
            onChange={(e) => dispatch({ type: "setPref", key: "font", value: Number(e.target.value) })}
          />
          <b className="min-w-[36px] font-mono text-xs text-amber">{P.font}px</b>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 text-sm text-cream">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
