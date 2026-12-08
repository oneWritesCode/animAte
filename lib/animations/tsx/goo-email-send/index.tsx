"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";

// An email field whose send button peels off the end of the field like a drop of goo.

// Tiny inline icons (same shapes as lucide), so the snippet has no icon dependency.
type IconProps = {
  size?: number;
  strokeWidth?: number;
  "aria-hidden"?: boolean | "true" | "false";
};
const makeIcon = (shapes: ReactNode) =>
  function Glyph({ size = 24, strokeWidth = 2, ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...rest}
      >
        {shapes}
      </svg>
    );
  };
const ICON_SHAPES = {
  Plus: <path d="M5 12h14M12 5v14" />,
  Send: (
    <>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </>
  ),
};
const Send = makeIcon(ICON_SHAPES.Send);

// Tweak these
const AUTOPLAY_MS = 6000; // peels off and merges back by itself until somebody touches it
const GOO_STRENGTH = 8;
const FIELD = { width: 190, height: 46 };
const BUTTON_SIZE = 46;
const GAP = 14; // distance between field and button once separated
const SPRING = {
  type: "spring",
  stiffness: 170,
  damping: 19,
  mass: 0.9,
} as const;
const PLACEHOLDER = "your email";

export default function GooEmailSend() {
  const filterId = useId().replace(/:/g, "");
  const [isSeparated, setIsSeparated] = useState(false);
  const hasBeenTouched = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!hasBeenTouched.current) setIsSeparated((value) => !value);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, []);

  const total = FIELD.width + GAP + BUTTON_SIZE;
  // Resting: the button sits inside the end of the field. Separated: it sits beyond it.
  const mergedX = FIELD.width - BUTTON_SIZE;
  const separatedX = FIELD.width + GAP;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center scale-85">
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <filter
              id={filterId}
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={GOO_STRENGTH}
                result="blur"
              />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>
        <div
          className="relative"
          style={{ width: total, height: FIELD.height }}
        >
          <div
            className="absolute"
            style={{
              filter: `url(#${filterId}) drop-shadow(0 8px 18px rgba(0,0,0,0.1))`,
            }}
          >
            <motion.div
              className="absolute left-0 top-0 bg-black"
              style={{ height: FIELD.height, borderRadius: FIELD.height / 2 }}
              initial={false}
              animate={{ width: isSeparated ? FIELD.width : FIELD.width }}
            />
            <motion.div
              className="absolute top-0 rounded-full bg-black"
              style={{ width: BUTTON_SIZE, height: BUTTON_SIZE, left: 0 }}
              initial={false}
              animate={{
                x: isSeparated ? separatedX : mergedX,
                scale: isSeparated ? 1 : 0.96,
              }}
              transition={SPRING}
            />
          </div>

          <input
            type="email"
            placeholder={PLACEHOLDER}
            aria-label="Email address"
            onFocus={() => {
              hasBeenTouched.current = true;
              setIsSeparated(true);
            }}
            onBlur={() => setIsSeparated(false)}
            className="absolute left-0 top-0 bg-transparent pl-5  text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
            style={{ width: FIELD.width, height: FIELD.height }}
          />

          <motion.button
            type="button"
            aria-label="Send"
            tabIndex={isSeparated ? 0 : -1}
            onClick={() => (hasBeenTouched.current = true)}
            className="absolute top-0 flex items-center justify-center rounded-full text-zinc-100 border border-white/60 outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
            style={{ width: BUTTON_SIZE, height: BUTTON_SIZE, left: 0 }}
            initial={false}
            animate={{
              x: isSeparated ? separatedX : mergedX,
              rotate: isSeparated ? 0 : -45,
            }}
            transition={SPRING}
            whileTap={{ scale: 0.92 }}
          >
            <Send size={18} strokeWidth={1.8} aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </MotionConfig>
  );
}
