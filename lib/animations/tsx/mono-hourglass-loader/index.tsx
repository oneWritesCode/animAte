"use client";

// Mono Hourglass: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a58243 .a58243-flip{transform-origin:30px 30px;animation:a58243-f 3.6s cubic-bezier(.7,0,.3,1) infinite}.a58243 .a58243-top{transform-origin:30px 28px;animation:a58243-t 3.6s linear infinite}.a58243 .a58243-bot{transform-origin:30px 48px;animation:a58243-b 3.6s linear infinite}@keyframes a58243-f{0%,80%{transform:rotate(0)}100%{transform:rotate(180deg)}}@keyframes a58243-t{0%{transform:scaleY(1)}80%,100%{transform:scaleY(.05)}}@keyframes a58243-b{0%{transform:scaleY(.05)}80%,100%{transform:scaleY(1)}}@media (prefers-reduced-motion:reduce){.a58243 *{animation:none !important}}`;

export default function MonoHourglass() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a58243" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><g className="a58243-flip"><path d="M17 7 H43 L32 29 V31 L43 53 H17 L28 31 V29 Z" stroke="#111" strokeWidth="3.4" strokeLinejoin="round" /><path className="a58243-top" d="M21 12 H39 L30 28 Z" fill="#111" /><path className="a58243-bot" d="M21 48 H39 L30 33 Z" fill="#111" /></g></svg>
      </div>
    </div>
  );
}
