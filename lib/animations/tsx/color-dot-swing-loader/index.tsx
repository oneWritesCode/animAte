"use client";

// Color Dot Swing: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a40738 i{position:absolute;top:26px;border-radius:50%}.a40738 .a40738-a{left:14px;width:12px;height:12px;background:#17c9b2;animation:a40738-a 1.8s ease-in-out infinite}.a40738 .a40738-b{left:34px;width:8px;height:8px;margin-top:2px;background:#f2bf12;animation:a40738-b 1.8s ease-in-out infinite}@keyframes a40738-a{0%,100%{translate:0 0}50%{translate:20px 0;scale:.7}}@keyframes a40738-b{0%,100%{translate:0 0}50%{translate:-20px 0;scale:1.5}}@media (prefers-reduced-motion:reduce){.a40738 *{animation:none !important}}`;

export default function ColorDotSwing() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a40738" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a40738-a" /><i className="a40738-b" />
      </div>
    </div>
  );
}
