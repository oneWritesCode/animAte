"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

/* ========================================================================== */
/*  Sunset scroll, now with a button: click it and the sun sets in 10 seconds.  */
/*  Click again and the day comes back.                                        */
/* ========================================================================== */

// Tweak these
const COLORS = {
  bg: "#FDF5F5",
  soft: "#FDE8E4",
  ink: "#2D1810",
  primary: "#E8534A",
  pink: "#EE4CA8",
  peach: "#F5A67A",
  muted: "#C47870",
};
const DURATION = 4; // seconds for the whole day -> night animation
const LABEL_TO_NIGHT = "night";
const LABEL_TO_DAY = "day";
// Four skies, crossfaded as the animation plays: [top, bottom]
const SKIES: [string, string][] = [
  [COLORS.bg, COLORS.soft], // day
  ["#F7B58C", COLORS.pink], // sunset
  ["#6B2E5E", COLORS.primary], // dusk
  ["#150C2B", "#43204F"], // night
];
const SKY_STOPS = [0, 0.4, 0.72, 1]; // where each sky is fully visible (0 = day, 1 = night)
const SUN_COLORS: [number, number, number][] = [
  [255, 214, 122],
  [245, 166, 122],
  [232, 83, 74],
]; // day, sunset, dusk
const STAR_COUNT = 26;
const STILL_PROGRESS = 0.55; // the still image (slow devices) shows the sun mid-set

/* -------------------------------------------------------------------------- */
/*  1. Small helpers                                                           */
/* -------------------------------------------------------------------------- */

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const mix = (a: number[], b: number[], t: number) =>
  a.map((v, i) => Math.round(v + (b[i] - v) * t));
const easeInOut = (t: number) => t * t * (3 - 2 * t);

