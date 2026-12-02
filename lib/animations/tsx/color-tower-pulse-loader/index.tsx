"use client";

// Color Tower Pulse: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a42404 i{position:absolute;left:50%;translate:-50% 0}.a42404 .a42404-c{top:30px;width:22px;height:22px;border-radius:50%;background:#e5261b;animation:a42404-p 1.8s ease-in-out infinite}.a42404 .a42404-s{top:18px;width:9px;height:9px;background:#1c1ce0}.a42404 .a42404-k{top:10px;width:20px;height:6px;border-radius:3px;background:#f2bf12;animation:a42404-b 1.8s ease-in-out infinite}.a42404 .a42404-t{top:2px;width:0;height:0;border:4px solid transparent;border-bottom:6px solid #17c9b2;border-top:0}.a42404 .a42404-u{top:54px;width:0;height:0;border:4px solid transparent;border-top:6px solid #17c9b2;border-bottom:0}@keyframes a42404-p{0%,100%{transform:scale(1)}50%{transform:scale(.7)}}@keyframes a42404-b{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}@media (prefers-reduced-motion:reduce){.a42404 *{animation:none !important}}`;

export default function ColorTowerPulse() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a42404" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a42404-c" /><i className="a42404-k" /><i className="a42404-s" /><i className="a42404-t" /><i className="a42404-u" />
      </div>
    </div>
  );
}
