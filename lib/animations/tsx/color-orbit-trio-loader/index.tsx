"use client";

// Color Orbit Trio: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a65845 .a65845-o{position:absolute;inset:0;animation:a65845-r linear infinite}.a65845 .a65845-o i{position:absolute;border-radius:50%}@keyframes a65845-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a65845 *{animation:none !important}}`;

export default function ColorOrbitTrio() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a65845" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <div className="a65845-o" style={{animationDuration:"2.2s"}}><i style={{left:14,top:24,width:12,height:12,background:"#f2bf12"}} /></div><div className="a65845-o" style={{animationDuration:"3.1s"}}><i style={{left:11,top:27,width:6,height:6,background:"#1c1ce0"}} /></div><div className="a65845-o" style={{animationDuration:"1.6s"}}><i style={{left:21,top:27,width:5,height:5,background:"#e5261b"}} /></div>
      </div>
    </div>
  );
}
