"use client";

import type { CSSProperties, ReactNode } from "react";
import "./dot-grid-background.css";

const COLUMNS = 14;
const ROWS = 9;

export default function DotGridBackground({ children }: { children?: ReactNode }) {
  const center = { x: (COLUMNS - 1) / 2, y: (ROWS - 1) / 2 };

  return (
    <div className="dot-grid" style={{ "--columns": COLUMNS } as CSSProperties}>
      <div className="dot-grid__dots" aria-hidden="true">
        {Array.from({ length: COLUMNS * ROWS }, (_, index) => {
          const x = index % COLUMNS;
          const y = Math.floor(index / COLUMNS);
          // Dots further from the middle start later, so the pulse spreads out like a ripple.
          const distance = Math.hypot(x - center.x, y - center.y);
          return <span key={index} style={{ animationDelay: `${(distance * 0.12).toFixed(2)}s` }} />;
        })}
      </div>
      <div className="dot-grid__content">{children ?? "Your content here"}</div>
    </div>
  );
}
