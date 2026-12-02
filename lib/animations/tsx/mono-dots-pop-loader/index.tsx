"use client";

// Mono Dots Pop: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a22553 .a22553-d{position:absolute;width:8px;height:8px;border-radius:50%;background:#111}.a22553 .a22553-p{position:absolute;left:28px;top:12px;width:5px;height:5px;border-radius:50%;background:#111;animation:a22553-pop 1.6s ease-in-out infinite}@keyframes a22553-pop{0%,100%{transform:translateY(8px) scale(.3);opacity:0}30%{transform:translateY(0) scale(1);opacity:1}60%{transform:translateY(0) scale(1);opacity:1}85%{transform:translateY(10px) scale(.4);opacity:0}}.a22553 .a22553-d0{animation:a22553-nudgeL 1.6s ease-in-out infinite}.a22553 .a22553-d2{animation:a22553-nudgeR 1.6s ease-in-out infinite}@keyframes a22553-nudgeL{50%{transform:translateX(-3px)}}@keyframes a22553-nudgeR{50%{transform:translateX(3px)}}@media (prefers-reduced-motion:reduce){.a22553 *{animation:none !important}}`;

export default function MonoDotsPop() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a22553" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a22553-d a22553-d0" style={{left:12,top:26,background:"#111"}} /><i className="a22553-d a22553-d1" style={{left:26,top:26,background:"#111"}} /><i className="a22553-d a22553-d2" style={{left:40,top:26,background:"#111"}} /><i className="a22553-p" />
      </div>
    </div>
  );
}
