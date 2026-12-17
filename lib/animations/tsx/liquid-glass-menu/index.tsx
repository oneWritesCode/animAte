"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

/* ========================================================================== */
/*  LIQUID GLASS                                                               */
/*  Part 1 is the glass itself: copy it into your project and use it anywhere. */
/*  Part 2 is a demo scene with moving colour, so you can watch it bend.       */
/*  Part 3 is the page that puts them together.                                */
/* ========================================================================== */

/* -------------------------------------------------------------------------- */
/*  PART 1 - <LiquidGlass />  (copy this part)                                 */
/* -------------------------------------------------------------------------- */

type LiquidGlassProps = {
  /** Where the glass sits inside the scene, in px (top-left corner). */
  x: number;
  y: number;
  width: number;
  height: number;
  /** The picture the glass looks through. Pass the same thing you render behind it. */
  scene: ReactNode;
  /** Size of that scene in px. */
  sceneWidth: number;
  sceneHeight: number;
  /** Corner radius in px. Default: a full pill. */
  radius?: number;
  /** How strongly the edges bend what is behind them. */
  bend?: number;
  /** Width of the bending edge, 0..1 of the glass's half height. */
  bezel?: number;
  /** How much the glass enlarges what is behind it. */
  magnify?: number;
  /** Your content (menu links, a card, anything). */
  children?: ReactNode;
  style?: CSSProperties;
};

/**
 * How it works:
 * 1. A small "bend map" image says which way each edge pixel should push what it shows.
 * 2. An SVG filter (feDisplacementMap) uses that map to bend a copy of the scene.
 * 3. The copy is placed so it lines up exactly with the real scene underneath.
 * 4. A light tint, a bright rim and a soft shadow on top make it read as glass.
 */
function LiquidGlass({
  x, y, width, height, scene, sceneWidth, sceneHeight,
  radius = height / 2, bend = 22, bezel = 0.85, magnify = 1.1, children, style,
}: LiquidGlassProps) {
  const filterId = `liquid-glass-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const bendMap = useMemo(
    () => (typeof document === "undefined" ? "" : makeBendMap(width, height, radius, bezel)),
    [width, height, radius, bezel],
  );

  return (
    <>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <filter id={filterId} x="0" y="0" width={width} height={height} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          {bendMap ? <feImage href={bendMap} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="map" /> : null}
          <feDisplacementMap in="SourceGraphic" in2="map" scale={bend} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div
        style={{
          position: "absolute", left: x, top: y, width, height, borderRadius: radius, overflow: "hidden",
          boxShadow: "0 12px 32px -10px rgba(45,24,16,0.45), inset 0 0 0 1px rgba(255,255,255,0.55), inset 0 1.5px 0 rgba(255,255,255,0.9), inset 0 -8px 14px -8px rgba(255,255,255,0.5)",
          ...style,
        }}
      >
        {/* the bent copy of the scene */}
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: radius, overflow: "hidden", filter: `url(#${filterId}) saturate(1.45) brightness(1.06)` }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${magnify})`, transformOrigin: "center" }}>
            <div style={{ position: "absolute", left: -x, top: -y, width: sceneWidth, height: sceneHeight }}>{scene}</div>
          </div>
        </div>
        {/* light tint */}
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: radius, background: "linear-gradient(180deg, rgba(255,255,255,0.34), rgba(255,255,255,0.06) 55%, rgba(255,255,255,0.2))" }} />
        {/* your content */}
        <div style={{ position: "relative", width: "100%", height: "100%" }}>{children}</div>
      </div>
    </>
  );
}

