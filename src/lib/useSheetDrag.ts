"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";

/**
 * Swipe-down-to-dismiss for bottom sheets.
 * Attach `sheetRef` to the <aside> and spread `handleProps` on the grab area.
 */
export function useSheetDrag(onDismiss: () => void) {
  const sheetRef = useRef<HTMLElement>(null);
  const start = useRef<{ y: number; t: number; dy: number } | null>(null);

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    start.current = { y: e.clientY, t: performance.now(), dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const s = start.current;
    if (!s || !sheetRef.current) return;
    s.dy = Math.max(0, e.clientY - s.y);
    sheetRef.current.style.transition = "none";
    sheetRef.current.style.transform = `translateY(${s.dy}px)`;
  };

  const end = () => {
    const s = start.current;
    start.current = null;
    if (!s || !sheetRef.current) return;
    const velocity = s.dy / Math.max(1, performance.now() - s.t);
    if (s.dy > 120 || velocity > 0.8) {
      onDismiss();
    } else {
      sheetRef.current.style.transition = "transform .35s cubic-bezier(.2,.8,.2,1)";
      sheetRef.current.style.transform = "";
    }
  };

  return {
    sheetRef,
    handleProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: end,
      onPointerCancel: end,
      style: { touchAction: "none" as const },
    },
  };
}
