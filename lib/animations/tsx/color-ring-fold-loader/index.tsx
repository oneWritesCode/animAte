"use client";

// Color Ring Fold: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a89331 circle{transform-origin:30px 30px;stroke-linecap:round}.a89331 .a89331-a{stroke-dasharray:70 30;animation:a89331-r 2.4s ease-in-out infinite,a89331-l 2.4s ease-in-out infinite}.a89331 .a89331-b{stroke-dasharray:65 35;animation:a89331-r 2.4s ease-in-out infinite .1s,a89331-l 2.4s ease-in-out infinite .1s}.a89331 .a89331-c{stroke-dasharray:60 40;animation:a89331-r 2.4s ease-in-out infinite .2s,a89331-l 2.4s ease-in-out infinite .2s}@keyframes a89331-r{to{transform:rotate(360deg)}}@keyframes a89331-l{0%,100%{stroke-dasharray:70 30}50%{stroke-dasharray:2 98}}@media (prefers-reduced-motion:reduce){.a89331 *{animation:none !important}}`;

export default function ColorRingFold() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a89331" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <svg viewBox="0 0 60 60" width="60" height="60" fill="none" aria-hidden="true"><g transform="rotate(-90 30 30)"><circle className="a89331-a" cx="30" cy="30" r="22" stroke="#e5261b" strokeWidth="4" pathLength="100" /><circle className="a89331-b" cx="30" cy="30" r="17" stroke="#17c9b2" strokeWidth="4" pathLength="100" /><circle className="a89331-c" cx="30" cy="30" r="12" stroke="#8bc34a" strokeWidth="4" pathLength="100" /></g></svg>
      </div>
    </div>
  );
}
