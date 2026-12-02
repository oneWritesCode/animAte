"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { TextPlugin } from "gsap/TextPlugin";
import { CORAL, PEACH } from "./theme";

gsap.registerPlugin(TextPlugin);

/** GSAP: three rings, spinning against each other. */
export function MiniOrbit() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".mini-ring").forEach((ring, index) => {
        gsap.to(ring, {
          rotation: index % 2 ? -360 : 360,
          duration: 2 + index * 1.4,
          repeat: -1,
          ease: "none",
        });
      });
    }, rootRef);
    return () => context.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative size-14">
      {[24, 40, 56].map((size, index) => (
        <div
          key={size}
          className="mini-ring absolute inset-0 m-auto rounded-full border border-dashed border-black/20"
          style={{ width: size, height: size }}
        >
          <span
            className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full"
            style={{
              background: index === 1 ? PEACH : CORAL,
              boxShadow: `0 0 8px ${index === 1 ? PEACH : CORAL}`,
            }}
          />
        </div>
      ))}
    </div>
  );
}

/** GSAP TextPlugin: types a word, deletes it, types again. */
export function MiniTypewriter() {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = textRef.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.to(element, {
        duration: 1.4,
        text: "animate",
        ease: "none",
        repeat: -1,
        yoyo: true,
        repeatDelay: 0.7,
      });
    });
    return () => context.revert();
  }, []);

  return (
    <span className="font-mono text-sm font-semibold">
      <span ref={textRef}>animate</span>
      <motion.span
        className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5"
        // The caret colour was a class name before; as a style it actually shows up.
        style={{ background: CORAL }}
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.9, repeat: Infinity }}
      />
    </span>
  );
}
