"use client";

// Mono Dots Triangle: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a77355 .a77355-d{position:absolute;width:8px;height:8px;border-radius:50%;background:#111}.a77355 .a77355-spin{position:absolute;inset:0;animation:a77355-rot 2.2s cubic-bezier(.6,0,.4,1) infinite}@keyframes a77355-rot{to{transform:rotate(360deg)}}.a77355 .a77355-d{animation:a77355-pull 2.2s ease-in-out infinite}@keyframes a77355-pull{0%,100%{translate:0 0}50%{translate:0 4px}}@media (prefers-reduced-motion:reduce){.a77355 *{animation:none !important}}`;

export default function MonoDotsTriangle() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a77355" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <div className="a77355-spin"><i className="a77355-d" style={{left:26,top:26,transform:"rotate(0deg) translateY(-10px)"}} /><i className="a77355-d" style={{left:26,top:26,transform:"rotate(120deg) translateY(-10px)"}} /><i className="a77355-d" style={{left:26,top:26,transform:"rotate(240deg) translateY(-10px)"}} /></div>
      </div>
    </div>
  );
}
