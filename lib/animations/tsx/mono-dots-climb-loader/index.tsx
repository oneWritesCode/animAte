"use client";

// Mono Dots Climb: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a32439 .a32439-d{position:absolute;width:8px;height:8px;border-radius:50%;background:#111}.a32439 .a32439-d{animation:a32439-up 2s ease-in-out infinite}.a32439 .a32439-d1{animation-delay:.18s}.a32439 .a32439-d2{animation-delay:.36s}@keyframes a32439-up{0%,55%,100%{transform:translate(0,0)}20%{transform:translate(0,-8px)}35%{transform:translate(0,-8px)}}@media (prefers-reduced-motion:reduce){.a32439 *{animation:none !important}}`;

export default function MonoDotsClimb() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a32439" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a32439-d a32439-d0" style={{left:12,top:26,background:"#111"}} /><i className="a32439-d a32439-d1" style={{left:26,top:26,background:"#111"}} /><i className="a32439-d a32439-d2" style={{left:40,top:26,background:"#111"}} />
      </div>
    </div>
  );
}
