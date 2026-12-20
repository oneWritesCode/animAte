"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type RefObject,
} from "react";

// Tweak these
const COLORS = {
  bg: "#FDF5F5",
  soft: "#FDE8E4",
  paper: "#FFFBF7",
  ink: "#2D1810",
  primary: "#E8534A",
  pink: "#EE4CA8",
  peach: "#F5A67A",
  muted: "#C47870",
};
// Each leaf has a front (right page) and a back (left page after it turns).
const LEAVES = [
  {
    front: {
      kicker: "Chapter 1",
      title: "Make it move.",
      body: "Landing pages that feel alive.",
      tone: COLORS.pink,
    },
    back: {
      kicker: "01",
      title: "Pick",
      body: "Browse the library.",
      tone: COLORS.primary,
    },
  },
  {
    front: {
      kicker: "Chapter 2",
      title: "Copy the code.",
      body: "One file, no setup.",
      tone: COLORS.primary,
    },
    back: {
      kicker: "02",
      title: "Paste",
      body: "Drop it in your project.",
      tone: COLORS.peach,
    },
  },
  {
    front: {
      kicker: "Chapter 3",
      title: "Ship it.",
      body: "Fast on every device.",
      tone: COLORS.pink,
    },
    back: {
      kicker: "03",
      title: "Smile",
      body: "Users notice the polish.",
      tone: COLORS.primary,
    },
  },
];
const START_PAGE = {
  kicker: "Contents",
  title: "Inside",
  body: "01 Pick   02 Paste   03 Smile",
  tone: COLORS.peach,
};
const END_PAGE = {
  kicker: "The end",
  title: "Thanks!",
  body: "Free and open source.",
  tone: COLORS.primary,
};
const PERSPECTIVE = 1900; // px, lower = stronger 3D
const HOLD = [0.2, 0.8]; // part of each scroll step spent turning (the rest the page rests)
const STILL_TURN = 0.55; // how far the first page is turned in the still image

/* -------------------------------------------------------------------------- */
/*  Performance guard (the same in every effect)                               */
/*  - Weak device, reduced motion or a low frame rate: a still image is shown   */
/*  - The loop sleeps while the effect is off screen or the tab is hidden       */
/* -------------------------------------------------------------------------- */
const PROBE_MS = 700; // length of the first frame-rate test
const MIN_PROBE_FPS = 45; // measured fps needed to start the live effect
const MIN_LIVE_FPS = 30; // under this for ~1.5 s while running -> back to the still image

type Mode = "auto" | "live" | "still";

function useLiveMode(ref: RefObject<HTMLElement | null>, mode: Mode) {
  const [probeOk, setProbeOk] = useState(false);
  const [fellBack, setFellBack] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    if (mode !== "auto") return;
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const weak =
      (nav.deviceMemory ?? 8) < 4 ||
      (nav.hardwareConcurrency ?? 8) < 4 ||
      nav.connection?.saveData === true;
    if (reduced || weak) return;

    let raf = 0;
    let retry = 0;
    let stopped = false;
    let attempts = 0;
    const probe = () => {
      let frames = 0;
      let first = 0;
      const tick = (t: number) => {
        if (stopped) return;
        if (!first) first = t;
        frames += 1;
        if (t - first < PROBE_MS) {
          raf = requestAnimationFrame(tick);
          return;
        }
        const fps = ((frames - 1) * 1000) / (t - first);
        if (fps >= MIN_PROBE_FPS) setProbeOk(true);
        else if (++attempts < 3) retry = window.setTimeout(probe, 1500);
      };
      raf = requestAnimationFrame(tick);
    };
    probe();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(retry);
    };
  }, [mode]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    const onChange = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  const live = mode === "live" || (mode === "auto" && probeOk && !fellBack);
  const fallBack = useCallback(() => setFellBack(true), []);
  return { live, active: live && onScreen && tabVisible, fallBack };
}

/** Call once per frame with the milliseconds since the last frame. */
function makeFrameGuard(onSlow: () => void) {
  let slow = 0;
  return (dt: number) => {
    if (dt > 500) return; // tab was asleep, not a slow device
    slow = dt > 1000 / MIN_LIVE_FPS ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 45) onSlow();
  };
}

/** Size of the box in CSS pixels (updates on resize). */
function useBoxSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
/**
 * Where the effect is, from 0 to 1.
 * - "auto": plays on its own (back and forth), perfect for a preview
 * - "window": follows the page scroll, perfect for a real landing page
 * - or pass a `progress` number yourself (for example from a scroll library)
 */
type Drive = "auto" | "window";
const AUTO_SECONDS = 9; // one full back-and-forth in "auto"

function currentProgress(
  drive: Drive,
  controlled: number | undefined,
  now: number,
) {
  if (controlled !== undefined) return Math.min(1, Math.max(0, controlled));
  if (drive === "window") {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }
  return 0.5 - 0.5 * Math.cos((now / 1000 / AUTO_SECONDS) * Math.PI * 2);
}
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Face = { kicker: string; title: string; body: string; tone: string };
type Props = { mode?: Mode; drive?: Drive; progress?: number };

