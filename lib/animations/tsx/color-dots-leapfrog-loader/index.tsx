"use client";

// Color Dots Leapfrog: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a96820 .a96820-d{position:absolute;border-radius:50%}.a96820 .a96820-d{animation:a96820-h 1.6s ease-in-out infinite}.a96820 .a96820-d1{animation-delay:.1s}.a96820 .a96820-d2{animation-delay:.2s}.a96820 .a96820-d3{animation-delay:.3s}@keyframes a96820-h{0%,100%{transform:translate(0,0)}25%{transform:translate(8px,-14px)}50%{transform:translate(0,0)}}@media (prefers-reduced-motion:reduce){.a96820 *{animation:none !important}}`;

export default function ColorDotsLeapfrog() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a96820" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a96820-d a96820-d0" style={{left:8,top:26,width:8,height:8,background:"#17c9b2"}} /><i className="a96820-d a96820-d1" style={{left:20,top:26,width:8,height:8,background:"#1c1ce0"}} /><i className="a96820-d a96820-d2" style={{left:32,top:26,width:8,height:8,background:"#f2bf12"}} /><i className="a96820-d a96820-d3" style={{left:44,top:26,width:8,height:8,background:"#e5261b"}} />
      </div>
    </div>
  );
}
