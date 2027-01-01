"use client";

import { motion, useReducedMotion } from "framer-motion";

const TEXT = "Motion makes every idea easier to follow";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1, repeat: Infinity, repeatDelay: 2 } },
};

const word = {
  hidden: { opacity: 0, y: 18, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function WordStaggerReveal({ text = TEXT }: { text?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.p
      key={text}
      className="max-w-xs text-center text-2xl font-semibold leading-tight tracking-tight"
      style={{ color: "#2D1810" }}
      variants={container}
      initial={reduceMotion ? "show" : "hidden"}
      whileInView="show"
      viewport={{ once: false, amount: 0.6 }}
    >
      {text.split(" ").map((part, index) => (
        <motion.span key={`${part}-${index}`} variants={word} className="mr-[0.25em] inline-block">
          {part}
        </motion.span>
      ))}
    </motion.p>
  );
}
