"use client";

// Color Pixel Assemble Gold: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a52311 .a52311-g i{position:absolute;width:8px;height:8px;background:#f2bf12;animation:a52311-p 2.4s ease-in-out infinite}@keyframes a52311-p{0%,100%{opacity:0;transform:scale(.4)}30%,70%{opacity:1;transform:scale(1)}}@media (prefers-reduced-motion:reduce){.a52311 *{animation:none !important}}`;

export default function ColorPixelAssembleGold() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a52311" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <div className="a52311-g"><i style={{left:14,top:14,animationDelay:"0.00s"}} /><i style={{left:14,top:22,animationDelay:"0.08s"}} /><i style={{left:22,top:14,animationDelay:"0.16s"}} /><i style={{left:14,top:30,animationDelay:"0.24s"}} /><i style={{left:22,top:22,animationDelay:"0.32s"}} /><i style={{left:30,top:14,animationDelay:"0.40s"}} /><i style={{left:14,top:38,animationDelay:"0.48s"}} /><i style={{left:22,top:30,animationDelay:"0.56s"}} /><i style={{left:30,top:22,animationDelay:"0.64s"}} /><i style={{left:38,top:14,animationDelay:"0.72s"}} /><i style={{left:22,top:38,animationDelay:"0.80s"}} /><i style={{left:30,top:30,animationDelay:"0.88s"}} /><i style={{left:38,top:22,animationDelay:"0.96s"}} /><i style={{left:30,top:38,animationDelay:"1.04s"}} /><i style={{left:38,top:30,animationDelay:"1.12s"}} /><i style={{left:38,top:38,animationDelay:"1.20s"}} /></div>
      </div>
    </div>
  );
}
