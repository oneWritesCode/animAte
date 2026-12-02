"use client";

// Color Wave Rider: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a59417 .a59417-d{position:absolute;left:0;top:0;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:#e5261b;offset-path:path('M6 20 C 14 2, 22 2, 30 20 S 46 38, 54 20');animation:a59417-m 2.4s ease-in-out infinite}@keyframes a59417-m{0%{offset-distance:0%}100%{offset-distance:100%}}@media (prefers-reduced-motion:reduce){.a59417 *{animation:none !important}}`;

export default function ColorWaveRider() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a59417" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><path d="M6 36 C 14 18, 22 18, 30 36 S 46 54, 54 36" stroke="#5b45d6" strokeWidth="1.6" strokeLinecap="round" /></svg><i className="a59417-d" />
      </div>
    </div>
  );
}
