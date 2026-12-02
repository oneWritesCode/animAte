"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CORAL, PEACH } from "./theme";

/** Framer Motion: three bouncing dots. */
export function MiniDots() {
  return (
    <div className="flex items-end gap-1.5">
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="size-3.5 rounded-full"
          style={{ background: `linear-gradient(135deg, ${CORAL}, ${PEACH})` }}
          animate={{ y: [0, -16, 0], scaleY: [1, 1.15, 0.8, 1] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: dot * 0.14, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/** Framer Motion: equaliser bars. */
export function MiniBars() {
  return (
    <div className="flex h-10 items-center gap-1">
      {[0.4, 0.9, 0.6, 1, 0.5].map((peak, bar) => (
        <motion.span
          key={bar}
          className="h-full w-1.5 origin-center rounded-full bg-white"
          animate={{ scaleY: [0.25, peak, 0.25] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: bar * 0.12, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/** Framer Motion: ripples that spread out and fade. */
export function MiniRipple() {
  return (
    <div className="relative grid size-14 place-items-center">
      {[0, 1, 2].map((ring) => (
        <motion.span
          key={ring}
          className="absolute size-6 rounded-full border-2"
          style={{ borderColor: CORAL }}
          animate={{ scale: [0.4, 2.2], opacity: [0.9, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: ring * 0.65, ease: "easeOut" }}
        />
      ))}
      <span className="size-3 rounded-full" style={{ background: CORAL }} />
    </div>
  );
}

/** Framer Motion: a switch that flips itself with a spring. */
export function MiniToggle() {
  const [isOn, setIsOn] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setIsOn((current) => !current), 1400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <motion.div
      className="flex h-8 w-14 items-center rounded-full p-1"
      animate={{ backgroundColor: isOn ? CORAL : "#d4d4d8" }}
    >
      <motion.span
        className="size-6 rounded-full bg-white shadow"
        animate={{ x: isOn ? 24 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
      />
    </motion.div>
  );
}

/** Framer Motion: a heartbeat with tiny hearts floating away. */
export function MiniHeart() {
  return (
    <div className="relative grid size-14 place-items-center">
      {[-1, 1].map((side) => (
        <motion.span
          key={side}
          className="absolute text-xs text-white"
          animate={{ y: [0, -26], x: [0, side * 12], opacity: [0, 1, 0], scale: [0.5, 1, 0.6] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: side === 1 ? 0.5 : 0, ease: "easeOut" }}
        >
          ♥
        </motion.span>
      ))}
      <motion.span
        className="text-3xl text-white"
        animate={{ scale: [1, 1.28, 1, 1.18, 1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
      >
        ♥
      </motion.span>
    </div>
  );
}

/** Framer Motion: a progress ring that fills up, again and again. */
export function MiniProgress() {
  return (
    <svg viewBox="0 0 48 48" className="size-14 -rotate-90" aria-hidden="true">
      <circle cx="24" cy="24" r="18" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="5" />
      <motion.circle
        cx="24"
        cy="24"
        r="18"
        fill="none"
        stroke={CORAL}
        strokeWidth="5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", times: [0, 0.75, 1] }}
      />
    </svg>
  );
}
