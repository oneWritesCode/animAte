"use client";

// Color Dots Wave: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a53392 .a53392-d{position:absolute;border-radius:50%}.a53392 .a53392-d{animation:a53392-w 1.4s ease-in-out infinite}.a53392 .a53392-d1{animation-delay:.12s}.a53392 .a53392-d2{animation-delay:.24s}.a53392 .a53392-d3{animation-delay:.36s}@keyframes a53392-w{0%,100%{transform:translateY(0)}35%{transform:translateY(-11px)}70%{transform:translateY(3px)}}@media (prefers-reduced-motion:reduce){.a53392 *{animation:none !important}}`;

export default function ColorDotsWave() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a53392" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a53392-d a53392-d0" style={{left:7,top:26,width:7,height:7,background:"#f2bf12"}} /><i className="a53392-d a53392-d1" style={{left:20,top:26,width:7,height:7,background:"#17c9b2"}} /><i className="a53392-d a53392-d2" style={{left:33,top:26,width:7,height:7,background:"#e5261b"}} /><i className="a53392-d a53392-d3" style={{left:46,top:26,width:7,height:7,background:"#1c1ce0"}} />
      </div>
    </div>
  );
}
