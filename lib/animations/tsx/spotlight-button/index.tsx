"use client";

import { useRef, type PointerEvent } from "react";

// Tweak these
const LABEL = "Follow my light";
const SPOT_SIZE = 120; // px
const SPOT_COLOR = "rgba(238, 76, 168, 0.55)";

export default function SpotlightButton() {
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Hand the cursor position to CSS. No React state, so moving the mouse never re-renders.
  function followPointer(event: PointerEvent<HTMLButtonElement>) {
    const button = buttonRef.current;
    if (!button) return;
    const bounds = button.getBoundingClientRect();
    button.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
    button.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
  }

  return (
    <div className="grid h-[150px] w-60 place-items-center">
      <button
        ref={buttonRef}
        type="button"
        onPointerMove={followPointer}
        className="group relative overflow-hidden rounded-xl border border-white/10 bg-zinc-900 px-8 py-3.5 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-[#E8534A] focus-visible:ring-offset-2"
      >
        <span className="relative z-10">{LABEL}</span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(${SPOT_SIZE}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${SPOT_COLOR}, transparent 70%)`,
          }}
        />
      </button>
    </div>
  );
}
