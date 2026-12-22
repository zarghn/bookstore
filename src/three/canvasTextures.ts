import * as THREE from "three";
import type { Book } from "@/data/books";
import { coverAuthor } from "@/lib/format";

/** CSS font-family strings, read from the next/font CSS variables. */
export interface FontSet {
  disp: string;
  mono: string;
  serif: string;
  sans: string;
}

export function readFonts(): FontSet {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    disp: v("--font-disp", "Cinzel, Georgia, serif"),
    mono: v("--font-mono", "monospace"),
    serif: v("--font-serif", "Georgia, serif"),
    sans: v("--font-sans", "sans-serif"),
  };
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/** Word-wrap text to a pixel width using the context's current font. */
function wrapLines(x: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (x.measureText(next).width > max && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Decorative motif on the cover, chosen by book id. */
function motif(x: CanvasRenderingContext2D, b: Book, cx: number, cy: number) {
  x.strokeStyle = b.acc;
  x.fillStyle = b.acc;
  x.lineWidth = 4;
  const k = b.id % 4;
  if (k === 0) {
    for (let r = 36; r <= 132; r += 24) {
      x.beginPath();
      x.arc(cx, cy, r, 0, Math.PI * 2);
      x.stroke();
    }
  } else if (k === 1) {
    for (let i = 0; i < 7; i++) x.fillRect(cx - 124, cy - 88 + i * 29, 248, i % 2 ? 8 : 18);
  } else if (k === 2) {
    x.beginPath();
    x.arc(cx, cy + 34, 112, Math.PI, 0);
    x.fill();
    x.globalAlpha = 0.7;
    x.fillStyle = b.pri;
    x.fillRect(cx - 150, cy + 34, 300, 5);
    x.globalAlpha = 1;
  } else {
    x.save();
    x.beginPath();
    x.rect(cx - 132, cy - 104, 264, 208);
    x.clip();
    for (let i = -5; i <= 5; i++) {
      x.beginPath();
      x.moveTo(cx + i * 28 - 64, cy + 110);
      x.lineTo(cx + i * 28 + 64, cy - 110);
      x.stroke();
    }
    x.restore();
  }
}

/** Front cover, drawn at 600×900 units and scaled to width `w`. */
export function coverCanvas(b: Book, f: FontSet, w = 600): HTMLCanvasElement {
  const c = makeCanvas(w, Math.round(w * 1.5));
  const x = c.getContext("2d")!;
  x.scale(w / 600, w / 600);
  x.fillStyle = b.bg;
  x.fillRect(0, 0, 600, 900);
  const g = x.createLinearGradient(0, 0, 600, 900);
  g.addColorStop(0, "rgba(255,255,255,.1)");
  g.addColorStop(1, "rgba(0,0,0,.25)");
  x.fillStyle = g;
  x.fillRect(0, 0, 600, 900);

  x.strokeStyle = b.pri;
  x.globalAlpha = 0.5;
  x.lineWidth = 3;
  x.strokeRect(34, 34, 532, 832);
  x.globalAlpha = 1;

  x.textAlign = "center";
  x.fillStyle = b.pri;
  x.font = `600 22px ${f.mono}`;
  x.fillText(`VOL. ${b.num}`, 300, 96);
  motif(x, b, 300, 250);

  const t = b.short.toUpperCase();
  let size = 86;
  let lines: string[] = [];
  for (; size > 32; size -= 4) {
    x.font = `700 ${size}px ${f.disp}`;
    lines = wrapLines(x, t, 470);
    if (lines.length <= 4 && Math.max(...lines.map((l) => x.measureText(l).width)) <= 470) break;
  }
  x.fillStyle = b.pri;
  let y = 500;
  for (const l of lines) {
    x.fillText(l, 300, y);
    y += size * 1.12;
  }
  x.fillStyle = b.acc;
  x.fillRect(250, y + 2, 100, 4);
  x.fillStyle = b.pri;
  x.globalAlpha = 0.9;
  x.font = `italic 500 28px ${f.serif}`;
  x.fillText(b.pillar.toLowerCase(), 300, Math.min(y + 50, 770));
  x.globalAlpha = 1;
  x.font = `700 26px ${f.sans}`;
  x.fillText(coverAuthor(b).toUpperCase(), 300, 826);

  // Hinge shading along the left edge
  const h = x.createLinearGradient(0, 0, 600, 0);
  h.addColorStop(0, "rgba(0,0,0,.5)");
  h.addColorStop(0.03, "rgba(255,255,255,.12)");
  h.addColorStop(0.055, "rgba(0,0,0,.3)");
  h.addColorStop(0.1, "rgba(0,0,0,0)");
  h.addColorStop(0.94, "rgba(0,0,0,0)");
  h.addColorStop(1, "rgba(0,0,0,.3)");
  x.fillStyle = h;
  x.fillRect(0, 0, 600, 900);
  return c;
}

/** Spine: number, rules, vertical title, and cylindrical shading. */
export function spineCanvas(b: Book, f: FontSet): HTMLCanvasElement {
  const c = makeCanvas(176, 900);
  const x = c.getContext("2d")!;
  x.fillStyle = b.bg;
  x.fillRect(0, 0, 176, 900);
  x.strokeStyle = b.pri;
  x.globalAlpha = 0.5;
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(30, 120);
  x.lineTo(146, 120);
  x.moveTo(30, 780);
  x.lineTo(146, 780);
  x.stroke();
  x.globalAlpha = 1;
  x.fillStyle = b.pri;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.font = `600 26px ${f.mono}`;
  x.fillText(b.num, 88, 76);

  x.save();
  x.translate(88, 450);
  x.rotate(Math.PI / 2);
  let sz = 40;
  x.font = `700 ${sz}px ${f.disp}`;
  const s = b.short.toUpperCase();
  while (x.measureText(s).width > 560 && sz > 20) {
    sz -= 2;
    x.font = `700 ${sz}px ${f.disp}`;
  }
  x.fillText(s, 0, 0);
  x.restore();

  const g = x.createLinearGradient(0, 0, 176, 0);
  g.addColorStop(0, "rgba(0,0,0,.5)");
  g.addColorStop(0.2, "rgba(255,255,255,.07)");
  g.addColorStop(0.8, "rgba(0,0,0,.06)");
  g.addColorStop(1, "rgba(0,0,0,.5)");
  x.fillStyle = g;
  x.fillRect(0, 0, 176, 900);
  return c;
}

/** Back cover: the quote, in italic. */
export function backCanvas(b: Book, f: FontSet): HTMLCanvasElement {
  const c = makeCanvas(300, 450);
  const x = c.getContext("2d")!;
  x.fillStyle = b.bg;
  x.fillRect(0, 0, 300, 450);
  x.fillStyle = "rgba(0,0,0,.2)";
  x.fillRect(0, 0, 300, 450);
  x.fillStyle = b.pri;
  x.globalAlpha = 0.8;
  x.textAlign = "center";
  x.font = `italic 500 20px ${f.serif}`;
  const lines = wrapLines(x, `“${b.quote}”`, 230);
  lines.slice(0, 6).forEach((l, i) => x.fillText(l, 150, 150 + i * 28));
  return c;
}

/** Page block: fine horizontal lines. */
export function pagesCanvas(): HTMLCanvasElement {
  const c = makeCanvas(256, 256);
  const x = c.getContext("2d")!;
  x.fillStyle = "#d6c4a6";
  x.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    x.fillStyle = y % 6 ? "rgba(92,70,44,.28)" : "rgba(255,244,224,.35)";
    x.fillRect(0, y, 256, 1);
  }
  return c;
}

/** Wrap a canvas in a colour-managed texture. */
export function toTexture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
