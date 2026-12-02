"use client";

// Color Ellipse Bounce: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a32046 .a32046-d{position:absolute;width:9px;height:12px;border-radius:50%;background:#1c1ce0;transform-origin:50% 100%;animation:a32046-b 1.2s ease-in-out infinite}.a32046 .a32046-f{position:absolute;left:8px;right:8px;top:44px;height:1px;background:#e5e5e5}@keyframes a32046-b{0%,100%{transform:translateY(16px) scale(1.25,.7)}45%{transform:translateY(-4px) scale(.85,1.2)}}@media (prefers-reduced-motion:reduce){.a32046 *{animation:none !important}}`;

export default function ColorEllipseBounce() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a32046" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a32046-d" style={{left:11,top:20,animationDelay:"0.00s"}} /><i className="a32046-d" style={{left:27,top:20,animationDelay:"0.14s"}} /><i className="a32046-d" style={{left:43,top:20,animationDelay:"0.28s"}} /><i className="a32046-f" />
      </div>
    </div>
  );
}
