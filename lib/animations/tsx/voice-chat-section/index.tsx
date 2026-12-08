"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";

// Tweak these

const AUTOPLAY_MS = 10000; // the widget opens and closes by itself until somebody touches it
const SPRING = { type: "spring", stiffness: 240, damping: 26, mass: 0.9 } as const;

const PILL = { width: 172, height: 44, radius: 22 };
const CARD = { width: 232, height: 236, radius: 20 };
const AVATAR_SIZE = 38; // avatars are built at this size, then scaled down inside the pill
const PILL_AVATAR_SCALE = 32 / AVATAR_SIZE;
const PILL_AVATAR_STEP = 24; // distance between avatar centres in the pill (they overlap)
const PILL_VISIBLE_AVATARS = 4;
const GRID_COLUMNS = 4;

const INK = "#18181b";
const MUTED = "#8a8a90";

// The people. Colours draw a simple placeholder avatar, so no photos are needed.

interface Person {
  name: string;
  background: [string, string];
  skin: string;
  hair: string;
  shirt: string;
  isSpeaking?: boolean;
}

const PEOPLE: Person[] = [
  { name: "Maya", background: ["#FFD6A5", "#FF8E7A"], skin: "#FFE3D1", hair: "#3b2a2a", shirt: "#ffffff", isSpeaking: true },
  { name: "Ravi", background: ["#8B7CF6", "#E8534A"], skin: "#E2A57B", hair: "#1f1a1a", shirt: "#2d2a4a" },
  { name: "Lena", background: ["#CBEAF6", "#8CC3DC"], skin: "#F6D5C0", hair: "#6b4a2f", shirt: "#4a5568" },
  { name: "Kai", background: ["#2f2f33", "#0b0b0c"], skin: "#9a9aa2", hair: "#050505", shirt: "#1a1a1d" },
  { name: "Zoe", background: ["#F5A67A", "#ee4ca8"], skin: "#F2C9AE", hair: "#2a1b3d", shirt: "#ffffff" },
  { name: "Omar", background: ["#E4E4E8", "#B4B4BE"], skin: "#C68E6A", hair: "#222222", shirt: "#8a8a94", isSpeaking: true },
  { name: "Ines", background: ["#8CE6CB", "#3FB6A8"], skin: "#F0C7A5", hair: "#5a2d1a", shirt: "#e8534a" },
];

// Where each avatar sits (its centre, measured from the top-left corner of the widget)

function cardCenter(index: number) {
  const column = index % GRID_COLUMNS;
  const row = Math.floor(index / GRID_COLUMNS);
  const columnWidth = (CARD.width - 32) / GRID_COLUMNS;
  return {
    x: 16 + columnWidth / 2 + column * columnWidth,
    y: (row === 0 ? 44 : 108) + AVATAR_SIZE / 2,
  };
}

function pillCenter(index: number) {
  // People beyond the first four hide behind the last visible avatar ("+3").
  const slot = Math.min(index, PILL_VISIBLE_AVATARS - 1);
  return { x: 26 + slot * PILL_AVATAR_STEP, y: PILL.height / 2 };
}

// Small pieces

/** Little equalizer bars. Each bar bounces on its own rhythm. */
const BAR_HEIGHTS = [0.6, 1, 0.7, 0.9];
const BAR_TIMINGS = [
  { duration: 0.7, low: 0.35 },
  { duration: 0.5, low: 0.2 },
  { duration: 0.9, low: 0.4 },
  { duration: 0.6, low: 0.25 },
];

function SoundBars({ height, color, barWidth = 2, gap = 2 }: { height: number; color: string; barWidth?: number; gap?: number }) {
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", height, gap }}>
      {BAR_TIMINGS.map((timing, index) => (
        <motion.span
          key={index}
          style={{ width: barWidth, height: `${BAR_HEIGHTS[index] * 100}%`, borderRadius: barWidth, background: color }}
          animate={{ scaleY: [1, timing.low, 1] }}
          transition={{ duration: timing.duration, repeat: Infinity, ease: "easeInOut", delay: index * 0.08 }}
        />
      ))}
    </span>
  );
}

