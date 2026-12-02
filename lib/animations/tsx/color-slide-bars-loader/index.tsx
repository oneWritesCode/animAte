"use client";

// Color Slide Bars: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a24167 i{position:absolute}.a24167 .a24167-a{left:6px;top:34px;width:26px;height:5px;border-radius:3px;background:#f2bf12;transform:rotate(25deg);animation:a24167-a 2.4s ease-in-out infinite}.a24167 .a24167-b{left:30px;top:18px;width:26px;height:5px;border-radius:3px;background:#f2bf12;transform:rotate(-25deg);animation:a24167-b 2.4s ease-in-out infinite}.a24167 .a24167-c{left:16px;top:22px;width:8px;height:8px;border-radius:50%;background:#1c1ce0;animation:a24167-c 2.4s ease-in-out infinite}@keyframes a24167-a{0%,100%{translate:0 0}50%{translate:8px -6px}}@keyframes a24167-b{0%,100%{translate:0 0}50%{translate:-8px 6px}}@keyframes a24167-c{0%,100%{translate:0 0}50%{translate:14px 6px}}@media (prefers-reduced-motion:reduce){.a24167 *{animation:none !important}}`;

export default function ColorSlideBars() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a24167" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a24167-a" /><i className="a24167-b" /><i className="a24167-c" />
      </div>
    </div>
  );
}
