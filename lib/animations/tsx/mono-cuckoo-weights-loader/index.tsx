"use client";

// Mono Cuckoo Weights: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a98472 .a98472-p{animation:a98472-w 2.4s ease-in-out infinite}.a98472 .a98472-q{animation:a98472-w 2.4s ease-in-out infinite;animation-delay:-1.2s}.a98472 .a98472-f{transform-origin:30px 25px;animation:a98472-r 3.2s linear infinite}@keyframes a98472-w{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}@keyframes a98472-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a98472 *{animation:none !important}}`;

export default function MonoCuckooWeights() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a98472" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"><path d="M10 22 L30 7 L50 22 L45 43 H15 Z" /><circle cx="30" cy="25" r="8" strokeWidth="2" /><line className="a98472-f" x1="30" y1="25" x2="30" y2="20" strokeWidth="2" /><g className="a98472-p"><line x1="22" y1="43" x2="22" y2="52" strokeWidth="1.5" /><path d="M22 58 L19.5 52 H24.5 Z" fill="#111" /></g><g className="a98472-q"><line x1="38" y1="43" x2="38" y2="52" strokeWidth="1.5" /><path d="M38 58 L35.5 52 H40.5 Z" fill="#111" /></g></svg>
      </div>
    </div>
  );
}
