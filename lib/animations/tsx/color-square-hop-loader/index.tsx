"use client";

// Color Square Hop: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a46134 .a46134-s{position:absolute;width:9px;height:9px}.a46134 .a46134-j{position:absolute;width:9px;height:9px;left:14px;top:36px;animation:a46134-j 2.4s cubic-bezier(.5,0,.3,1) infinite}@keyframes a46134-j{0%{transform:translate(0,0) rotate(0)}15%{transform:translate(0,-12px) rotate(45deg)}40%{transform:translate(10px,-12px) rotate(180deg)}65%{transform:translate(20px,-12px) rotate(270deg)}85%,100%{transform:translate(30px,0) rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a46134 *{animation:none !important}}`;

export default function ColorSquareHop() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a46134" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a46134-s" style={{left:14,top:36,background:"#e5261b"}} /><i className="a46134-s" style={{left:24,top:36,background:"#17c9b2"}} /><i className="a46134-s" style={{left:34,top:36,background:"#f2bf12"}} /><i className="a46134-j" style={{background:"#5b45d6"}} />
      </div>
    </div>
  );
}
