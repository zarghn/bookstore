import type { Book } from "@/data/books";

export const money = (n: number) => "$" + n.toFixed(2);

/** Author name for display on covers and cards (drops credentials, keeps first author). */
export const coverAuthor = (b: Book) =>
  b.author.replace(/, Ph\.D\./, "").split(" & ")[0];