export default function BookFlipScroll({
  mode = "auto",
  drive = "auto",
  progress,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const leaves = useRef<(HTMLDivElement | null)[]>([]);
  const shades = useRef<(HTMLDivElement | null)[][]>([]);
  const controlled = useRef(progress);
  const { live, active, fallBack } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);

  useEffect(() => {
    controlled.current = progress;
  }, [progress]);

  useEffect(() => {
    if (!w || !h) return;
    const count = LEAVES.length;
    const apply = (p: number) => {
      const f = clamp(p) * count;
      const turning = Math.min(Math.floor(f), count - 1);
      const frac = f - turning;
      leaves.current.forEach((el, i) => {
        if (!el) return;
        const turn =
          i < turning ? 1 : i > turning ? 0 : smooth(HOLD[0], HOLD[1], frac);
        el.style.transform = `rotateY(${(-turn * 180).toFixed(2)}deg)`;
        el.style.zIndex = String(turn > 0.5 ? i + 1 : count - i);
        const shade = Math.sin(turn * Math.PI) * 0.45;
        shades.current[i]?.forEach(
          (s) => s && (s.style.opacity = shade.toFixed(3)),
        );
      });
    };
    if (!live) {
      apply((STILL_TURN * 0.62) / count);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let latest = currentProgress(drive, controlled.current, last);
    const guard = makeFrameGuard(fallBack);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      guard(now - last);
      last = now;
      latest = currentProgress(drive, controlled.current, now);
      apply(latest);
    };
    if (active) raf = requestAnimationFrame(frame);
    else apply(latest);
    return () => cancelAnimationFrame(raf);
  }, [w, h, live, active, fallBack, drive]);

  const bw = w * 0.92;
  const bh = Math.min(h * 0.86, bw * 0.74);
  const pw = bw / 2;
  const unit = Math.max(10, Math.min(pw * 0.1, 30));

  const page = (face: Face, side: "left" | "right") => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        padding: `${unit * 1.4}px ${unit * 1.2}px`,
        background: COLORS.paper,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: unit * 0.5,
        fontFamily: "inherit",
        borderRadius:
          side === "right" ? "2px 10px 10px 2px" : "10px 2px 2px 10px",
      }}
    >
      <span
        style={{
          fontSize: unit * 0.55,
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: COLORS.muted,
        }}
      >
        {face.kicker}
      </span>
      <h3
        style={{
          margin: 0,
          fontSize: unit * 1.7,
          lineHeight: 1.05,
          fontWeight: 700,
          letterSpacing: "-0.03em",
          color: COLORS.ink,
        }}
      >
        <span style={{ color: face.tone }}>{face.title}</span>
      </h3>
      <p
        style={{
          margin: 0,
          fontSize: unit * 0.62,
          lineHeight: 1.4,
          color: COLORS.muted,
        }}
      >
        {face.body}
      </p>
      <div
        style={{
          marginTop: unit * 0.4,
          height: unit * 0.28,
          width: "42%",
          borderRadius: 99,
          background: face.tone,
          opacity: 0.8,
        }}
      />
    </div>
  );
  const shade = (
    ref: (el: HTMLDivElement | null) => void,
    side: "left" | "right",
  ) => (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        opacity: 0,
        pointerEvents: "none",
        borderRadius: 10,
        background:
          side === "right"
            ? "linear-gradient(90deg, rgba(45,24,16,0.55), rgba(45,24,16,0) 70%)"
            : "linear-gradient(270deg, rgba(45,24,16,0.55), rgba(45,24,16,0) 70%)",
      }}
    />
  );

  return (
    <div
      ref={box}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.soft})`,
        perspective: PERSPECTIVE,
        touchAction: "pan-y",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: (w - bw) / 2,
          top: (h - bh) / 2,
          width: bw,
          height: bh,
          filter: "drop-shadow(0 18px 24px rgba(45,24,16,0.22))",
        }}
      >
        {/* pages that are always there */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: pw,
            height: bh,
          }}
        >
          {page(START_PAGE, "left")}
        </div>
        <div
          style={{
            position: "absolute",
            left: pw,
            top: 0,
            width: pw,
            height: bh,
          }}
        >
          {page(END_PAGE, "right")}
        </div>
        {/* the turning leaves */}
        {LEAVES.map((leaf, i) => (
          <div
            key={i}
            ref={(el) => {
              leaves.current[i] = el;
            }}
            style={{
              position: "absolute",
              left: pw,
              top: 0,
              width: pw,
              height: bh,
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
              willChange: "transform",
              zIndex: LEAVES.length - i,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              {page(leaf.front, "right")}
              {shade((el) => {
                (shades.current[i] ??= [])[0] = el;
              }, "right")}
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              {page(leaf.back, "left")}
              {shade((el) => {
                (shades.current[i] ??= [])[1] = el;
              }, "left")}
            </div>
          </div>
        ))}
        {/* the spine */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: pw - 2,
            top: 0,
            width: 4,
            height: bh,
            zIndex: 20,
            background:
              "linear-gradient(90deg, rgba(45,24,16,0), rgba(45,24,16,0.28), rgba(45,24,16,0))",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
}
