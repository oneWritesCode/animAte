"use client";

// Color Square L Turn: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a41765 .a41765-g{position:absolute;inset:0;animation:a41765-r 1.6s cubic-bezier(.65,0,.35,1) infinite}.a41765 .a41765-g i{position:absolute;width:9px;height:9px}@keyframes a41765-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a41765 *{animation:none !important}}`;

export default function ColorSquareLTurn() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a41765" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <div className="a41765-g"><i style={{left:21,top:21,background:"#1c1ce0"}} /><i style={{left:30,top:21,background:"#1c1ce0"}} /><i style={{left:21,top:30,background:"#1c1ce0"}} /></div>
      </div>
    </div>
  );
}
