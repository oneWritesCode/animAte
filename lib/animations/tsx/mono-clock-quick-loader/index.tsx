"use client";

// Mono Clock Quick: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a66061 .a66061-h,.a66061 .a66061-m{transform-origin:30px 30px}.a66061 .a66061-m{animation:a66061-r 1.6s linear infinite}.a66061 .a66061-h{animation:a66061-r 6.4s linear infinite}@keyframes a66061-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a66061 *{animation:none !important}}`;

export default function MonoClockQuick() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a66061" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><circle cx="30" cy="30" r="24" stroke="#111" strokeWidth="3" /><line className="a66061-h" x1="30" y1="30" x2="30" y2="19" stroke="#111" strokeWidth="4" strokeLinecap="round" /><line className="a66061-m" x1="30" y1="30" x2="30" y2="14" stroke="#111" strokeWidth="3.5" strokeLinecap="round" /></svg>
      </div>
    </div>
  );
}
