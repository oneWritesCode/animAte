"use client";

// Mono Pulse Grow: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a43494 i{position:absolute;left:50%;top:50%;width:46px;height:46px;border-radius:50%;background:#111;translate:-50% -50%;animation:a43494-r 2.4s ease-out infinite}@keyframes a43494-r{0%{transform:scale(0);opacity:1}45%{transform:scale(1);opacity:1;background:#111}100%{transform:scale(1);opacity:0;background:#aaa}}@media (prefers-reduced-motion:reduce){.a43494 *{animation:none !important}}`;

export default function MonoPulseGrow() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a43494" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a43494-r" />
      </div>
    </div>
  );
}
