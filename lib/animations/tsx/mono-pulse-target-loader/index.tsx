"use client";

// Mono Pulse Target: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a30616 i{position:absolute;left:50%;top:50%;border-radius:50%;box-sizing:border-box;translate:-50% -50%}.a30616 .a30616-a{width:50px;height:50px;border:3px solid #666;animation:a30616-a 2s ease-in-out infinite}.a30616 .a30616-b{width:30px;height:30px;border:1.5px solid #111;animation:a30616-b 2s ease-in-out infinite}.a30616 .a30616-c{width:12px;height:12px;background:#111;animation:a30616-c 2s ease-in-out infinite}@keyframes a30616-a{0%,100%{transform:scale(.6);opacity:.4}50%{transform:scale(1);opacity:1}}@keyframes a30616-b{0%,100%{transform:scale(1)}50%{transform:scale(.6)}}@keyframes a30616-c{0%,100%{transform:scale(.8)}50%{transform:scale(1.4)}}@media (prefers-reduced-motion:reduce){.a30616 *{animation:none !important}}`;

export default function MonoPulseTarget() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a30616" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a30616-a" /><i className="a30616-b" /><i className="a30616-c" />
      </div>
    </div>
  );
}
