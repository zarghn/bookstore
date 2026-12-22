"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { BY_ID, type Book } from "@/data/books";

/* ------------------------------------------------------------------ types */

export type ShelfStatus = "want" | "reading" | "done";
export type RTheme = "night" | "amber" | "sepia";
export type Face = "serif" | "sans";
export type ShipKey = "std" | "exp";
export type PayKey = "wallet" | "card";

export interface ShelfEntry {
  st: ShelfStatus;
  pr: number;
}

export interface Prefs {
  sound: boolean;
  grain: boolean;
  lamp: boolean;
  motion: boolean;
  font: number;
  face: Face;
  rtheme: RTheme;
}

/** Persisted part of the app state (saved to localStorage). */
export interface Persisted {
  shelf: Record<number, ShelfEntry>;
  saved: number[];
  cart: Record<number, number>;
  gift: boolean;
  prefs: Prefs;
}

export interface Toast {
  key: number;
  msg: string;
  action?: "cart";
}

/** Full state = persisted + transient UI state. */
export interface State extends Persisted {
  bookId: number | null;
  readerId: number | null;
  checkoutOpen: boolean;
  listFilter: string | null;
  toast: Toast | null;
  hydrated: boolean;
}

const STORAGE_KEY = "keymode-mobile-v1";

const defaultPrefs = (): Prefs => ({
  sound: true,
  grain: true,
  lamp: true,
  motion: false,
  font: 19,
  face: "serif",
  rtheme: "night",
});

const defaultPersisted = (): Persisted => ({
  shelf: {},
  saved: [],
  cart: {},
  gift: false,
  prefs: defaultPrefs(),
});

/* -------------------------------------------------------------- reducer */

export type Action =
  | { type: "hydrate"; payload: Partial<Persisted> }
  | { type: "toggleSave"; id: number }
  | { type: "cycleShelf"; id: number }
  | { type: "setStatus"; id: number; st: ShelfStatus }
  | { type: "setProgress"; id: number; pr: number }
  | { type: "unshelf"; id: number }
  | { type: "addCart"; id: number }
  | { type: "qty"; id: number; d: number }
  | { type: "toggleGift" }
  | { type: "setPref"; key: keyof Prefs; value: Prefs[keyof Prefs] }
  | { type: "placeOrder" }
  | { type: "openBook"; id: number }
  | { type: "closeBook" }
  | { type: "openReader"; id: number }
  | { type: "closeReader" }
  | { type: "openCheckout" }
  | { type: "closeCheckout" }
  | { type: "setListFilter"; id: string | null }
  | { type: "toast"; msg: string; action?: "cart" }
  | { type: "clearToast" };