/** Draws the "bend map": the colour of each pixel tells the filter how far and which way to push. */
function makeBendMap(width: number, height: number, radius: number, bezelShare: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(canvas.width, canvas.height);
  const hw = canvas.width / 2;
  const hh = canvas.height / 2;
  const r = Math.min(radius, hw, hh);
  const bezel = Math.min(hw, hh) * bezelShare;
  for (let py = 0; py < canvas.height; py++) {
    for (let px = 0; px < canvas.width; px++) {
      const dx = px + 0.5 - hw;
      const dy = py + 0.5 - hh;
      const qx = Math.abs(dx) - (hw - r);
      const qy = Math.abs(dy) - (hh - r);
      let inside: number; // distance from the edge, towards the middle
      let nx: number;
      let ny: number; // direction pointing out of the glass
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1e-4;
        inside = r - len;
        nx = (Math.sign(dx) * qx) / len;
        ny = (Math.sign(dy) * qy) / len;
      } else if (qx > qy) {
        inside = r - qx;
        nx = Math.sign(dx);
        ny = 0;
      } else {
        inside = r - qy;
        nx = 0;
        ny = Math.sign(dy);
      }
      const t = inside < bezel ? 1 - Math.max(inside, 0) / bezel : 0;
      const push = t * t; // strongest right at the edge
      const i = (py * canvas.width + px) * 4;
      image.data[i] = 128 - nx * push * 127;
      image.data[i + 1] = 128 - ny * push * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/* -------------------------------------------------------------------------- */
/*  PART 2 - the demo scene (moving blobs and shapes behind the glass)         */
/* -------------------------------------------------------------------------- */

// Tweak these
const COLORS = {
  bg: "#FDF5F5",
  soft: "#FDE8E4",
  ink: "#2D1810",
  primary: "#E8534A",
  pink: "#EE4CA8",
  peach: "#F5A67A",
  violet: "#7C5CFF",
  teal: "#2EC4B6",
  sun: "#FFC857",
};
const LINKS = ["Home", "Docs", "Library", "Sponsor"];

/** Colour that moves with plain CSS animations, so the glass has something to bend. */
function DemoScene({ animated }: { animated: boolean }) {
  const run = (name: string, seconds: number, delay = 0) =>
    animated ? { animation: `${name} ${seconds}s ease-in-out ${-delay}s infinite` } : {};
  const blob = (left: string, top: string, size: string, color: string, anim: CSSProperties): CSSProperties => ({
    position: "absolute", left, top, width: size, height: size, borderRadius: "50%",
    background: `radial-gradient(circle at 35% 35%, ${color}, ${color}00 70%)`, willChange: "transform", ...anim,
  });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.soft})` }}>
      <div style={blob("28%", "-4%", "58%", COLORS.primary, run("lgFloatC", 18, 11))} />
      <div style={blob("8%", "46%", "64%", COLORS.peach, run("lgFloatB", 10, 5))} />
      <div style={blob("52%", "44%", "60%", COLORS.teal, run("lgFloatA", 12, 2))} />

      <style>{`
        @keyframes lgFloatA { 0%,100% { transform: translate3d(0,0,0) scale(1) } 50% { transform: translate3d(14%,10%,0) scale(1.15) } }
        @keyframes lgFloatB { 0%,100% { transform: translate3d(0,0,0) scale(1.1) } 50% { transform: translate3d(-12%,14%,0) scale(0.9) } }
        @keyframes lgFloatC { 0%,100% { transform: translate3d(-8%,0,0) scale(1) } 50% { transform: translate3d(10%,-12%,0) scale(1.25) } }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Performance guard: a still image on slow devices, asleep while off screen   */
/* -------------------------------------------------------------------------- */
const PROBE_MS = 700; // length of the frame-rate test
const MIN_PROBE_FPS = 45; // measured fps needed to animate

type Mode = "auto" | "live" | "still";

function useLiveMode(ref: RefObject<HTMLElement | null>, mode: Mode) {
  const [probeOk, setProbeOk] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    if (mode !== "auto") return;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4 || nav.connection?.saveData === true;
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
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    const onChange = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  const live = mode === "live" || (mode === "auto" && probeOk);
  return { live, running: live && onScreen && tabVisible };
}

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
/*  PART 3 - the page: the scene, with the glass menu in the middle            */
/* -------------------------------------------------------------------------- */

export default function LiquidGlassMenu({ mode = "auto" }: { mode?: Mode }) {
  const box = useRef<HTMLDivElement>(null);
  const { running } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);

  // size and place the glass in the middle of the page
  const glassH = Math.round(Math.max(48, Math.min(h * 0.15, 68)));
  const glassW = Math.round(Math.max(200, w * 0.82));
  const glassX = Math.round((w - glassW) / 2);
  const glassY = Math.round((h - glassH) / 2);

  // the same scene is drawn twice (behind, and inside the glass), so both must move together
  const scene = <DemoScene animated={running} />;

  return (
    <div ref={box} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: COLORS.bg }}>
      {w > 0 ? (
        <>
          {scene}
          <LiquidGlass x={glassX} y={glassY} width={glassW} height={glassH} scene={scene} sceneWidth={w} sceneHeight={h}>
            <nav aria-label="Menu" style={{ height: "100%" }}>
              <ul style={{ margin: 0, padding: `0 ${glassH * 0.3}px`, height: "100%", listStyle: "none", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "inherit" }}>
                {LINKS.map((label, i) => (
                  <li key={label} style={{ fontSize: Math.max(11, glassH * 0.26), fontWeight: 600, color: COLORS.ink, padding: `${glassH * 0.14}px ${glassH * 0.26}px`, borderRadius: 999, background: i === 0 ? "rgba(255,255,255,0.7)" : "transparent", textShadow: "0 1px 0 rgba(255,255,255,0.5)" }}>
                    {label}
                  </li>
                ))}
              </ul>
            </nav>
          </LiquidGlass>
        </>
      ) : null}
    </div>
  );
}