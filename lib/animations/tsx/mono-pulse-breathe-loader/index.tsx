"use client";

// Mono Pulse Breathe: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a45207 i{position:absolute;left:50%;top:50%;width:50px;height:50px;border-radius:50%;border:2px solid #111;box-sizing:border-box;translate:-50% -50%;animation:a45207-r 2s ease-in-out infinite}@keyframes a45207-r{0%,100%{transform:scale(.6);border-width:7px}50%{transform:scale(1);border-width:3px}}@media (prefers-reduced-motion:reduce){.a45207 *{animation:none !important}}`;

export default function MonoPulseBreathe() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a45207" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a45207-r" />
      </div>
    </div>
  );
}
