"use client";

// Color Dot Implode: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a72930 .a72930-b{position:absolute;border-radius:50%;animation:a72930-f 2.4s ease-in-out infinite}@keyframes a72930-f{0%,100%{translate:0 0;scale:1}50%{translate:0 15px;scale:.3}}@media (prefers-reduced-motion:reduce){.a72930 *{animation:none !important}}`;

export default function ColorDotImplode() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a72930" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a72930-b" style={{left:27,top:27,width:5,height:5,transform:"rotate(0deg) translateY(-18px)",animationDelay:"0.00s",background:"#e5261b"}} /><i className="a72930-b" style={{left:27,top:27,width:5,height:5,transform:"rotate(45deg) translateY(-18px)",animationDelay:"0.15s",background:"#e5261b"}} /><i className="a72930-b" style={{left:27,top:27,width:5,height:5,transform:"rotate(90deg) translateY(-18px)",animationDelay:"0.30s",background:"#e5261b"}} /><i className="a72930-b" style={{left:27,top:27,width:5,height:5,transform:"rotate(135deg) translateY(-18px)",animationDelay:"0.45s",background:"#e5261b"}} /><i className="a72930-b" style={{left:27,top:27,width:5,height:5,transform:"rotate(180deg) translateY(-18px)",animationDelay:"0.60s",background:"#e5261b"}} /><i className="a72930-b" style={{left:27,top:27,width:5,height:5,transform:"rotate(225deg) translateY(-18px)",animationDelay:"0.75s",background:"#e5261b"}} /><i className="a72930-b" style={{left:27,top:27,width:5,height:5,transform:"rotate(270deg) translateY(-18px)",animationDelay:"0.90s",background:"#e5261b"}} /><i className="a72930-b" style={{left:27,top:27,width:5,height:5,transform:"rotate(315deg) translateY(-18px)",animationDelay:"1.05s",background:"#e5261b"}} />
      </div>
    </div>
  );
}
