"use client";

// Mono Pulse Halo: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a64792 i{position:absolute;left:50%;top:50%;border-radius:50%;translate:-50% -50%}.a64792 .a64792-o{width:46px;height:46px;background:#9a9a9a;animation:a64792-o 2s ease-in-out infinite}.a64792 .a64792-c{width:30px;height:30px;background:#111;animation:a64792-c 2s ease-in-out infinite}@keyframes a64792-o{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(.8);opacity:.3}}@keyframes a64792-c{0%,100%{transform:scale(.45)}50%{transform:scale(1)}}@media (prefers-reduced-motion:reduce){.a64792 *{animation:none !important}}`;

export default function MonoPulseHalo() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a64792" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <i className="a64792-o" /><i className="a64792-c" />
      </div>
    </div>
  );
}
