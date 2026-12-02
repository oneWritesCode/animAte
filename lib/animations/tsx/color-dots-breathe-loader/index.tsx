"use client";

// Color Dots Breathe: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a81148 .a81148-d{position:absolute;border-radius:50%}.a81148 .a81148-d{animation:a81148-s 1.8s ease-in-out infinite}.a81148 .a81148-d1{animation-delay:.15s}.a81148 .a81148-d2{animation-delay:.3s}.a81148 .a81148-d3{animation-delay:.45s}@keyframes a81148-s{0%,100%{transform:scale(.6)}50%{transform:scale(1.9)}}@media (prefers-reduced-motion:reduce){.a81148 *{animation:none !important}}`;

export default function ColorDotsBreathe() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a81148" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a81148-d a81148-d0" style={{left:5,top:26,width:7,height:7,background:"#f2bf12"}} /><i className="a81148-d a81148-d1" style={{left:19,top:26,width:7,height:7,background:"#17c9b2"}} /><i className="a81148-d a81148-d2" style={{left:33,top:26,width:7,height:7,background:"#e5261b"}} /><i className="a81148-d a81148-d3" style={{left:47,top:26,width:7,height:7,background:"#1c1ce0"}} />
      </div>
    </div>
  );
}
