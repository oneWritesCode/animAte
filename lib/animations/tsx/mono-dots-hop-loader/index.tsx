"use client";

// Mono Dots Hop: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a40436 .a40436-d{position:absolute;width:8px;height:8px;border-radius:50%;background:#111}.a40436 .a40436-d{animation:a40436-hop 1.2s ease-in-out infinite}.a40436 .a40436-d1{animation-delay:.12s}.a40436 .a40436-d2{animation-delay:.24s}@keyframes a40436-hop{0%,45%,100%{transform:translateY(0)}22%{transform:translateY(-12px)}}@media (prefers-reduced-motion:reduce){.a40436 *{animation:none !important}}`;

export default function MonoDotsHop() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a40436" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a40436-d a40436-d0" style={{left:12,top:26,background:"#111"}} /><i className="a40436-d a40436-d1" style={{left:26,top:26,background:"#111"}} /><i className="a40436-d a40436-d2" style={{left:40,top:26,background:"#111"}} />
      </div>
    </div>
  );
}
