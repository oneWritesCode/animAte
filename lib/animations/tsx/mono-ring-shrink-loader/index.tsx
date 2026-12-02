"use client";

// Mono Ring Shrink: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a17970 .a17970-a{transform-origin:30px 30px;stroke-dasharray:72 28;animation:a17970-len 2s ease-in-out infinite,a17970-spin 4s linear infinite}@keyframes a17970-spin{to{transform:rotate(360deg)}}@keyframes a17970-len{0%,100%{stroke-dasharray:72 28}50%{stroke-dasharray:1 99}}@media (prefers-reduced-motion:reduce){.a17970 *{animation:none !important}}`;

export default function MonoRingShrink() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a17970" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" className="a17970-svg" aria-hidden="true"><circle cx="30" cy="30" r="22" stroke="#bdbdbd" strokeWidth="5" /><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" strokeWidth="5" strokeLinecap="butt" pathLength="100" stroke="#111" className="a17970-a" /></g></svg>
      </div>
    </div>
  );
}
