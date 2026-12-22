import catalog from "./catalog.json";

export type CatKey = "HAB" | "FOC" | "STO" | "DEC" | "WLT" | "LEAD" | "MIND";

export interface Book {
  id: number;
  title: string;
  short: string;
  author: string;
  cat: CatKey;
  pillar: string;
  year: string;
  bg: string;
  pri: string;
  acc: string;
  quote: string;
  syn: string;
  law: string;
  num: string;
  price: number;
}

export interface BookList {
  id: string;
  name: string;
  sub: string;
  ids: number[];
}

/** Category key -> [label, description] */
export const CATS = catalog.CATS as Record<CatKey, [string, string]>;

/** Practice exercise per category, used in the reader */
export const PRACTICE = catalog.PRACTICE as Record<CatKey, string>;

export const LISTS = catalog.LISTS as BookList[];

export const BOOKS: Book[] = (catalog.RAW as [
  number, string, string, string, string, string, string, string, string, string, string, string, string
][]).map((r) => ({
  id: r[0],
  title: r[1],
  short: r[2],
  author: r[3],
  cat: r[4] as CatKey,
  pillar: r[5],
  year: r[6],
  bg: r[7],
  pri: r[8],
  acc: r[9],
  quote: r[10],
  syn: r[11],
  law: r[12],
  num: String(r[0]).padStart(2, "0"),
  price: +(14 + ((r[0] * 5) % 17) + 0.99).toFixed(2),
}));

export const BY_ID: Record<number, Book> = Object.fromEntries(
  BOOKS.map((b) => [b.id, b])
);

export const FEATURED: number[] = catalog.FEATURED;

export const SORTS = ["Curated", "A–Z", "Newest", "Price ↑"] as const;
