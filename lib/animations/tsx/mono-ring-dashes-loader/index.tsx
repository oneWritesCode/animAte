"use client";

// Mono Ring Dashes: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a73138 circle[class]{transform-origin:30px 30px;stroke-dasharray:3 97}.a73138 .a73138-a{animation:a73138-spin 1.2s linear infinite}.a73138 .a73138-b{animation:a73138-spin 1.8s linear infinite;animation-delay:-.4s}.a73138 .a73138-c{animation:a73138-spin 2.6s linear infinite reverse}@keyframes a73138-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a73138 *{animation:none !important}}`;

export default function MonoRingDashes() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a73138" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" className="a73138-svg" aria-hidden="true"><circle cx="30" cy="30" r="22" stroke="#bdbdbd" strokeWidth="5" /><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" stroke="#111" strokeWidth="5" pathLength="100" className="a73138-a" /></g><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" stroke="#111" strokeWidth="5" pathLength="100" className="a73138-b" /></g><g transform="rotate(-90 30 30)"><circle cx="30" cy="30" r="22" stroke="#111" strokeWidth="5" pathLength="100" className="a73138-c" /></g></svg>
      </div>
    </div>
  );
}
