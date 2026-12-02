"use client";

// Color Ball Drop: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a30387 .a30387-r{position:absolute;left:50%;top:40px;width:20px;height:9px;border:2.5px solid #f2bf12;border-radius:50%;translate:-50% 0}.a30387 .a30387-b{position:absolute;left:50%;top:6px;width:14px;height:14px;border-radius:50%;background:#1c1ce0;translate:-50% 0;animation:a30387-d 1.6s cubic-bezier(.5,0,.8,.6) infinite}@keyframes a30387-d{0%{transform:translateY(0)}45%{transform:translateY(30px)}55%{transform:translateY(30px) scale(1.3,.6);background:#1c1ce0}100%{transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.a30387 *{animation:none !important}}`;

export default function ColorBallDrop() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a30387" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a30387-r" /><i className="a30387-b" />
      </div>
    </div>
  );
}
