"use client";

// Mono Dots Fade: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a19741 .a19741-d{position:absolute;width:8px;height:8px;border-radius:50%;background:#111}.a19741 .a19741-d{animation:a19741-fade 1.6s ease-in-out infinite}.a19741 .a19741-d1{animation-delay:.2s}.a19741 .a19741-d2{animation-delay:.4s}@keyframes a19741-fade{0%,100%{opacity:.12;transform:translateX(-4px)}50%{opacity:1;transform:translateX(4px)}}@media (prefers-reduced-motion:reduce){.a19741 *{animation:none !important}}`;

export default function MonoDotsFade() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a19741" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a19741-d a19741-d0" style={{left:12,top:26,background:"#111"}} /><i className="a19741-d a19741-d1" style={{left:26,top:26,background:"#111"}} /><i className="a19741-d a19741-d2" style={{left:40,top:26,background:"#111"}} />
      </div>
    </div>
  );
}
