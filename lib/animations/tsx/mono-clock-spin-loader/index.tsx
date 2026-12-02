"use client";

// Mono Clock Spin: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a27158 .a27158-h,.a27158 .a27158-m{transform-origin:30px 30px}.a27158 .a27158-m{animation:a27158-r 3s cubic-bezier(.65,0,.35,1) infinite}.a27158 .a27158-h{animation:a27158-r 12s cubic-bezier(.65,0,.35,1) infinite}@keyframes a27158-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a27158 *{animation:none !important}}`;

export default function MonoClockSpin() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a27158" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><circle cx="30" cy="30" r="26" stroke="#111" strokeWidth="4" /><line className="a27158-h" x1="30" y1="30" x2="30" y2="19" stroke="#111" strokeWidth="4" strokeLinecap="round" /><line className="a27158-m" x1="30" y1="30" x2="30" y2="14" stroke="#111" strokeWidth="3.5" strokeLinecap="round" /></svg>
      </div>
    </div>
  );
}
