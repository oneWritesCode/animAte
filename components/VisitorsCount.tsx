"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

const GOATCOUNTER_CODE = "animate"; // your site code

// (Use "%2F" instead to count only the home page.)
const COUNTER_URL = `https://${GOATCOUNTER_CODE}.goatcounter.com/counter/TOTAL.json`;

// Tweak these
const BASE_SECONDS = 1.6; // how long a tiny count takes to climb
const EXTRA_SECONDS_PER_VISITOR = 0.02; // bigger counts climb a little longer, so every step stays readable
const MAX_SECONDS = 3.2; // but never longer than this

/** GoatCounter sends the count as text, sometimes with a thin space or comma ("1 234"). */
const toNumber = (text: string) => Number(text.replace(/\D/g, "")) || 0;

export default function VisitorCount() {
  const [target, setTarget] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // The number lives in a motion value, so each step updates the text directly without re-rendering React.
  const count = useMotionValue(0);
  const text = useTransform(count, (value) => Math.round(value).toLocaleString());

  useEffect(() => {
    // Ignore the answer if the navbar unmounts before it arrives.
    let isCancelled = false;

    fetch(COUNTER_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`GoatCounter answered ${response.status}`);
        return response.json();
      })
      .then((data: { count?: string }) => {
        if (!isCancelled && data.count) setTarget(toNumber(data.count));
      })
      .catch(() => {
        // No count yet: keep showing 0 instead of a wrong number.
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  // When the real number arrives, climb to it: 0, 1, 2, 4, 6, 8 … slowing down gently at the end.
  useEffect(() => {
    if (target === null) return;
    if (prefersReducedMotion) {
      count.set(target);
      return;
    }
    const controls = animate(count, target, {
      duration: Math.min(MAX_SECONDS, BASE_SECONDS + target * EXTRA_SECONDS_PER_VISITOR),
      ease: [0.45, 0.05, 0.35, 1], // starts gently, speeds up, then eases into the final number
    });
    return () => controls.stop();
  }, [target, count, prefersReducedMotion]);

  return (
    <>
      {/* tabular-nums keeps every digit the same width, so the text doesn't wobble while counting */}
      <motion.span className="tabular-nums">{text}</motion.span> visitors
    </>
  );
}