// Stars at fixed "random" places, so server and browser draw the same sky
const STARS = Array.from({ length: STAR_COUNT }, (_, i) => {
  const r = (n: number) =>
    (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
  return { x: r(1) * 100, y: r(2) * 52, s: 1 + r(3) * 1.8, d: r(4) * 3 };
});

/* -------------------------------------------------------------------------- */
/*  2. Painting the scene: one small function per part of the picture          */
/*     Each takes progress p (0 = day, 1 = night) and updates one element.     */
/* -------------------------------------------------------------------------- */

type Scene = {
  skies: (HTMLDivElement | null)[];
  sun: HTMLDivElement | null;
  moon: HTMLDivElement | null;
  stars: HTMLDivElement | null;
  hillsNight: SVGSVGElement | null;
  textDay: HTMLDivElement | null;
  textNight: HTMLDivElement | null;
};

/** Cross-fades between the four skies. */
function paintSky(scene: Scene, p: number) {
  const weights = SKY_STOPS.map(() => 0);
  for (let k = 0; k < SKY_STOPS.length - 1; k++) {
    if (p >= SKY_STOPS[k] && p <= SKY_STOPS[k + 1]) {
      const t = (p - SKY_STOPS[k]) / (SKY_STOPS[k + 1] - SKY_STOPS[k]);
      weights[k] = 1 - t;
      weights[k + 1] = t;
    }
  }
  let total = 0;
  scene.skies.forEach((el, k) => {
    if (!el) return;
    total += weights[k];
    el.style.opacity =
      k === 0 ? "1" : String(total > 0 ? weights[k] / total : 0);
  });
}

/** The sun slides down, grows and turns red, then disappears behind the hills. */
function paintSun(scene: Scene, p: number, w: number, h: number, size: number) {
  const el = scene.sun;
  if (!el) return;
  const set = smooth(0, 0.78, p);
  const x = w * (0.3 + set * 0.36);
  const y = h * (0.2 + set * 0.7);
  const color =
    p < 0.4
      ? mix(SUN_COLORS[0], SUN_COLORS[1], p / 0.4)
      : mix(SUN_COLORS[1], SUN_COLORS[2], clamp((p - 0.4) / 0.35));
  el.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0) scale(${1 + set * 0.35})`;
  el.style.background = `radial-gradient(circle, rgb(${color.join(",")}) 0 52%, rgba(${color.join(",")},0.35) 53%, rgba(${color.join(",")},0) 72%)`;
  el.style.opacity = String(1 - smooth(0.78, 0.92, p));
}

/** The moon fades in and climbs a little. */
function paintMoon(scene: Scene, p: number, w: number, h: number) {
  const el = scene.moon;
  if (!el) return;
  const rise = smooth(0.62, 1, p);
  el.style.transform = `translate3d(${w * 0.7}px, ${h * (0.34 - rise * 0.14)}px, 0)`;
  el.style.opacity = String(smooth(0.66, 0.92, p));
}

/** Stars, dark hills and white headline fade in; the day headline fades out. */
function paintNightLayers(scene: Scene, p: number) {
  if (scene.stars) scene.stars.style.opacity = String(smooth(0.58, 0.92, p));
  if (scene.hillsNight)
    scene.hillsNight.style.opacity = String(smooth(0.35, 0.85, p));
  if (scene.textNight)
    scene.textNight.style.opacity = String(smooth(0.5, 0.75, p));
  if (scene.textDay)
    scene.textDay.style.opacity = String(1 - smooth(0.5, 0.75, p));
}

/** Draws the whole scene for one moment of the animation. */
function paintScene(scene: Scene, p: number, w: number, h: number) {
  const sunSize = Math.min(w, h * 1.1) * 0.24;
  paintSky(scene, p);
  paintSun(scene, p, w, h, sunSize);
  paintMoon(scene, p, w, h);
  paintNightLayers(scene, p);
}

/* -------------------------------------------------------------------------- */
/*  3. The player: runs progress from where it is now to the goal in 10 s      */
/* -------------------------------------------------------------------------- */

/**
 * Moves progress toward `goal` (0 = day, 1 = night) and calls `paint` on every frame.
 * Reversing half way plays back only the distance left, so a full trip always takes DURATION.
 */
function usePlayer(
  goal: 0 | 1,
  paint: (p: number) => void,
  live: boolean,
  active: boolean,
  onSlow: () => void,
) {
  const progress = useRef(0);

  useEffect(() => {
    if (!live) {
      progress.current = goal ? 1 : STILL_PROGRESS; // still image: jump straight there
      paint(progress.current);
      return;
    }
    if (!active) {
      paint(progress.current); // off screen or tab hidden: keep the picture, stop the loop
      return;
    }

    const from = progress.current;
    const seconds = DURATION * Math.abs(goal - from);
    const startedAt = performance.now();
    const guard = makeFrameGuard(onSlow);
    let last = startedAt;
    let raf = 0;

    const frame = (now: number) => {
      guard(now - last);
      last = now;
      const t = seconds > 0 ? clamp((now - startedAt) / 1000 / seconds) : 1;
      progress.current = from + (goal - from) * easeInOut(t);
      paint(progress.current);
      if (t < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [goal, paint, live, active, onSlow]);
}

/* -------------------------------------------------------------------------- */
/*  4. Performance guard (the same in every effect)                            */
/*  - Weak device, reduced motion or a low frame rate: a still image is shown  */
/*  - The loop sleeps while the effect is off screen or the tab is hidden      */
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

/* -------------------------------------------------------------------------- */
/*  5. Small pieces of the page                                                */
/* -------------------------------------------------------------------------- */

/** The headline. It is drawn twice (dark for day, white for night) and the two cross-fade. */
function Headline({
  ink,
  accent,
  sub,
  fontSize,
  innerRef,
  opacity,
}: {
  ink: string;
  accent: string;
  sub: string;
  fontSize: number;
  opacity: number;
  innerRef: (el: HTMLDivElement | null) => void;
}) {
  return (
    <div
      ref={innerRef}
      style={{
        position: "absolute",
        inset: 0,
        padding: "64px 9% 0",
        fontFamily: "inherit",
        opacity,
        willChange: "opacity",
      }}
    >
      <h2
        style={{
          margin: 0,
          fontSize,
          lineHeight: 1.02,
          fontWeight: 700,
          letterSpacing: "-0.03em",
          color: ink,
        }}
      >
        Day turns
        <br />
        <span style={{ color: accent }}>to night.</span>
      </h2>
      <p
        style={{
          margin: `${fontSize * 0.2}px 0 0`,
          fontSize: fontSize * 0.3,
          color: sub,
        }}
      >
        Press the button. The sun sets in {DURATION} seconds.
      </p>
    </div>
  );
}

/** The button at the top of the page. */
function SunButton({
  night,
  onClick,
}: {
  night: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        position: "absolute",
        top: 14,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 2,
        padding: "9px 18px",
        border: "1px solid rgba(255,255,255,0.7)",
        borderRadius: 999,
        background: "rgba(255,255,255,0.88)",
        color: COLORS.ink,
        fontFamily: "inherit",
        fontSize: 13,
        fontWeight: 600,
        whiteSpace: "nowrap",
        cursor: "pointer",
        boxShadow: "0 6px 18px -8px rgba(45,24,16,0.5)",
      }}
    >
      {night ? LABEL_TO_DAY : LABEL_TO_NIGHT}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. The page                                                                */
/* -------------------------------------------------------------------------- */

export default function SunsetScrollNight({ mode = "auto" }: { mode?: Mode }) {
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene>({
    skies: [],
    sun: null,
    moon: null,
    stars: null,
    hillsNight: null,
    textDay: null,
    textNight: null,
  });
  const [night, setNight] = useState(false); // false = heading to day, true = heading to night
  const { live, active, fallBack } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);

  const paint = useCallback(
    (p: number) => paintScene(scene.current, p, w, h),
    [w, h],
  );
  usePlayer(night ? 1 : 0, paint, live, active, fallBack);

  const fontSize = Math.max(24, Math.min(w * 0.14, 76));
  const sunSize = Math.min(w, h * 1.1) * 0.24;

  return (
    <div
      ref={box}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: COLORS.bg,
      }}
    >
      {SKIES.map(([top, bottom], k) => (
        <div
          key={k}
          ref={(el) => {
            scene.current.skies[k] = el;
          }}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, ${top}, ${bottom})`,
            opacity: k === 0 ? 1 : 0,
            willChange: "opacity",
          }}
        />
      ))}

      <div
        ref={(el) => {
          scene.current.stars = el;
        }}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, opacity: 0 }}
      >
        {STARS.map((s, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.s,
              height: s.s,
              borderRadius: "50%",
              background: "#FFF4E6",
              animation: live
                ? `sunsetTwinkle 2.6s ${s.d}s ease-in-out infinite`
                : undefined,
            }}
          />
        ))}
      </div>

      <div
        ref={(el) => {
          scene.current.sun = el;
        }}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: sunSize,
          height: sunSize,
          borderRadius: "50%",
          willChange: "transform, opacity",
        }}
      />
      <div
        ref={(el) => {
          scene.current.moon = el;
        }}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: sunSize * 0.5,
          height: sunSize * 0.5,
          borderRadius: "50%",
          background: "#FFF4E6",
          boxShadow: `inset -${sunSize * 0.1}px -${sunSize * 0.04}px 0 rgba(210,190,220,0.6), 0 0 ${sunSize * 0.4}px rgba(255,244,230,0.35)`,
          opacity: 0,
          willChange: "transform, opacity",
        }}
      />

      {/* day hills, then night hills on top (they fade in), both in front of the sun */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          width: "100%",
          height: "34%",
        }}
      >
        <path
          d="M0 40V22Q18 8 38 20T76 16Q90 12 100 20V40Z"
          fill={COLORS.peach}
        />
        <path d="M0 40V30Q24 18 50 29T100 26V40Z" fill={COLORS.primary} />
      </svg>
      <svg
        ref={(el) => {
          scene.current.hillsNight = el;
        }}
        aria-hidden="true"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          width: "100%",
          height: "34%",
          opacity: 0,
          willChange: "opacity",
        }}
      >
        <path d="M0 40V22Q18 8 38 20T76 16Q90 12 100 20V40Z" fill="#2A1238" />
        <path d="M0 40V30Q24 18 50 29T100 26V40Z" fill="#12091F" />
      </svg>

      <Headline
        ink={COLORS.ink}
        accent={COLORS.pink}
        sub={COLORS.muted}
        fontSize={fontSize}
        opacity={1}
        innerRef={(el) => {
          scene.current.textDay = el;
        }}
      />
      <Headline
        ink="#FFFFFF"
        accent="#FFC9A8"
        sub="rgba(255,255,255,0.8)"
        fontSize={fontSize}
        opacity={0}
        innerRef={(el) => {
          scene.current.textNight = el;
        }}
      />

      <SunButton night={night} onClick={() => setNight((value) => !value)} />
      <style>{`@keyframes sunsetTwinkle{0%,100%{opacity:.25}50%{opacity:1}}`}</style>
    </div>
  );
}
