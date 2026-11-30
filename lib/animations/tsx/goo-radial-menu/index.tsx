"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";

// A round + button that squirts four gooey bubbles outward. The + turns into an ×.

// Tiny inline icons (same shapes as lucide), so the snippet has no icon dependency.
type IconProps = { size?: number; strokeWidth?: number; "aria-hidden"?: boolean | "true" | "false" };
const makeIcon = (shapes: ReactNode) =>
  function Glyph({ size = 24, strokeWidth = 2, ...rest }: IconProps) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...rest}>
        {shapes}
      </svg>
    );
  };
const ICON_SHAPES = {
  Plus: <path d="M5 12h14M12 5v14" />,
  Send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  Share2: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" /></>,
  Heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  MessageCircle: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  ImageIcon: <><rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></>,
  Mic: <><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" /></>,
  Home: <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></>,
  Search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  Bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>,
  User: <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
};
const Bell = makeIcon(ICON_SHAPES.Bell);
const Home = makeIcon(ICON_SHAPES.Home);
const Plus = makeIcon(ICON_SHAPES.Plus);
const Search = makeIcon(ICON_SHAPES.Search);
const User = makeIcon(ICON_SHAPES.User);

// Tweak these
const AUTOPLAY_MS = 7000; // opens and closes by itself until somebody touches it
const GOO_STRENGTH = 8;
const MAIN_SIZE = 56;
const ITEM_SIZE = 46;
const RADIUS = 78;
const STAGGER = 0.05;
const SPRING = { type: "spring", stiffness: 200, damping: 17, mass: 0.8 } as const;
const CLOSE_SPRING = { type: "spring", stiffness: 320, damping: 30, mass: 0.7 } as const;

const ITEMS = [
  { label: "Home", Icon: Home, angle: 180 },
  { label: "Search", Icon: Search, angle: 240 },
  { label: "Alerts", Icon: Bell, angle: 300 },
  { label: "Profile", Icon: User, angle: 360 },
];

export default function GooRadialMenu() {
  const filterId = useId().replace(/:/g, "");
  const [isOpen, setIsOpen] = useState(false);
  const hasBeenTouched = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!hasBeenTouched.current) setIsOpen((open) => !open);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, []);

  const place = (angle: number) => {
    const radians = (angle * Math.PI) / 180;
    return { x: Math.cos(radians) * RADIUS, y: Math.sin(radians) * RADIUS };
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={GOO_STRENGTH} result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
        <div className="relative" style={{ width: MAIN_SIZE, height: MAIN_SIZE, marginTop: 40 }}>
          {/* The goo layer: plain white circles that melt into each other */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ filter: `url(#${filterId}) drop-shadow(0 8px 16px rgba(0,0,0,0.08))` }}
          >
            <div className="absolute inset-0 rounded-full bg-black" />
            {ITEMS.map(({ label, angle }, index) => {
              const target = place(angle);
              return (
                <motion.div
                  key={label}
                  className="absolute rounded-full bg-black"
                  style={{
                    width: ITEM_SIZE,
                    height: ITEM_SIZE,
                    left: (MAIN_SIZE - ITEM_SIZE) / 2,
                    top: (MAIN_SIZE - ITEM_SIZE) / 2,
                  }}
                  initial={false}
                  animate={{ x: isOpen ? target.x : 0, y: isOpen ? target.y : 0, scale: isOpen ? 1 : 0.7 }}
                  transition={{ ...(isOpen ? SPRING : CLOSE_SPRING), delay: (isOpen ? index : ITEMS.length - 1 - index) * STAGGER }}
                />
              );
            })}
          </div>

          {/* Icons and buttons sit above the goo, so they stay sharp */}
          {ITEMS.map(({ label, Icon, angle }, index) => {
            const target = place(angle);
            return (
              <motion.button
                key={label}
                type="button"
                aria-label={label}
                tabIndex={isOpen ? 0 : -1}
                onClick={() => (hasBeenTouched.current = true)}
                className="absolute flex items-center justify-center rounded-full text-white outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
                style={{
                  width: ITEM_SIZE,
                  height: ITEM_SIZE,
                  left: (MAIN_SIZE - ITEM_SIZE) / 2,
                  top: (MAIN_SIZE - ITEM_SIZE) / 2,
                  pointerEvents: isOpen ? "auto" : "none",
                }}
                initial={false}
                animate={{ x: isOpen ? target.x : 0, y: isOpen ? target.y : 0, opacity: isOpen ? 1 : 0, scale: isOpen ? 1 : 0.7 }}
                transition={{ ...(isOpen ? SPRING : CLOSE_SPRING), delay: (isOpen ? index : ITEMS.length - 1 - index) * STAGGER }}
                whileHover={{ scale: 1.1 }}
              >
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              </motion.button>
            );
          })}

          <motion.button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => {
              hasBeenTouched.current = true;
              setIsOpen((open) => !open);
            }}
            className="absolute inset-0 flex items-center justify-center rounded-full text-white outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
            animate={{ rotate: isOpen ? 135 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 40 }}
            whileTap={{ scale: 0.92 }}
          >
            <Plus size={26} strokeWidth={1.8} aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </MotionConfig>
  );
}