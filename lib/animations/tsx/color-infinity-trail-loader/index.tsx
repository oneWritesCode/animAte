"use client";

// Color Infinity Trail: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a80838 .a80838-p{stroke-dasharray:30 70;animation:a80838-o 2.4s linear infinite}.a80838 .a80838-p1{animation-delay:-.8s}.a80838 .a80838-p2{animation-delay:-1.6s}@keyframes a80838-o{to{stroke-dashoffset:-100}}@media (prefers-reduced-motion:reduce){.a80838 *{animation:none !important}}`;

export default function ColorInfinityTrail() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a80838" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><path className="a80838-p a80838-p0" d="M30 30 C38 16 54 16 54 30 C54 44 38 44 30 30 C22 16 6 16 6 30 C6 44 22 44 30 30 Z" stroke="#1c1ce0" strokeWidth="4.5" strokeLinecap="round" pathLength="100" /><path className="a80838-p a80838-p1" d="M30 30 C38 16 54 16 54 30 C54 44 38 44 30 30 C22 16 6 16 6 30 C6 44 22 44 30 30 Z" stroke="#f2bf12" strokeWidth="4.5" strokeLinecap="round" pathLength="100" /><path className="a80838-p a80838-p2" d="M30 30 C38 16 54 16 54 30 C54 44 38 44 30 30 C22 16 6 16 6 30 C6 44 22 44 30 30 Z" stroke="#e5261b" strokeWidth="4.5" strokeLinecap="round" pathLength="100" /></svg>
      </div>
    </div>
  );
}
