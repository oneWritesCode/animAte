"use client";

// Mono Pulse Fade: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a79419 i{position:absolute;left:50%;top:50%;width:50px;height:50px;border-radius:50%;background:#111;translate:-50% -50%;animation:a79419-p 2.2s ease-in-out infinite}@keyframes a79419-p{0%{transform:scale(.3);opacity:1}30%{transform:scale(1);opacity:1}70%{transform:scale(.85);opacity:.35}100%{transform:scale(.3);opacity:0}}@media (prefers-reduced-motion:reduce){.a79419 *{animation:none !important}}`;

export default function MonoPulseFade() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a79419" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a79419-o" />
      </div>
    </div>
  );
}
