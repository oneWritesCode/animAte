"use client";

// Mono Ring Inverse: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a26119 .a26119-a{transform-origin:30px 30px;stroke-dasharray:6 94;animation:a26119-spin 1.5s linear infinite,a26119-len 1.5s ease-in-out infinite}@keyframes a26119-spin{to{transform:rotate(360deg)}}@keyframes a26119-len{0%,100%{stroke-dasharray:6 94}50%{stroke-dasharray:45 55}}@media (prefers-reduced-motion:reduce){.a26119 *{animation:none !important}}`;

export default function MonoRingInverse() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a26119" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" className="a26119-svg" aria-hidden="true"><circle cx="30" cy="30" r="22" stroke="#111" strokeWidth="5" /><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" strokeWidth="5" strokeLinecap="butt" pathLength="100" stroke="#bdbdbd" className="a26119-a" /></g></svg>
      </div>
    </div>
  );
}
