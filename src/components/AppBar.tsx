"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { BagIcon, SearchIcon } from "./Icons";

export default function AppBar() {
  const { cartCount, dispatch } = useStore();

  return (
    <header
      className="sticky top-0 z-40 flex items-center justify-between px-4 backdrop-blur-xl"
      style={{
        height: "calc(68px + var(--safe-t))",
        paddingTop: "var(--safe-t)",
        background: "linear-gradient(to bottom, rgba(5,1,2,.94), rgba(5,1,2,.7))",
        borderBottom: "1px solid rgba(245,166,35,.08)",
      }}
    >
      <div>
        <b className="block font-disp text-[15px] leading-[1.1] tracking-[.3em] text-cream-l">KEYMODE</b>
        <small className="block font-fa text-xs text-cream-m">فروشگاه کتاب کیمود</small>
      </div>

      <div className="flex gap-2">
        <Link
          href="/explore?focus=1"
          onClick={() => dispatch({ type: "setListFilter", id: null })}
          className="icon-btn"
          aria-label="Search books"
        >
          <SearchIcon />
        </Link>
        <Link href="/profile" className="icon-btn relative" aria-label="Open cart">
          <BagIcon />
          {cartCount > 0 && (
            <span className="absolute -right-0 top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber px-1.5 font-mono text-[11px] font-bold text-[#1a0904]">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
