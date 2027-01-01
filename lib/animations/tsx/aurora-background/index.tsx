"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

const BLOBS = [
  { color: "#E8534A", size: "60%", x: ["-10%", "30%", "-10%"], y: ["-10%", "20%", "-10%"], duration: 14 },
  { color: "#F5A67A", size: "55%", x: ["50%", "10%", "50%"], y: ["40%", "0%", "40%"], duration: 18 },
  { color: "#E8A09A", size: "50%", x: ["20%", "60%", "20%"], y: ["60%", "30%", "60%"], duration: 16 },
];

export default function AuroraBackground({ children }: { children?: ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative isolate h-full min-h-48 w-full overflow-hidden" style={{ background: "#FFF5F3" }}>
      {BLOBS.map((blob) => (
        <motion.div
          key={blob.color}
          aria-hidden="true"
          className="absolute rounded-full opacity-60 blur-3xl"
          style={{ background: blob.color, width: blob.size, aspectRatio: "1" }}
          initial={{ left: blob.x[0], top: blob.y[0] }}
          animate={reduceMotion ? undefined : { left: blob.x, top: blob.y }}
          transition={{ duration: blob.duration, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <div className="relative grid h-full place-items-center p-6 text-center text-xl font-semibold" style={{ color: "#2D1810" }}>
        {children ?? "Your hero content"}
      </div>
    </div>
  );
}
