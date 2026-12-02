"use client";

// Color Pill Slide: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a59621 .a59621-t{position:absolute;left:4px;right:4px;top:25px;height:10px;border-radius:5px;background:#17c9b2}.a59621 .a59621-k{position:absolute;left:4px;top:24px;width:12px;height:12px;border-radius:6px;background:#1c1ce0;animation:a59621-s 1.8s cubic-bezier(.6,0,.4,1) infinite alternate}@keyframes a59621-s{0%{transform:translateX(0) scaleX(1)}40%{transform:translateX(20px) scaleX(2.2)}100%{transform:translateX(40px) scaleX(1)}}@media (prefers-reduced-motion:reduce){.a59621 *{animation:none !important}}`;

export default function ColorPillSlide() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a59621" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a59621-t" /><i className="a59621-k" />
      </div>
    </div>
  );
}