function Avatar({ person }: { person: Person }) {
  const [top, bottom] = person.background;
  return (
    <span
      style={{
        position: "relative",
        display: "block",
        width: AVATAR_SIZE,
        height: AVATAR_SIZE,
        borderRadius: "50%",
        overflow: "hidden",
        background: `linear-gradient(145deg, ${top}, ${bottom})`,
        boxShadow: "0 0 0 2px #fff, 0 1px 4px rgba(0,0,0,0.16)",
      }}
    >
      {/* A simple head-and-shoulders drawing */}
      <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
        <path d="M4 42c0-10 7-15 16-15s16 5 16 15z" fill={person.shirt} />
        <circle cx="20" cy="17" r="7.2" fill={person.skin} />
        <path d="M12.6 16.6C12.4 11.2 15.8 8.6 20 8.6s7.6 2.6 7.4 8c-2.3-2.8-4.6-3.7-7.4-3.7s-5.1.9-7.4 3.7z" fill={person.hair} />
      </svg>
    </span>
  );
}

/** A box that fades in after a delay when the card opens, and quickly out when it closes. */
function Reveal({
  isOpen,
  delay = 0,
  style,
  children,
}: {
  isOpen: boolean;
  delay?: number;
  style: CSSProperties;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : 6 }}
      transition={isOpen ? { duration: 0.3, delay, ease: "easeOut" } : { duration: 0.12 }}
      style={{ position: "absolute", pointerEvents: isOpen ? "auto" : "none", ...style }}
    >
      {children}
    </motion.div>
  );
}

// The widget

