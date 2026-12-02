"use client";

// Mono Pulse Donut: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a1047 i{position:absolute;left:50%;top:50%;width:48px;height:48px;border-radius:50%;border:12px solid #111;box-sizing:border-box;translate:-50% -50%;animation:a1047-r 2s ease-in-out infinite}@keyframes a1047-r{0%,100%{transform:scale(.4);border-width:20px}50%{transform:scale(1);border-width:5px}}@media (prefers-reduced-motion:reduce){.a1047 *{animation:none !important}}`;

export default function MonoPulseDonut() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a1047" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a1047-r" />
      </div>
    </div>
  );
}
