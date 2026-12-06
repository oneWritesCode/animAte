"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

// Tweak these
const AUTOPLAY = true;
const SPRING = { type: "spring", stiffness: 420, damping: 32 } as const;
const HEIGHT = 52;

type Mode = "idle" | "play" | "pause";
// idle = icon only, play = "Play" label, pause = "Pause" label. Full loop 6600 ms.
const TIMELINE: { mode: Mode; hold: number }[] = [
  { mode: "idle", hold: 1100 },
  { mode: "play", hold: 1700 },
  { mode: "pause", hold: 2200 },
  { mode: "idle", hold: 1600 },
];
const WIDTH: Record<Mode, number> = { idle: 132, play: 132, pause: 128 };

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M7 4.5v15l12-7.5z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <path d="M9 5v14M15 5v14" />
    </svg>
  );
}

export default function GlassPlayPausePill() {
  const [mode, setMode] = useState<Mode>("idle");
  const touched = useRef(false);

  useEffect(() => {
    if (!AUTOPLAY) return;
    let step = 0;
    let timer: number;
    const tick = () => {
      if (touched.current) return;
      step = (step + 1) % TIMELINE.length;
      setMode(TIMELINE[step].mode);
      timer = window.setTimeout(tick, TIMELINE[step].hold);
    };
    timer = window.setTimeout(tick, TIMELINE[0].hold);
    return () => window.clearTimeout(timer);
  }, []);

  const onClick = () => {
    touched.current = true;
    setMode((m) => (m === "pause" ? "play" : "pause"));
  };

  const label = mode === "idle" ? null : mode === "play" ? "Play" : "Pause";

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid h-full min-h-[200px] w-full min-w-[260px] place-items-center" style={{ background: "transparent" }}>
        <motion.button
          type="button"
          onClick={onClick}
          aria-label={mode === "pause" ? "Pause" : "Play"}
          initial={false}
          animate={{ width: WIDTH[mode], scale: mode === "idle" ? 0.97 : 1 }}
          whileTap={{ scale: 0.94 }}
          transition={SPRING}
          style={{
            height: HEIGHT,
            borderRadius: 999,
            border: "1px solid #7ea3e6",
            background:
              "radial-gradient(120% 140% at 20% 0%, #ffffff 0%, rgba(255,255,255,0) 55%), linear-gradient(120deg, #f6f9ff 0%, #dce8fa 55%, #eef4fe 100%)",
            boxShadow: "inset 0 1px 6px rgba(255,255,255,0.9), 0 8px 22px rgba(90,130,210,0.16)",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: 14,
            paddingLeft: 22,
            overflow: "hidden",
            cursor: "pointer",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            fontSize: 20,
            color: "#111",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ position: "relative", width: 18, height: 18, flex: "none" }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={mode === "pause" ? "pause" : "play"}
                initial={{ opacity: 0, rotate: -40, scale: 0.4 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 40, scale: 0.4 }}
                transition={{ duration: 0.24 }}
                style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}
              >
                {mode === "pause" ? <PauseIcon /> : <PlayIcon />}
              </motion.span>
            </AnimatePresence>
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            {label && (
              <motion.span
                key={label}
                initial={{ opacity: 0, x: 14, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.3 }}
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </MotionConfig>
  );
}
