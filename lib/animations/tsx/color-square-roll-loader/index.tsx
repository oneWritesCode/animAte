"use client";

// Color Square Roll: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a24164 .a24164-s{position:absolute;width:9px;height:9px}.a24164 .a24164-j{position:absolute;width:9px;height:9px;left:14px;top:36px;animation:a24164-j 2.4s cubic-bezier(.5,0,.3,1) infinite}.a24164 .a24164-j{animation-duration:2s}@keyframes a24164-j{0%{transform:translate(0,0) rotate(0)}30%{transform:translate(0,-13px) rotate(70deg)}60%{transform:translate(20px,-13px) rotate(200deg)}100%{transform:translate(30px,0) rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a24164 *{animation:none !important}}`;

export default function ColorSquareRoll() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a24164" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a24164-s" style={{left:14,top:36,background:"#e5261b"}} /><i className="a24164-s" style={{left:24,top:36,background:"#e5261b"}} /><i className="a24164-s" style={{left:34,top:36,background:"#e5261b"}} /><i className="a24164-j" style={{background:"#e5261b"}} />
      </div>
    </div>
  );
}
