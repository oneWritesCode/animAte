"use client";

// Mono Dots Swap: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a843 .a843-d{position:absolute;width:8px;height:8px;border-radius:50%;background:#111}.a843 .a843-d{animation:a843-a 1.8s ease-in-out infinite}.a843 .a843-g{animation-name:a843-b}.a843 .a843-h{animation-name:a843-c}@keyframes a843-a{0%,100%{transform:translate(-10px,-6px)}33%{transform:translate(8px,-2px)}66%{transform:translate(-2px,10px)}}@keyframes a843-b{0%,100%{transform:translate(8px,-2px)}33%{transform:translate(-2px,10px)}66%{transform:translate(-10px,-6px)}}@keyframes a843-c{0%,100%{transform:translate(-2px,10px)}33%{transform:translate(-10px,-6px)}66%{transform:translate(8px,-2px)}}@media (prefers-reduced-motion:reduce){.a843 *{animation:none !important}}`;

export default function MonoDotsSwap() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a843" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a843-d" style={{left:26,top:26,background:"#111"}} /><i className="a843-d a843-g" style={{left:26,top:26,background:"#9a9a9a"}} /><i className="a843-d a843-h" style={{left:26,top:26,background:"#c9c9c9"}} />
      </div>
    </div>
  );
}
