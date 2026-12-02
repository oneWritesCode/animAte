"use client";

// Mono Dots Meet: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a4638 .a4638-d{position:absolute;width:8px;height:8px;border-radius:50%;background:#111}.a4638 .a4638-l{animation:a4638-l 1.8s ease-in-out infinite}.a4638 .a4638-r{animation:a4638-r 1.8s ease-in-out infinite}@keyframes a4638-l{0%,100%{transform:translateX(0)}50%{transform:translateX(15px) scale(1.2)}}@keyframes a4638-r{0%,100%{transform:translateX(0)}50%{transform:translateX(-15px) scale(.8)}}@media (prefers-reduced-motion:reduce){.a4638 *{animation:none !important}}`;

export default function MonoDotsMeet() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a4638" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a4638-d a4638-l" style={{left:12,top:26,background:"#777"}} /><i className="a4638-d a4638-r" style={{left:40,top:26,background:"#111"}} />
      </div>
    </div>
  );
}
