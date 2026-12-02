"use client";

// Mono Ring Sweep: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a9503 .a9503-a{transform-origin:30px 30px;stroke-dasharray:6 94;animation:a9503-spin 1.2s linear infinite reverse,a9503-len 1.2s ease-in-out infinite}@keyframes a9503-spin{to{transform:rotate(360deg)}}@keyframes a9503-len{0%,100%{stroke-dasharray:6 94}50%{stroke-dasharray:55 45}}@media (prefers-reduced-motion:reduce){.a9503 *{animation:none !important}}`;

export default function MonoRingSweep() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a9503" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" className="a9503-svg" aria-hidden="true"><circle cx="30" cy="30" r="22" stroke="#bdbdbd" strokeWidth="5" /><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" strokeWidth="5" strokeLinecap="butt" pathLength="100" stroke="#111" className="a9503-a" /></g></svg>
      </div>
    </div>
  );
}
