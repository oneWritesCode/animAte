"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { allAnimations } from "@/lib/animations";
import { CORAL, PEACH } from "./theme";

/** The middle tile: a spinning gradient border around a counter that counts up. */
export function CounterTile() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (value) => Math.round(value));

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(count, allAnimations.length, { duration: 1.8, ease: "easeOut" });
    return controls.stop;
  }, [isInView, count]);

  return (
    // rounded-[inherit]: the corners follow whatever the tile's corners are at this screen size.
    <div ref={ref} className="relative size-full rounded-[inherit]">
      <motion.div
        className="absolute -inset-0.5 rounded-[inherit]"
        style={{ background: `conic-gradient(from 0deg, ${CORAL}, ${PEACH}, #FFD166, ${CORAL})` }}
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      />
      <div className="relative grid size-full place-items-center rounded-[inherit] bg-[#1c1411]">
        <div className="text-center">
          <motion.span className="block text-xl font-semibold leading-none text-white min-[400px]:text-2xl sm:text-3xl">
            {rounded}
          </motion.span>
          <span className="mt-1 block text-[7px] font-medium uppercase tracking-widest text-white/60 min-[400px]:text-[8px] sm:text-[10px]">
            animations
          </span>
        </div>
      </div>
    </div>
  );
}
