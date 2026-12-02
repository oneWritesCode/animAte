"use client";

// Mono Pendulum: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a61156 .a61156-p{transform-origin:30px 4px;animation:a61156-s 1.8s ease-in-out infinite}@keyframes a61156-s{0%,100%{transform:rotate(32deg)}50%{transform:rotate(-32deg)}}@media (prefers-reduced-motion:reduce){.a61156 *{animation:none !important}}`;

export default function MonoPendulum() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a61156" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><g className="a61156-p"><line x1="30" y1="4" x2="30" y2="46" stroke="#111" strokeWidth="1.2" /><circle cx="30" cy="51" r="5" stroke="#111" strokeWidth="1.6" /><circle cx="30" cy="51" r="1" fill="#111" /></g><circle cx="30" cy="4" r="1.6" fill="#111" /></svg>
      </div>
    </div>
  );
}
