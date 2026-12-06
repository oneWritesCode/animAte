"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";

// Tweak these
const AUTOPLAY = true;
const STEP_MS = 1700; // time between automatic changes (full loop is 4 steps = 6800 ms)
const SPRING = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 } as const;
const INK = "#0b0b0b";
const TRACK = "#f4f4f4";

type Plan = "free" | "monthly" | "annual";
const SEQUENCE: Plan[] = ["free", "monthly", "annual", "monthly"];

const WIDTH = 340;
const HEIGHT = 54;
const PAD = 4;
const FREE_W = 118;
const PREMIUM_W = WIDTH - FREE_W - PAD * 3; // right segment
const HALF = (PREMIUM_W - 8) / 2;

export default function PricingPlanSwitch() {
  const [plan, setPlan] = useState<Plan>("free");
  const touched = useRef(false);

  useEffect(() => {
    if (!AUTOPLAY) return;
    let step = 0;
    const id = window.setInterval(() => {
      if (touched.current) return;
      step = (step + 1) % SEQUENCE.length;
      setPlan(SEQUENCE[step]);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, []);

  const choose = (next: Plan) => {
    touched.current = true;
    setPlan(next);
  };

  const premium = plan !== "free";
  const thumb = premium
    ? { left: PAD * 2 + FREE_W, width: PREMIUM_W }
    : { left: PAD, width: FREE_W };
  const inner = plan === "annual" ? HALF + 8 : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid h-full min-h-[200px] w-full min-w-[260px] place-items-center" style={{ background: "transparent" }}>
        <div
          role="radiogroup"
          aria-label="Plan"
          style={{
            position: "relative",
            width: WIDTH,
            height: HEIGHT,
            borderRadius: 999,
            background: TRACK,
            boxShadow: "0 6px 22px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(0,0,0,0.03)",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            userSelect: "none",
          }}
        >
          {/* Black thumb */}
          <motion.div
            initial={false}
            animate={{ left: thumb.left, width: thumb.width }}
            transition={SPRING}
            style={{ position: "absolute", top: PAD, bottom: PAD, borderRadius: 999, background: INK }}
          />

          {/* White inner pill that picks monthly / annual */}
          <motion.div
            initial={false}
            animate={{
              x: premium ? PAD * 2 + FREE_W + 4 + inner : PAD * 2 + FREE_W + 4,
              opacity: premium ? 1 : 0,
              scaleX: premium ? 1 : 0.6,
            }}
            transition={SPRING}
            style={{
              position: "absolute",
              top: PAD + 4,
              bottom: PAD + 4,
              left: 0,
              width: HALF,
              borderRadius: 999,
              background: "transparent",
              boxShadow: `inset 0 0 0 1.5px ${INK}`,
              pointerEvents: "none",
            }}
          />

          {/* Free */}
          <button
            type="button"
            role="radio"
            aria-checked={plan === "free"}
            onClick={() => choose("free")}
            style={{
              position: "absolute",
              left: PAD,
              top: PAD,
              bottom: PAD,
              width: FREE_W,
              borderRadius: 999,
              border: 0,
              background: "transparent",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: 600,
              color: plan === "free" ? "#fff" : INK,
              transition: "color 0.3s",
            }}
          >
            Free
          </button>

          {/* Premium (idle label) */}
          <motion.button
            type="button"
            role="radio"
            aria-checked={premium}
            onClick={() => choose("monthly")}
            initial={false}
            animate={{ opacity: premium ? 0 : 1, y: premium ? -6 : 0 }}
            transition={{ duration: 0.25 }}
            style={{
              position: "absolute",
              left: PAD * 2 + FREE_W,
              top: PAD,
              bottom: PAD,
              width: PREMIUM_W,
              border: 0,
              background: "transparent",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              pointerEvents: premium ? "none" : "auto",
            }}
          >
            <span style={{ fontSize: 15, fontWeight: 600, color: "#9b9b9b" }}>Premium</span>
            <span style={{ fontSize: 9, color: "#bdbdbd", letterSpacing: 0.2 }}>Monthly&nbsp;&nbsp;&nbsp;Annual</span>
          </motion.button>

          {/* Monthly / Annual (shown when premium) */}
          {(["monthly", "annual"] as const).map((p, i) => (
            <motion.button
              key={p}
              type="button"
              role="radio"
              aria-checked={plan === p}
              onClick={() => choose(p)}
              initial={false}
              animate={{ opacity: premium ? 1 : 0, y: premium ? 0 : 6 }}
              transition={{ duration: 0.25, delay: premium ? 0.08 : 0 }}
              style={{
                position: "absolute",
                left: PAD * 2 + FREE_W + 4 + (HALF + 8) * i,
                top: PAD + 4,
                bottom: PAD + 4,
                width: HALF,
                border: 0,
                background: "transparent",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 500,
                color: plan === p ? INK : "#fff",
                pointerEvents: premium ? "auto" : "none",
              }}
            >
              {p === "monthly" ? "Monthly" : "Annual"}
            </motion.button>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}
