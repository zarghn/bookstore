"use client";

import { useEffect, useState } from "react";
import { useSheetDrag } from "@/lib/useSheetDrag";
import { BY_ID } from "@/data/books";
import { money } from "@/lib/format";
import { sfx } from "@/lib/sound";
import { useStore, type PayKey, type ShipKey } from "@/lib/store";
import { CloseIcon } from "./Icons";

function Option({
  active,
  onClick,
  title,
  sub,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  sub: string;
}) {
  return (
    <button
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
        active ? "border-amber bg-amber/[.08]" : "border-cream/10 bg-white/[.02]"
      }`}
    >
      <i
        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
          active ? "border-amber bg-amber shadow-[inset_0_0_0_3px_#1a0904]" : "border-cream/40"
        }`}
      />
      <span className="flex flex-col">
        <span className="font-semibold text-cream-l">{title}</span>
        <small className="text-xs text-cream-m">{sub}</small>
      </span>
    </button>
  );
}

export default function CheckoutSheet() {
  const { state, dispatch, totals } = useStore();
  const [ship, setShip] = useState<ShipKey>("std");
  const [pay, setPay] = useState<PayKey>("wallet");
  const [placed, setPlaced] = useState(false);
  const open = state.checkoutOpen;

  // Reset the flow each time the sheet is opened.
  useEffect(() => {
    if (open) {
      setShip("std");
      setPay("wallet");
      setPlaced(false);
    }
  }, [open]);

  const close = () => dispatch({ type: "closeCheckout" });
  const { sheetRef, handleProps } = useSheetDrag(close);

  if (!open) return null;

  const t = totals(ship);
  const ids = Object.keys(state.cart).map(Number);

  const place = () => {
    sfx.chime(state.prefs.sound);
    dispatch({ type: "placeOrder" });
    setPlaced(true);
  };

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-[rgba(5,1,2,.72)] backdrop-blur-[5px]" onClick={close} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Checkout preview"
        ref={sheetRef}
        className="sheet-enter fixed inset-x-0 bottom-0 z-[70] mx-auto flex max-h-[90dvh] max-w-[640px] flex-col rounded-t-[30px] border border-b-0 border-amber/25 bg-gradient-to-b from-[#1d080b] to-[#0b0304]"
      >
        <div className="flex cursor-grab flex-col px-4 pb-2 pt-2.5" {...handleProps}>
          <span className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-cream/25" />
          <div className="flex items-center justify-between">
            <span className="tag">Checkout preview</span>
            <button className="icon-btn" aria-label="Close checkout" onClick={close}>
              <CloseIcon />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
          {placed ? (
            <div className="py-6 text-center">
              <svg viewBox="0 0 120 120" className="mx-auto h-28 w-28" aria-hidden>
                <circle cx="60" cy="60" r="52" fill="none" stroke="#ffae2b" strokeWidth="3" strokeDasharray="330" strokeDashoffset="0" />
                <circle cx="60" cy="60" r="42" fill="#541016" />
                <path d="M40 61l14 14 27-30" fill="none" stroke="#ffae2b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h2 className="serif-title mt-3 font-serif text-[32px]">Order sealed</h2>
              <p className="mt-2 text-sm text-cream-m">
                Your books are being wrapped. A confirmation would arrive by email in the real store.
              </p>
            </div>
          ) : ids.length === 0 ? (
            <p className="py-10 text-center text-cream-m">Your basket is empty.</p>
          ) : (
            <>
              <h2 className="serif-title font-serif text-[30px]">Review your order</h2>
              <div className="mt-3.5">
                {ids.map((id) => (
                  <div key={id} className="flex justify-between py-1.5 text-sm text-cream">
                    <span>
                      {state.cart[id]}× {BY_ID[id].short}
                    </span>
                    <span>{money(BY_ID[id].price * state.cart[id])}</span>
                  </div>
                ))}
              </div>

              <span className="lbl mt-4">Delivery</span>
              <div className="mt-2 space-y-2" role="radiogroup" aria-label="Delivery">
                <Option
                  active={ship === "std"}
                  onClick={() => setShip("std")}
                  title="Standard · 3–5 days"
                  sub={t.sub >= 60 ? "Free" : "$6.00"}
                />
                <Option active={ship === "exp"} onClick={() => setShip("exp")} title="Express · next day" sub="$9.00" />
              </div>

              <span className="lbl mt-4">Payment</span>
              <div className="mt-2 space-y-2" role="radiogroup" aria-label="Payment">
                <Option active={pay === "wallet"} onClick={() => setPay("wallet")} title="Digital wallet" sub="One-tap, biometric" />
                <Option active={pay === "card"} onClick={() => setPay("card")} title="Credit card" sub="Preview only" />
              </div>

              <div className="mt-4 flex justify-between border-t border-amber/20 pt-3 font-serif text-[26px] text-cream-l">
                <span>Total</span>
                <span>{money(t.total)}</span>
              </div>
              <p className="mt-2 text-xs text-cream-m">
                This is a design preview. No payment is processed and no data leaves your device.
              </p>
            </>
          )}
        </div>

        <div className="border-t border-amber/10 p-3.5 pb-[calc(14px+var(--safe-b))]">
          {placed ? (
            <button className="btn-pri w-full" onClick={close}>
              Back to the shelf
            </button>
          ) : (
            <button className="btn-pri w-full" disabled={ids.length === 0} onClick={place}>
              Place order · {money(t.total)}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
