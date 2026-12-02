"use client";

// Color Square Trio: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a26895 .a26895-s{position:absolute;width:9px;height:9px;background:#17c9b2;animation:a26895-s 1.8s ease-in-out infinite}@keyframes a26895-s{0%,100%{transform:translate(0,0)}35%{transform:translate(0,-10px) rotate(45deg)}70%{transform:translate(0,4px)}}@media (prefers-reduced-motion:reduce){.a26895 *{animation:none !important}}`;

export default function ColorSquareTrio() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a26895" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a26895-s" style={{left:14,top:26,animationDelay:"0.00s"}} /><i className="a26895-s" style={{left:27,top:26,animationDelay:"0.12s"}} /><i className="a26895-s" style={{left:40,top:26,animationDelay:"0.24s"}} />
      </div>
    </div>
  );
}