let toastSeq = 0;

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return {
        ...state,
        ...action.payload,
        prefs: { ...defaultPrefs(), ...(action.payload.prefs ?? {}) },
        hydrated: true,
      };

    case "toggleSave": {
      const saved = state.saved.includes(action.id)
        ? state.saved.filter((x) => x !== action.id)
        : [...state.saved, action.id];
      return {
        ...state,
        saved,
        toast: {
          key: ++toastSeq,
          msg: saved.includes(action.id) ? "Dossier saved" : "Removed from saved",
        },
      };
    }

    case "cycleShelf": {
      const cur = state.shelf[action.id];
      const title = BY_ID[action.id].short;
      let shelf = { ...state.shelf };
      let msg: string;
      if (!cur) {
        shelf[action.id] = { st: "want", pr: 0 };
        msg = `“${title}” added · Want to read`;
      } else if (cur.st === "want") {
        shelf[action.id] = { st: "reading", pr: cur.pr };
        msg = `Now reading “${title}”`;
      } else if (cur.st === "reading") {
        shelf[action.id] = { st: "done", pr: 100 };
        msg = `Finished “${title}” 🎉`;
      } else {
        delete shelf[action.id];
        msg = "Removed from your shelf";
      }
      return { ...state, shelf, toast: { key: ++toastSeq, msg } };
    }

    case "setStatus": {
      const entry = state.shelf[action.id];
      if (!entry) return state;
      const pr = action.st === "done" ? 100 : action.st === "want" ? 0 : entry.pr;
      return {
        ...state,
        shelf: { ...state.shelf, [action.id]: { st: action.st, pr } },
      };
    }

    case "setProgress": {
      const entry = state.shelf[action.id];
      if (!entry) return state;
      return {
        ...state,
        shelf: { ...state.shelf, [action.id]: { st: entry.st, pr: action.pr } },
      };
    }

    case "unshelf": {
      const shelf = { ...state.shelf };
      delete shelf[action.id];
      return { ...state, shelf, toast: { key: ++toastSeq, msg: "Removed from your shelf" } };
    }

    case "addCart": {
      return {
        ...state,
        cart: { ...state.cart, [action.id]: (state.cart[action.id] ?? 0) + 1 },
        toast: {
          key: ++toastSeq,
          msg: `Added “${BY_ID[action.id].short}” to basket`,
          action: "cart",
        },
      };
    }

    case "qty": {
      const next = (state.cart[action.id] ?? 0) + action.d;
      const cart = { ...state.cart };
      if (next <= 0) delete cart[action.id];
      else cart[action.id] = next;
      return { ...state, cart };
    }

    case "toggleGift":
      return { ...state, gift: !state.gift };

    case "setPref":
      return {
        ...state,
        prefs: { ...state.prefs, [action.key]: action.value } as Prefs,
      };

    case "placeOrder": {
      const shelf = { ...state.shelf };
      Object.keys(state.cart).forEach((k) => {
        const id = Number(k);
        if (!shelf[id]) shelf[id] = { st: "want", pr: 0 };
      });
      return { ...state, shelf, cart: {}, gift: false };
    }

    case "openBook":
      return { ...state, bookId: action.id };
    case "closeBook":
      return { ...state, bookId: null };
    case "openReader":
      return { ...state, readerId: action.id };
    case "closeReader":
      return { ...state, readerId: null };
    case "openCheckout":
      return { ...state, checkoutOpen: true };
    case "closeCheckout":
      return { ...state, checkoutOpen: false };
    case "setListFilter":
      return { ...state, listFilter: action.id };
    case "toast":
      return { ...state, toast: { key: ++toastSeq, msg: action.msg, action: action.action } };
    case "clearToast":
      return { ...state, toast: null };
    default:
      return state;
  }
}

/* ------------------------------------------------------------- provider */

const initialState: State = {
  ...defaultPersisted(),
  bookId: null,
  readerId: null,
  checkoutOpen: false,
  listFilter: null,
  toast: null,
  hydrated: false,
};

interface StoreValue {
  state: State;
  dispatch: (a: Action) => void;
  cartCount: number;
  totals: (ship: ShipKey) => { sub: number; gift: number; sh: number; total: number };
  book: Book | null;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Hydrate from localStorage after mount (avoids SSR mismatch).
  useEffect(() => {
    let payload: Partial<Persisted> = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) payload = JSON.parse(raw) as Partial<Persisted>;
    } catch {
      payload = {};
    }
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    dispatch({
      type: "hydrate",
      payload: {
        ...payload,
        prefs: { ...defaultPrefs(), motion: !!reduce, ...(payload.prefs ?? {}) },
      },
    });
  }, []);

  // Persist only the durable part of the state.
  useEffect(() => {
    if (!state.hydrated) return;
    const { shelf, saved, cart, gift, prefs } = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ shelf, saved, cart, gift, prefs }));
    } catch {
      /* storage may be unavailable (private mode) */
    }
  }, [state]);

  const cartCount = useMemo(
    () => Object.values(state.cart).reduce((a, b) => a + b, 0),
    [state.cart]
  );

  const totals = useCallback(
    (ship: ShipKey) => {
      const ids = Object.keys(state.cart).map(Number);
      const sub = ids.reduce((a, id) => a + BY_ID[id].price * state.cart[id], 0);
      const gift = state.gift && sub > 0 ? 4 : 0;
      const sh = sub === 0 ? 0 : ship === "exp" ? 9 : sub >= 60 ? 0 : 6;
      return { sub, gift, sh, total: sub + gift + sh };
    },
    [state.cart, state.gift]
  );

  const value = useMemo<StoreValue>(
    () => ({
      state,
      dispatch,
      cartCount,
      totals,
      book: state.bookId ? BY_ID[state.bookId] : null,
    }),
    [state, cartCount, totals]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
