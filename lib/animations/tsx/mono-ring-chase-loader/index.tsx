"use client";

// Mono Ring Chase: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a59498 .a59498-a{transform-origin:30px 30px;stroke-dasharray:4 96;animation:a59498-spin 1.6s linear infinite,a59498-len 1.6s ease-in-out infinite}@keyframes a59498-spin{to{transform:rotate(360deg)}}@keyframes a59498-len{0%{stroke-dasharray:4 96}50%{stroke-dasharray:75 25}100%{stroke-dasharray:4 96}}@media (prefers-reduced-motion:reduce){.a59498 *{animation:none !important}}`;

export default function MonoRingChase() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a59498" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" className="a59498-svg" aria-hidden="true"><circle cx="30" cy="30" r="22" stroke="#bdbdbd" strokeWidth="5" /><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" strokeWidth="5" strokeLinecap="butt" pathLength="100" stroke="#111" className="a59498-a" /></g></svg>
      </div>
    </div>
  );
}
