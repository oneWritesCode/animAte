"use client";

// Color Burst Spinner: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a54604 .a54604-b{position:absolute;border-radius:3px;animation:a54604-f 1.2s ease-in-out infinite}@keyframes a54604-f{0%,100%{opacity:.15;filter:hue-rotate(0)}30%{opacity:1}60%{opacity:.5;filter:hue-rotate(220deg)}}@media (prefers-reduced-motion:reduce){.a54604 *{animation:none !important}}`;

export default function ColorBurstSpinner() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a54604" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(0deg) translateY(-17px)",animationDelay:"0.00s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(36deg) translateY(-17px)",animationDelay:"0.12s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(72deg) translateY(-17px)",animationDelay:"0.24s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(108deg) translateY(-17px)",animationDelay:"0.36s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(144deg) translateY(-17px)",animationDelay:"0.48s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(180deg) translateY(-17px)",animationDelay:"0.60s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(216deg) translateY(-17px)",animationDelay:"0.72s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(252deg) translateY(-17px)",animationDelay:"0.84s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(288deg) translateY(-17px)",animationDelay:"0.96s",background:"#e5261b"}} /><i className="a54604-b" style={{left:28,top:24,width:4,height:11,transform:"rotate(324deg) translateY(-17px)",animationDelay:"1.08s",background:"#e5261b"}} />
      </div>
    </div>
  );
}
