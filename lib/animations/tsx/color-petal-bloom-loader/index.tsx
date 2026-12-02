"use client";

// Color Petal Bloom: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a73664 .a73664-b{position:absolute;border-radius:50%;animation:a73664-f 2s ease-in-out infinite}@keyframes a73664-f{0%,100%{translate:0 0;scale:1.3}50%{translate:0 -10px;scale:.6}}@media (prefers-reduced-motion:reduce){.a73664 *{animation:none !important}}`;

export default function ColorPetalBloom() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a73664" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(0deg) translateY(-9px)",animationDelay:"0.00s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(36deg) translateY(-9px)",animationDelay:"0.12s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(72deg) translateY(-9px)",animationDelay:"0.24s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(108deg) translateY(-9px)",animationDelay:"0.36s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(144deg) translateY(-9px)",animationDelay:"0.48s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(180deg) translateY(-9px)",animationDelay:"0.60s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(216deg) translateY(-9px)",animationDelay:"0.72s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(252deg) translateY(-9px)",animationDelay:"0.84s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(288deg) translateY(-9px)",animationDelay:"0.96s",background:"#f2bf12"}} /><i className="a73664-b" style={{left:27,top:27,width:6,height:6,transform:"rotate(324deg) translateY(-9px)",animationDelay:"1.08s",background:"#f2bf12"}} />
      </div>
    </div>
  );
}
