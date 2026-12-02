"use client";

// Color Bounce Pair: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a98960 i{position:absolute;left:50%;border-radius:50%;translate:-50% 0}.a98960 .a98960-a{width:18px;height:18px;background:#17c9b2;top:34px;animation:a98960-a 1.6s ease-in-out infinite}.a98960 .a98960-b{width:9px;height:9px;background:#e5261b;top:16px;animation:a98960-b 1.6s ease-in-out infinite}@keyframes a98960-a{0%,100%{transform:translateY(0)}50%{transform:translateY(-22px) scale(.5)}}@keyframes a98960-b{0%,100%{transform:translateY(0)}50%{transform:translateY(22px) scale(2)}}@media (prefers-reduced-motion:reduce){.a98960 *{animation:none !important}}`;

export default function ColorBouncePair() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a98960" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a98960-a" /><i className="a98960-b" />
      </div>
    </div>
  );
}
