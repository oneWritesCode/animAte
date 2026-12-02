"use client";

// Mono Timer Pie: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a84903 .a84903-a{stroke-dasharray:100 100;animation:a84903-p 3.2s ease-in-out infinite}@keyframes a84903-p{0%{stroke-dashoffset:100}50%{stroke-dashoffset:0}100%{stroke-dashoffset:-100}}@media (prefers-reduced-motion:reduce){.a84903 *{animation:none !important}}`;

export default function MonoTimerPie() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a84903" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><circle cx="30" cy="30" r="26" stroke="#111" strokeWidth="4" /><g transform="rotate(-90 30 30)"><circle className="a84903-a" cx="30" cy="30" r="11" stroke="#111" strokeWidth="22" pathLength="100" /></g></svg>
      </div>
    </div>
  );
}
