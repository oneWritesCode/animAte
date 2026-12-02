"use client";

// Mono Clock Mini: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a85105 .a85105-h,.a85105 .a85105-m{transform-origin:30px 30px}.a85105 .a85105-bob{animation:a85105-b 2.4s ease-in-out infinite}.a85105 .a85105-sh{transform-origin:30px 48px;animation:a85105-s 2.4s ease-in-out infinite}.a85105 .a85105-m{animation:a85105-r 2.4s linear infinite}.a85105 .a85105-h{animation:a85105-r 9.6s linear infinite}@keyframes a85105-r{to{transform:rotate(360deg)}}@keyframes a85105-b{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}@keyframes a85105-s{0%,100%{transform:scale(.8);opacity:.5}50%{transform:scale(1.15);opacity:.9}}@media (prefers-reduced-motion:reduce){.a85105 *{animation:none !important}}`;

export default function MonoClockMini() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a85105" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><ellipse className="a85105-sh" cx="30" cy="48" rx="12" ry="2.5" fill="#bbb" stroke="none" /><g className="a85105-bob"><circle cx="30" cy="30" r="15" stroke="#111" strokeWidth="3" /><line className="a85105-h" x1="30" y1="30" x2="30" y2="24" stroke="#111" strokeWidth="3" strokeLinecap="round" /><line className="a85105-m" x1="30" y1="30" x2="30" y2="21" stroke="#111" strokeWidth="2.5" strokeLinecap="round" /></g></svg>
      </div>
    </div>
  );
}
