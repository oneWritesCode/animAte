"use client";

// Mono Ring Orbit: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a55875 .a55875-a{transform-origin:30px 30px;stroke-dasharray:30 70;animation:a55875-spin 1.3s cubic-bezier(.55,0,.35,1) infinite,a55875-len 1.3s ease-in-out infinite}@keyframes a55875-spin{to{transform:rotate(360deg)}}@keyframes a55875-len{0%,100%{stroke-dasharray:22 78}50%{stroke-dasharray:62 38}}@media (prefers-reduced-motion:reduce){.a55875 *{animation:none !important}}`;

export default function MonoRingOrbit() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a55875" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" className="a55875-svg" aria-hidden="true"><circle cx="30" cy="30" r="22" stroke="#bdbdbd" strokeWidth="5" /><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" strokeWidth="5" strokeLinecap="butt" pathLength="100" stroke="#111" className="a55875-a" /></g></svg>
      </div>
    </div>
  );
}
