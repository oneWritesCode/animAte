import { useId } from "react";

/** Gradient pairs for the faces. A person always gets the same one (picked from their id). */
const GRADIENTS: [string, string][] = [
  ["#f97316", "#facc15"],
  ["#8b5cf6", "#ec4899"],
  ["#0ea5e9", "#22d3ee"],
  ["#ec4899", "#f97316"],
  ["#10b981", "#a3e635"],
  ["#ef4444", "#8b5cf6"],
  ["#eab308", "#f97316"],
];

export function hashOf(seed: string) {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

const ring = (count: number, radius: number) =>
  Array.from({ length: count }, (_, index) => (index / count) * Math.PI * 2).map((angle) => [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)]);

// The pattern behind a stack face turns slowly; footer faces blink while their card is hovered.
const DECO = "origin-center transform-view animate-[spin_14s_linear_infinite]";
const BLINK = "origin-center transform-fill group-hover/card:animate-blink-eyes";

function Deco({ kind }: { kind: number }) {
  if (kind === 0)
    return <g className={DECO} fill="#fff" opacity=".35">{ring(6, 38).map(([cx, cy], index) => <circle key={index} cx={cx} cy={cy} r="4" />)}</g>;
  if (kind === 1)
    return <g className={DECO} fill="none" stroke="#fff" strokeWidth="3" opacity=".3"><path d="M50 6 L58 42 L94 50 L58 58 L50 94 L42 58 L6 50 L42 42Z" /></g>;
  if (kind === 2)
    return (
      <g className={DECO} fill="none" stroke="#fff" strokeWidth="2.5" opacity=".35" strokeDasharray="6 8">
        <circle cx="50" cy="50" r="40" />
        <circle cx="50" cy="50" r="30" strokeDasharray="2 6" />
      </g>
    );
  return <g className={DECO} fill="#fff" opacity=".3">{[0, 90, 180, 270].map((angle) => <rect key={angle} x="46" y="4" width="8" height="18" rx="4" transform={`rotate(${angle} 50 50)`} />)}</g>;
}

/**
 * The cartoon face on a gradient, as in the design.
 * "stack": pattern behind, eyes that blink and pupils that follow the cursor (contributor stack).
 * "small": the simple face on card footers.
 * Stack faces react to their button (group/sa: data-hot, data-blink); small faces to their card (group/card).
 */
export function Face({ seed, variant }: { seed: string; variant: "stack" | "small" }) {
  const id = useId();
  const hash = hashOf(seed);
  const [from, to] = GRADIENTS[hash % GRADIENTS.length];
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="block size-full rounded-full">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${id})`} />
      {variant === "stack" ? (
        <>
          <Deco kind={hash % 4} />
          <g className="origin-[50%_60%] transform-view group-data-hot/sa:animate-bop">
            <ellipse className="origin-center transform-fill transition-transform duration-75 group-data-blink/sa:scale-y-10" cx="35" cy="50" rx="12.5" ry="14.5" fill="#fff" />
            <ellipse className="origin-center transform-fill transition-transform duration-75 group-data-blink/sa:scale-y-10" cx="65" cy="50" rx="12.5" ry="14.5" fill="#fff" />
            <g data-pupils className="transition-transform duration-[120ms] ease-out">
              <circle cx="35" cy="52" r="7.5" fill="#0c0c0c" />
              <circle cx="65" cy="52" r="7.5" fill="#0c0c0c" />
              <circle cx="38" cy="48.5" r="2.6" fill="#fff" />
              <circle cx="68" cy="48.5" r="2.6" fill="#fff" />
              <circle cx="32.5" cy="55" r="1.1" fill="#fff" />
              <circle cx="62.5" cy="55" r="1.1" fill="#fff" />
            </g>
          </g>
        </>
      ) : (
        <g className="origin-center transform-view transition-transform duration-[350ms] ease-[cubic-bezier(.2,.9,.25,1.4)] group-hover/card:-translate-y-1 group-hover/card:scale-[1.06]">
          <ellipse cx="35" cy="50" rx="13" ry="15" fill="#fff" className={BLINK} />
          <ellipse cx="65" cy="50" rx="13" ry="15" fill="#fff" className={BLINK} />
          <circle cx="37" cy="53" r="8" fill="#0c0c0c" />
          <circle cx="67" cy="53" r="8" fill="#0c0c0c" />
          <circle cx="40" cy="49" r="2.8" fill="#fff" />
          <circle cx="70" cy="49" r="2.8" fill="#fff" />
        </g>
      )}
    </svg>
  );
}
