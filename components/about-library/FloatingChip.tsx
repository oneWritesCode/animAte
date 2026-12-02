"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

/** A label floating above the board; it drifts the opposite way to the tilt, which adds depth. */
export function FloatingChip({
  label,
  className,
  depth,
  pointerX,
  pointerY,
}: {
  label: string;
  className: string;
  depth: number;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}) {
  const x = useTransform(pointerX, (value) => value * depth);
  const y = useTransform(pointerY, (value) => value * depth);

  return (
    <motion.span style={{ x, y }} className={`pointer-events-none absolute ${className}`}>
      <motion.span
        className="block whitespace-nowrap rounded-full border border-black/5 bg-white/90 px-2 py-0.5 text-[10px] font-semibold shadow-md backdrop-blur sm:px-3 sm:py-1 sm:text-xs"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3 + depth / 10, repeat: Infinity, ease: "easeInOut" }}
      >
        {label}
      </motion.span>
    </motion.span>
  );
}
