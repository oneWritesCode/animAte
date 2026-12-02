"use client";

// Color Pixel Noise: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a37801 .a37801-g i{position:absolute;width:8px;height:8px;background:#e5261b;animation:a37801-p 1.6s ease-in-out infinite}@keyframes a37801-p{0%,100%{opacity:.12}40%,60%{opacity:1}}@media (prefers-reduced-motion:reduce){.a37801 *{animation:none !important}}`;

export default function ColorPixelNoise() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a37801" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <div className="a37801-g"><i style={{left:30,top:30,animationDelay:"0.00s"}} /><i style={{left:22,top:22,animationDelay:"0.08s"}} /><i style={{left:38,top:14,animationDelay:"0.16s"}} /><i style={{left:30,top:22,animationDelay:"0.24s"}} /><i style={{left:38,top:30,animationDelay:"0.32s"}} /><i style={{left:14,top:38,animationDelay:"0.40s"}} /><i style={{left:14,top:14,animationDelay:"0.48s"}} /><i style={{left:30,top:14,animationDelay:"0.56s"}} /><i style={{left:38,top:22,animationDelay:"0.64s"}} /><i style={{left:14,top:30,animationDelay:"0.72s"}} /><i style={{left:38,top:38,animationDelay:"0.80s"}} /><i style={{left:22,top:30,animationDelay:"0.88s"}} /><i style={{left:30,top:38,animationDelay:"0.96s"}} /><i style={{left:14,top:22,animationDelay:"1.04s"}} /><i style={{left:22,top:14,animationDelay:"1.12s"}} /><i style={{left:22,top:38,animationDelay:"1.20s"}} /></div>
      </div>
    </div>
  );
}
