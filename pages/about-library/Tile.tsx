"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

export type Tone = "light" | "coral" | "none";

const TONE_CLASSES: Record<Tone, string> = {
  light: "bg-white border border-black/20 shadow-[0_18px_30px_-12px_rgba(45,24,16,0.3)]",
  coral:
    "bg-gradient-to-br from-[var(--color-dark-pink)]/10 to-[var(--color-secondary)]/80 border border-[var(--color-secondary)]/80 shadow-[0_18px_30px_-12px_var(--color-primary-light)]",
  none: "shadow-[0_18px_34px_-12px_var(--color-primary-light)]",
};

// The mini animations are drawn at one size, so they shrink with the screen to stay inside the tile.
const CONTENT_SCALE = "scale-[0.62] min-[400px]:scale-[0.8] sm:scale-100";

export function Tile({
  index,
  tone,
  shrinkContent = true,
  children,
}: {
  index: number;
  tone: Tone;
  /** Set to false for content that already sizes itself to the tile. */
  shrinkContent?: boolean;
  children: ReactNode;
}) {
  return (
    <motion.div
      data-tile
      // Every tile floats up and down on its own rhythm.
      animate={{ z: [0, 16, 0] }}
      transition={{
        duration: 3 + (index % 3) * 0.5,
        repeat: Infinity,
        ease: "easeInOut",
        delay: index * 0.2,
      }}
      className={`grid aspect-square place-items-center rounded-xl sm:rounded-2xl md:rounded-3xl ${TONE_CLASSES[tone]}`}
    >
      <div
        className={`grid size-full place-items-center rounded-[inherit] ${shrinkContent ? CONTENT_SCALE : ""}`}
      >
        {children}
      </div>
    </motion.div>
  );
}
