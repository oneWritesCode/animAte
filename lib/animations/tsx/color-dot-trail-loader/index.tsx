"use client";

// Color Dot Trail: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a47290 .a47290-d{position:absolute;left:8px;top:28px;width:6px;height:6px;border-radius:50%;background:#17c9b2;animation:a47290-t 1.8s cubic-bezier(.5,0,.5,1) infinite}@keyframes a47290-t{0%{transform:translateX(0) scale(.5);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translateX(44px) scale(1);opacity:0}}@media (prefers-reduced-motion:reduce){.a47290 *{animation:none !important}}`;

export default function ColorDotTrail() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a47290" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a47290-d" style={{animationDelay:"0.00s"}} /><i className="a47290-d" style={{animationDelay:"0.12s"}} /><i className="a47290-d" style={{animationDelay:"0.24s"}} /><i className="a47290-d" style={{animationDelay:"0.36s"}} /><i className="a47290-d" style={{animationDelay:"0.48s"}} />
      </div>
    </div>
  );
}
