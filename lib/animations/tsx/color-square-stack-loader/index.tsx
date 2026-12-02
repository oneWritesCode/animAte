"use client";

// Color Square Stack: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a78124 .a78124-s{position:absolute;width:9px;height:9px}.a78124 .a78124-j{position:absolute;width:9px;height:9px;left:14px;top:36px;animation:a78124-j 2.4s cubic-bezier(.5,0,.3,1) infinite}.a78124 .a78124-j{animation-duration:3s}@keyframes a78124-j{0%,10%{transform:translate(0,0) rotate(0)}30%{transform:translate(8px,-20px) rotate(90deg)}55%{transform:translate(20px,-20px) rotate(180deg)}75%{transform:translate(30px,-10px) rotate(270deg)}90%,100%{transform:translate(30px,0) rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a78124 *{animation:none !important}}`;

export default function ColorSquareStack() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a78124" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a78124-s" style={{left:14,top:36,background:"#e5261b"}} /><i className="a78124-s" style={{left:24,top:36,background:"#17c9b2"}} /><i className="a78124-s" style={{left:34,top:36,background:"#f2bf12"}} /><i className="a78124-j" style={{background:"#1c1ce0"}} />
      </div>
    </div>
  );
}
