import type { Book } from "@/data/books";
import { coverAuthor } from "@/lib/format";

/** Split a title into lines of roughly `max` characters. */
function wrap(text: string, max: number): string[] {
  const words = text.toUpperCase().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > max && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Decorative motif, chosen by id so every cover is distinct. */
function Motif({ b }: { b: Book }) {
  const k = b.id % 4;
  const cx = 300, cy = 250;
  if (k === 0) {
    return (
      <g fill="none" stroke={b.acc} strokeWidth={4}>
        {[36, 60, 84, 108, 132].map((r) => (
          <circle key={r} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    );
  }
  if (k === 1) {
    return (
      <g fill={b.acc}>
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={cx - 124} y={cy - 88 + i * 29} width={248} height={i % 2 ? 8 : 18} />
        ))}
      </g>
    );
  }
  if (k === 2) {
    return (
      <g>
        <path d={`M${cx - 112} ${cy + 34} A112 112 0 0 1 ${cx + 112} ${cy + 34} Z`} fill={b.acc} />
        <rect x={cx - 150} y={cy + 34} width={300} height={5} fill={b.pri} opacity={0.7} />
      </g>
    );
  }
  return (
    <g stroke={b.acc} strokeWidth={4}>
      {Array.from({ length: 11 }).map((_, i) => {
        const x = cx + (i - 5) * 28;
        return <line key={i} x1={x - 64} y1={cy + 110} x2={x + 64} y2={cy - 110} />;
      })}
    </g>
  );
}

interface CoverProps {
  book: Book;
  className?: string;
  /** Use the decorative spine sheen. Default true. */
  sheen?: boolean;
}

/** Procedurally drawn book cover (SVG), so no image assets are needed. */
export default function Cover({ book: b, className = "", sheen = true }: CoverProps) {
  const lines = wrap(b.short, 13).slice(0, 4);
  const size = lines.length > 3 ? 56 : 68;
  const titleY = lines.map((l, i) => ({ l, y: 500 + i * size * 1.12 }));
  const endY = 500 + (lines.length - 1) * size * 1.12;

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-[3px_9px_9px_3px] bg-[#1a0708] shadow-cover ${className}`}
      role="img"
      aria-label={`Cover of ${b.title}`}
    >
      <svg viewBox="0 0 600 900" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`g${b.id}`} x1="0" y1="0" x2="600" y2="900" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity=".1" />
            <stop offset="1" stopColor="#000" stopOpacity=".25" />
          </linearGradient>
        </defs>
        <rect width="600" height="900" fill={b.bg} />
        <rect width="600" height="900" fill={`url(#g${b.id})`} />
        <rect x="34" y="34" width="532" height="832" fill="none" stroke={b.pri} strokeOpacity=".5" strokeWidth="3" />
        <text x="300" y="96" textAnchor="middle" fill={b.pri} style={{ font: "600 22px var(--font-mono), monospace" }}>
          VOL. {b.num}
        </text>
        <Motif b={b} />
        {titleY.map(({ l, y: ty }) => (
          <text key={ty} x="300" y={ty} textAnchor="middle" fill={b.pri}
            style={{ font: `700 ${size}px var(--font-disp), Georgia, serif` }}>
            {l}
          </text>
        ))}
        <rect x="250" y={endY + 20} width="100" height="4" fill={b.acc} />
        <text x="300" y={Math.min(endY + 70, 770)} textAnchor="middle" fill={b.pri} opacity=".9"
          style={{ font: "italic 500 28px var(--font-serif), Georgia, serif" }}>
          {b.pillar.toLowerCase()}
        </text>
        <text x="300" y="826" textAnchor="middle" fill={b.pri} letterSpacing="3"
          style={{ font: "700 26px var(--font-sans), sans-serif" }}>
          {coverAuthor(b).toUpperCase()}
        </text>
      </svg>
      {sheen && (
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.45)_0,rgba(255,255,255,.12)_3.5%,rgba(0,0,0,.28)_6%,transparent_14%)]" />
      )}
    </div>
  );
}
