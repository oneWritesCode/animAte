"use client";

// Color Line Square: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a48368 .a48368-m{position:absolute;left:50%;top:50%;background:#e5261b;translate:-50% -50%;animation:a48368-m 1.8s ease-in-out infinite}@keyframes a48368-m{0%,100%{width:30px;height:3px;border-radius:1px}50%{width:12px;height:12px;border-radius:2px;transform:rotate(90deg)}}@media (prefers-reduced-motion:reduce){.a48368 *{animation:none !important}}`;

export default function ColorLineSquare() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a48368" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a48368-m" />
      </div>
    </div>
  );
}
