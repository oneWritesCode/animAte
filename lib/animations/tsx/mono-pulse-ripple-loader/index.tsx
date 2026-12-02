"use client";

// Mono Pulse Ripple: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a89833 i{position:absolute;left:50%;top:50%;border-radius:50%;translate:-50% -50%}.a89833 .a89833-c{width:14px;height:14px;background:#111}.a89833 .a89833-r{width:48px;height:48px;border:1.5px solid #111;animation:a89833-r 2s ease-out infinite}@keyframes a89833-r{0%{transform:scale(.25);opacity:1}100%{transform:scale(1);opacity:0}}@media (prefers-reduced-motion:reduce){.a89833 *{animation:none !important}}`;

export default function MonoPulseRipple() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a89833" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a89833-r" /><i className="a89833-c" />
      </div>
    </div>
  );
}
