"use client";

// Mono Ring Stop Go: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a20841 .a20841-a{transform-origin:30px 30px;stroke-dasharray:34 66;animation:a20841-spin 1.6s cubic-bezier(.7,0,.3,1) infinite}@keyframes a20841-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a20841 *{animation:none !important}}`;

export default function MonoRingStopGo() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a20841" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" className="a20841-svg" aria-hidden="true"><circle cx="30" cy="30" r="22" stroke="#bdbdbd" strokeWidth="5" /><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" strokeWidth="5" strokeLinecap="butt" pathLength="100" stroke="#111" className="a20841-a" /></g></svg>
      </div>
    </div>
  );
}
