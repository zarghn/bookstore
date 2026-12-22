"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { StoreProvider, useStore, type Action } from "@/lib/store";
import { unlockAudio } from "@/lib/sound";
import AppBar from "./AppBar";
import BottomNav from "./BottomNav";
import BookSheet from "./BookSheet";
import CheckoutSheet from "./CheckoutSheet";
import Reader from "./Reader";
import Toast from "./Toast";

type Overlay = "book" | "reader" | "checkout";

const CLOSE: Record<Overlay, Action> = {
  book: { type: "closeBook" },
  reader: { type: "closeReader" },
  checkout: { type: "closeCheckout" },
};

/**
 * One place that makes overlays behave like native screens:
 * - the Android / browser back button closes the topmost sheet or reader
 * - Escape does the same
 * - each open overlay gets a history entry, so back never leaves the app by accident
 */
function OverlayManager() {
  const { state, dispatch } = useStore();
  const stack = useRef<Overlay[]>([]);
  // history.back() calls we made ourselves; their popstate events must be ignored.
  const ownPops = useRef(0);
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  // Sync the stack with what is actually open.
  useEffect(() => {
    const now: Overlay[] = [];
    if (state.bookId !== null) now.push("book");
    if (state.readerId !== null) now.push("reader");
    if (state.checkoutOpen) now.push("checkout");

    const prev = stack.current;
    const removed = prev.filter((o) => !now.includes(o));
    const added = now.filter((o) => !prev.includes(o));
    stack.current = prev.filter((o) => now.includes(o)).concat(added);

    for (const _ of added) {
      history.pushState({ ...history.state, ov: stack.current.length }, "");
    }
    for (const _ of removed) {
      ownPops.current++;
      history.back();
    }
  }, [state.bookId, state.readerId, state.checkoutOpen]);

  useEffect(() => {
    const onPop = () => {
      if (ownPops.current > 0) {
        ownPops.current--;
        return;
      }
      const top = stack.current.pop();
      if (top) dispatchRef.current(CLOSE[top]);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || stack.current.length === 0) return;
      history.back(); // the popstate handler above does the closing
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return null;
}

/** Applies global body classes from preferences and manages page scroll lock. */
function GlobalEffects() {
  const { state } = useStore();
  const { lamp, grain, sound } = state.prefs;

  useEffect(() => {
    document.body.classList.toggle("lamp-off", !lamp);
  }, [lamp]);

  useEffect(() => {
    document.body.classList.toggle("no-grain", !grain);
  }, [grain]);

  // Browsers only allow audio after a user gesture; unlock it on the first one.
  useEffect(() => {
    if (!sound) return;
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [sound]);

  const overlayOpen = state.bookId !== null || state.checkoutOpen || state.readerId !== null;
  useEffect(() => {
    document.body.classList.toggle("lock", overlayOpen);
  }, [overlayOpen]);

  return null;
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <GlobalEffects />
      <OverlayManager />
      <AppBar />
      <main className="mx-auto max-w-[720px]">{children}</main>
      <BottomNav />
      <BookSheet />
      <CheckoutSheet />
      <Reader />
      <Toast />
      <div className="grain" />
      <div className="vignette" />
    </StoreProvider>
  );
}
