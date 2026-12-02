"use client";

// Color Orbit Pair: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a17155 .a17155-o{position:absolute;inset:0;animation:a17155-r linear infinite}.a17155 .a17155-o i{position:absolute;border-radius:50%}@keyframes a17155-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a17155 *{animation:none !important}}`;

export default function ColorOrbitPair() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a17155" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <div className="a17155-o" style={{animationDuration:"1.8s"}}><i style={{left:14,top:23,width:14,height:14,background:"#17c9b2"}} /></div><div className="a17155-o" style={{animationDuration:"1.8s"}}><i style={{left:17,top:26,width:8,height:8,background:"#e5261b"}} /></div>
      </div>
    </div>
  );
}
