"use client";

// Mono Dots Swell: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a21394 .a21394-d{position:absolute;width:8px;height:8px;border-radius:50%;background:#111}.a21394 .a21394-d{animation:a21394-swell 1.4s ease-in-out infinite}.a21394 .a21394-d1{animation-delay:.2s}.a21394 .a21394-d2{animation-delay:.4s}@keyframes a21394-swell{0%,100%{transform:scale(.7)}40%{transform:scale(2)}}@media (prefers-reduced-motion:reduce){.a21394 *{animation:none !important}}`;

export default function MonoDotsSwell() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a21394" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a21394-d a21394-d0" style={{left:11,top:26,background:"#111"}} /><i className="a21394-d a21394-d1" style={{left:26,top:26,background:"#111"}} /><i className="a21394-d a21394-d2" style={{left:41,top:26,background:"#111"}} />
      </div>
    </div>
  );
}
