"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { CompassIcon, HomeIcon, ShelfIcon, UserIcon } from "./Icons";

const ITEMS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/explore", label: "Explore", Icon: CompassIcon },
  { href: "/shelf", label: "My Shelf", Icon: ShelfIcon },
  { href: "/profile", label: "Profile", Icon: UserIcon },
] as const;

export default function BottomNav() {
  const pathname = usePathname();
  const { cartCount, dispatch } = useStore();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-3 z-50 mx-auto grid h-[68px] max-w-[560px] grid-cols-4 rounded-[28px] border border-amber/25 shadow-glass backdrop-blur-[26px]"
      style={{
        bottom: "calc(var(--safe-b) + 10px)",
        background: "rgba(10,3,4,.72)",
      }}
    >
      {ITEMS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => dispatch({ type: "setListFilter", id: null })}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-h-14 flex-col items-center justify-center gap-[3px] font-sans text-[10px] font-bold uppercase tracking-[.08em] transition-colors ${
              active ? "text-amber" : "text-cream/55"
            }`}
          >
            <span
              aria-hidden
              className={`absolute top-[7px] h-[30px] w-[46px] rounded-2xl bg-amber/15 shadow-[0_0_20px_rgba(255,174,43,.28)] transition-all duration-300 ${
                active ? "scale-100 opacity-100" : "scale-[.6] opacity-0"
              }`}
            />
            <Icon size={24} className="relative" />
            <span className="relative">{label}</span>
            {href === "/profile" && cartCount > 0 && (
              <span className="absolute right-[calc(50%-26px)] top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber px-1.5 font-mono text-[11px] font-bold text-[#1a0904]">
                {cartCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