export default function VoiceChatExpand() {
  const [isOpen, setIsOpen] = useState(true);
  const hasBeenTouched = useRef(false); // once true, the demo autoplay stops for good

  // Demo mode: until somebody touches the widget, it opens and closes by itself.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!hasBeenTouched.current) setIsOpen((current) => !current);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, []);

  function setOpenByHand(next: boolean) {
    hasBeenTouched.current = true;
    setIsOpen(next);
  }

  const size = isOpen ? CARD : PILL;

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={{ position: "relative", display: "grid", placeItems: "center", width: 264, height: 264 , scale: 0.9,}}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) setOpenByHand(false);
        }}
      >
        {/* The widget grows and shrinks around its centre. Everything inside is placed from its top-left corner. */}
        <motion.div
          initial={false}
          animate={{ width: size.width, height: size.height, borderRadius: size.radius }}
          transition={SPRING}
          style={{
            position: "relative",
            background: "#fff",
            border: "1px solid rgba(0,0,0,0.07)",
            boxShadow: isOpen
              ? "0 1px 2px rgba(0,0,0,0.04), 0 14px 30px -10px rgba(0,0,0,0.16)"
              : "0 1px 2px rgba(0,0,0,0.04), 0 8px 18px -8px rgba(0,0,0,0.14)",
            transition: "box-shadow 0.3s",
            color: INK,
            fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          }}
        >
          {/* Header: title and close button */}
          <Reveal isOpen={isOpen} delay={0.08} style={{ left: 0, top: 0, width: "100%", height: 32 }}>
            <div
              style={{
                position: "relative",
                height: "100%",
                borderRadius: `${CARD.radius}px ${CARD.radius}px 0 0`,
                background: "#f6f6f5",
                borderBottom: "1px solid rgba(0,0,0,0.05)",
                display: "grid",
                placeItems: "center",
                fontSize: 12,
                fontWeight: 500,
                color: "#6b6b70",
              }}
            >
              Voice Chat
              <button
                type="button"
                aria-label="Close voice chat"
                tabIndex={isOpen ? 0 : -1}
                onClick={() => setOpenByHand(false)}
                className="grid place-items-center rounded-full text-zinc-400 transition-colors hover:bg-black/5 hover:text-zinc-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-400"
                style={{ position: "absolute", right: 8, top: 7, width: 18, height: 18, border: 0, background: "transparent", cursor: "pointer" }}
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          </Reveal>

          {/* Names under the avatars */}
          {PEOPLE.map((person, index) => {
            const center = cardCenter(index);
            return (
              <Reveal
                key={person.name}
                isOpen={isOpen}
                delay={0.14 + index * 0.02}
                style={{
                  left: center.x - 25,
                  top: center.y + AVATAR_SIZE / 2 + 3,
                  width: 50,
                  textAlign: "center",
                  fontSize: 10.5,
                  color: MUTED,
                }}
              >
                {person.name}
              </Reveal>
            );
          })}

          {/* Join button and caption */}
          <Reveal isOpen={isOpen} delay={0.26} style={{ left: 16, top: 172, width: CARD.width - 32, height: 32 }}>
            <motion.button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              whileTap={{ scale: 0.98 }}
              className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
              style={{
                width: "100%",
                height: "100%",
                border: 0,
                borderRadius: 10,
                background: "linear-gradient(180deg, #38383e, #141416)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14), 0 4px 10px rgba(0,0,0,0.18)",
                color: "#fff",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Join Now
            </motion.button>
          </Reveal>
          <Reveal isOpen={isOpen} delay={0.32} style={{ left: 0, top: 212, width: "100%", textAlign: "center", fontSize: 10.5, color: "#a1a1a8" }}>
            Mic will be muted initially.
          </Reveal>

          {/* The avatars: the same ones move from the pill's row into the grid */}
          {PEOPLE.map((person, index) => {
            const target = isOpen ? cardCenter(index) : pillCenter(index);
            const isExtra = index >= PILL_VISIBLE_AVATARS;
            const scale = isOpen ? 1 : isExtra ? 0.6 : PILL_AVATAR_SCALE;
            return (
              <motion.div
                key={person.name}
                initial={false}
                animate={{
                  x: target.x - AVATAR_SIZE / 2,
                  y: target.y - AVATAR_SIZE / 2,
                  scale,
                  opacity: isOpen || !isExtra ? 1 : 0,
                }}
                transition={{ ...SPRING, delay: isOpen ? index * 0.015 : 0 }}
                style={{ position: "absolute", left: 0, top: 0, width: AVATAR_SIZE, height: AVATAR_SIZE, zIndex: index }}
              >
                <Avatar person={person} />
                {person.isSpeaking ? (
                  <motion.span
                    initial={false}
                    animate={{ opacity: isOpen ? 1 : 0, scale: isOpen ? 1 : 0.5 }}
                    transition={{ duration: 0.25, delay: isOpen ? 0.3 : 0 }}
                    style={{
                      position: "absolute",
                      right: -6,
                      top: -6,
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      background: "#fff",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.18)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <SoundBars height={8} barWidth={1.5} gap={1.5} color="#5b5b62" />
                  </motion.span>
                ) : null}
              </motion.div>
            );
          })}

          {/* "+3 v" at the end of the pill */}
          <motion.div
            initial={false}
            animate={{ opacity: isOpen ? 0 : 1 }}
            transition={isOpen ? { duration: 0.1 } : { duration: 0.2, delay: 0.18 }}
            style={{
              position: "absolute",
              left: 118,
              top: 0,
              height: PILL.height,
              display: "flex",
              alignItems: "center",
              gap: 3,
              fontSize: 13,
              color: MUTED,
              pointerEvents: "none",
            }}
          >
            +{PEOPLE.length - PILL_VISIBLE_AVATARS}
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </motion.div>

          {/* The dark sound badge on the pill's corner */}
          <motion.div
            initial={false}
            animate={{ opacity: isOpen ? 0 : 1, scale: isOpen ? 0.4 : 1 }}
            transition={isOpen ? { duration: 0.12 } : { ...SPRING, delay: 0.1 }}
            style={{
              position: "absolute",
              left: -9,
              top: -9,
              zIndex: 20,
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: "linear-gradient(160deg, #3a3a3f, #111113)",
              boxShadow: "0 0 0 2px #fff, 0 3px 8px rgba(0,0,0,0.25)",
              display: "grid",
              placeItems: "center",
              pointerEvents: "none",
            }}
          >
            <SoundBars height={11} color="#fff" />
          </motion.div>

          {/* While it is a pill, the whole thing is one big button */}
          <button
            type="button"
            aria-label="Show voice chat"
            aria-expanded={isOpen}
            tabIndex={isOpen ? -1 : 0}
            onClick={() => setOpenByHand(true)}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 30,
              border: 0,
              borderRadius: "inherit",
              background: "transparent",
              cursor: "pointer",
              pointerEvents: isOpen ? "none" : "auto",
            }}
          />
        </motion.div>
      </div>
    </MotionConfig>
  );
}