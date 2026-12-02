"use client";

// Mono Cuckoo Swing: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a28029 .a28029-p{transform-origin:30px 43px;animation:a28029-s 1.6s ease-in-out infinite}.a28029 .a28029-f{transform-origin:30px 25px;animation:a28029-r 3.2s linear infinite}@keyframes a28029-s{0%,100%{transform:rotate(26deg)}50%{transform:rotate(-26deg)}}@keyframes a28029-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a28029 *{animation:none !important}}`;

export default function MonoCuckooSwing() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a28029" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"><path d="M10 22 L30 7 L50 22 L45 43 H15 Z" /><circle cx="30" cy="25" r="8" strokeWidth="2" /><line className="a28029-f" x1="30" y1="25" x2="30" y2="20" strokeWidth="2" /><g className="a28029-p"><line x1="30" y1="43" x2="30" y2="54" strokeWidth="1.5" /><circle cx="30" cy="55" r="2.5" fill="#111" /></g></svg>
      </div>
    </div>
  );
}
