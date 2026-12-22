"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useStore } from "@/lib/store";

export default function Toast() {
  const { state, dispatch } = useStore();
  const toast = state.toast;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => dispatch({ type: "clearToast" }), toast.action ? 4200 : 2400);
    return () => clearTimeout(t);
  }, [toast, dispatch]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-[100] flex justify-center px-4"
      style={{ bottom: "calc(var(--safe-b) + var(--nav-h) + 24px)" }}
    >
      {toast && (
        <div
          key={toast.key}
          className="fade-up pointer-events-auto flex min-h-[52px] items-center gap-3.5 rounded-full border border-amber/35 bg-[rgba(24,8,10,.96)] py-0 pl-[18px] pr-2 text-[13.5px] font-semibold text-cream-l shadow-[0_14px_40px_rgba(0,0,0,.8)]"
        >
          <span>{toast.msg}</span>
          {toast.action === "cart" && (
            <Link
              href="/profile"
              onClick={() => dispatch({ type: "clearToast" })}
              className="flex min-h-12 items-center px-3.5 text-xs font-extrabold uppercase tracking-[.06em] text-amber"
            >
              View basket
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
