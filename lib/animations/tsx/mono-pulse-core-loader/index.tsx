"use client";

// Mono Pulse Core: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a67099 i{position:absolute;left:50%;top:50%;border-radius:50%;translate:-50% -50%}.a67099 .a67099-o{width:44px;height:44px;background:#555;animation:a67099-o 1.8s ease-in-out infinite}.a67099 .a67099-c{width:14px;height:14px;background:#111;animation:a67099-c 1.8s ease-in-out infinite}@keyframes a67099-o{0%{transform:scale(.8);opacity:1}60%{transform:scale(1);opacity:.35}100%{transform:scale(1.05);opacity:0}}@keyframes a67099-c{0%{transform:scale(.6)}60%{transform:scale(1.6)}100%{transform:scale(.2);opacity:0}}@media (prefers-reduced-motion:reduce){.a67099 *{animation:none !important}}`;

export default function MonoPulseCore() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a67099" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a67099-o" /><i className="a67099-c" />
      </div>
    </div>
  );
}
