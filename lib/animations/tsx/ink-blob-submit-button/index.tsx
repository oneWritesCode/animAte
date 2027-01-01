"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";

// Tweak these
const LABEL = "Submit";
const AUTOPLAY = true;
const CYCLE_MS = 5600; // one fill + one drain, within the 5-10 s autoplay window
const INK = "#1c1c1c";
const BUTTON_W = 210;
const BUTTON_H = 54;

// Black blobs grow from the top and bottom edges until they merge into one fill.
// x is a percentage of the button width; edge is which side the blob grows from.
const BLOBS = [
  { x: 8, edge: "bottom", size: 96, delay: 0.0 },
  { x: 36, edge: "bottom", size: 110, delay: 0.08 },
  { x: 66, edge: "bottom", size: 100, delay: 0.04 },
  { x: 94, edge: "bottom", size: 96, delay: 0.12 },
  { x: 20, edge: "top", size: 100, delay: 0.1 },
  { x: 50, edge: "top", size: 112, delay: 0.02 },
  { x: 82, edge: "top", size: 100, delay: 0.14 },
] as const;

export default function InkBlobSubmitButton() {
  const [filled, setFilled] = useState(false);
  const touched = useRef(false);

  useEffect(() => {
    if (!AUTOPLAY) return;
    const id = window.setInterval(() => {
      if (!touched.current) setFilled((f) => !f);
    }, CYCLE_MS / 2);
    const first = window.setTimeout(() => !touched.current && setFilled(true), 700);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(first);
    };
  }, []);

  const set = (value: boolean) => {
    touched.current = true;
    setFilled(value);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid h-full min-h-[200px] w-full min-w-[260px] place-items-center scale-85" style={{ background: "transparent" }}>
        <motion.button
          type="button"
          onMouseEnter={() => set(true)}
          onMouseLeave={() => set(false)}
          onFocus={() => set(true)}
          onBlur={() => set(false)}
          animate={{ boxShadow: filled ? "0 14px 30px rgba(0,0,0,0.18)" : "0 0 0 rgba(0,0,0,0)" }}
          transition={{ duration: 0.5 }}
          style={{
            position: "relative",
            width: BUTTON_W,
            height: BUTTON_H,
            borderRadius: 999,
            border: `2px solid ${INK}`,
            background: "transparent",
            overflow: "hidden",
            isolation: "isolate",
            cursor: "pointer",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            fontSize: 17,
            fontWeight: 600,
            padding: 0,
          }}
        >
          {BLOBS.map((b, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={false}
              animate={{ scale: filled ? 1.7 : 0 }}
              transition={{
                duration: filled ? 0.7 : 0.55,
                delay: filled ? b.delay : b.delay * 0.6,
                ease: filled ? [0.22, 1, 0.36, 1] : [0.64, 0, 0.78, 0],
              }}
              style={{
                position: "absolute",
                left: `${b.x}%`,
                [b.edge]: 0,
                width: b.size,
                height: b.size,
                marginLeft: -b.size / 2,
                marginTop: b.edge === "top" ? -b.size / 2 : 0,
                marginBottom: b.edge === "bottom" ? -b.size / 2 : 0,
                borderRadius: "50%",
                background: INK,
              }}
            />
          ))}
          {/* White text with "difference" blending reads black on white and white on black */}
          <span
            style={{
              position: "relative",
              zIndex: 2,
              color: "#fff",
              mixBlendMode: "difference",
              pointerEvents: "none",
            }}
          >
            {LABEL}
          </span>
        </motion.button>
      </div>
    </MotionConfig>
  );
}
