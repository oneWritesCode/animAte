"use client";

// Color Arc Chase: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a40546 .a40546-a{transform-origin:30px 32px;animation:a40546-r 1.6s cubic-bezier(.6,0,.4,1) infinite}.a40546 .a40546-o{position:absolute;inset:0;animation:a40546-r 1.6s cubic-bezier(.6,0,.4,1) infinite reverse}.a40546 .a40546-o i{position:absolute;border-radius:50%}@keyframes a40546-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a40546 *{animation:none !important}}`;

export default function ColorArcChase() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a40546" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><g className="a40546-a"><path d="M16 32 A14 14 0 0 1 44 32" stroke="#f2bf12" strokeWidth="6" strokeLinecap="round" /></g></svg><div className="a40546-o"><i style={{left:27,top:42,width:7,height:7,background:"#1c1ce0"}} /></div>
      </div>
    </div>
  );
}
