"use client";

// Color Capsule Wave: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a93905 .a93905-d{position:absolute;width:8px;height:12px;border-radius:5px;animation:a93905-c 1.6s ease-in-out infinite}.a93905 .a93905-d1{animation-delay:.14s}.a93905 .a93905-d2{animation-delay:.28s}.a93905 .a93905-d3{animation-delay:.42s}@keyframes a93905-c{0%,100%{height:8px;border-radius:50%;transform:translateY(2px)}40%{height:22px;border-radius:5px;transform:translateY(-4px)}}@media (prefers-reduced-motion:reduce){.a93905 *{animation:none !important}}`;

export default function ColorCapsuleWave() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a93905" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a93905-d a93905-d0" style={{left:10,top:24,background:"#f2bf12"}} /><i className="a93905-d a93905-d1" style={{left:23,top:24,background:"#17c9b2"}} /><i className="a93905-d a93905-d2" style={{left:36,top:24,background:"#e5261b"}} /><i className="a93905-d a93905-d3" style={{left:49,top:24,background:"#1c1ce0"}} />
      </div>
    </div>
  );
}
