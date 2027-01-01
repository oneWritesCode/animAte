"use client";

import { useEffect, useRef, useState, useCallback, type RefObject } from "react";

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
// Your own photos: put image URLs here. Leave empty to use the drawn placeholders.
const PHOTOS: string[] = [];
const POOL = 14; // photos that can be on screen at once
const EVERY_PX = 56; // a new photo drops every this many pixels of cursor travel
const SIZE = 0.26; // photo width as a share of the box width
const LIFE_MS = 1500; // how long one photo lives
const DROP = 26; // how far (px) a photo sinks while it fades

/* -------------------------------------------------------------------------- */
/*  Performance guard (the same in every effect)                               */
/*  - Weak device, reduced motion or a low frame rate: a still image is shown   */
/*  - The loop sleeps while the effect is off screen or the tab is hidden       */
/* -------------------------------------------------------------------------- */
const PROBE_MS = 700; // length of the first frame-rate test
const MIN_PROBE_FPS = 45; // measured fps needed to start the live effect
const MIN_LIVE_FPS = 30; // under this for ~1.5 s while running -> back to the still image
const IDLE_MS = 1800; // after this long without a pointer, the demo cursor takes over

type Mode = "auto" | "live" | "still";

function useLiveMode(ref: RefObject<HTMLElement | null>, mode: Mode) {
  const [probeOk, setProbeOk] = useState(false);
  const [fellBack, setFellBack] = useState(false);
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
 * Pointer position as 0..1 of the box. It follows the real pointer, and wanders on its
 * own while nobody is touching the box, so the effect always has something to show.
 */
function usePointer(ref: RefObject<HTMLElement | null>) {
  const state = useRef({ x: 0.5, y: 0.5, down: false, last: -1e9 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s = state.current;
    const move = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      s.x = (event.clientX - rect.left) / rect.width;
      s.y = (event.clientY - rect.top) / rect.height;
      s.last = performance.now();
    };
    const down = (event: PointerEvent) => {
      s.down = true;
      move(event);
    };
    const up = () => {
      s.down = false;
    };
    const leave = () => {
      s.down = false;
      s.last = -1e9;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", leave);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", leave);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref]);

  return useCallback((now: number) => {
    const s = state.current;
    if (now - s.last < IDLE_MS) return { x: s.x, y: s.y, down: s.down, real: true };
    const t = now / 1000;
    return {
      x: 0.5 + 0.3 * Math.sin(t * 1.1) + 0.1 * Math.sin(t * 2.3),
      y: 0.5 + 0.26 * Math.sin(t * 1.7 + 1),
      down: false,
      real: false,
    };
  }, []);
}
const SCENES: [string, string, string][] = [
  [COLORS.peach, COLORS.pink, COLORS.bg],
  [COLORS.primary, COLORS.peach, COLORS.soft],
  [COLORS.pink, COLORS.primary, COLORS.bg],
  [COLORS.soft, COLORS.peach, COLORS.primary],
];

/** A small drawn "photo": sky, sun and two hills. Swap for real images with PHOTOS. */
function placeholder(i: number) {
  const [sky, sun, hill] = SCENES[i % SCENES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><rect width="80" height="100" fill="${sky}"/><circle cx="${24 + (i % 3) * 16}" cy="30" r="11" fill="${sun}"/><path d="M0 100V70Q22 50 44 68T80 62V100Z" fill="${hill}" opacity=".95"/><path d="M0 100V84Q30 66 80 82V100Z" fill="${COLORS.ink}" opacity=".22"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const STILL_SPOTS = [
  { x: 24, y: 70, r: -12 },
  { x: 40, y: 54, r: 7 },
  { x: 57, y: 40, r: -6 },
  { x: 72, y: 28, r: 10 },
];

type Props = { mode?: Mode };

export default function PhotoTrailCursor({ mode = "auto" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const pool = useRef<(HTMLDivElement | null)[]>([]);
  const { live, active, fallBack } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);
  const pointer = usePointer(box);
  const sources = PHOTOS.length ? PHOTOS : Array.from({ length: 8 }, (_, i) => placeholder(i));
  const photoW = Math.max(54, Math.min(w * SIZE, 150));

  useEffect(() => {
    if (!live || !active || !w || !h) return;
    const root = box.current;
    if (!root) return;
    const els = pool.current.filter((el): el is HTMLDivElement => !!el);
    let raf = 0;
    let last = performance.now();
    let slot = 0;
    let z = 1;
    let lx = -1e4;
    let ly = -1e4;
    const guard = makeFrameGuard(fallBack);

    const drop = (x: number, y: number, angle: number) => {
      const el = els[slot % els.length];
      slot += 1;
      el.getAnimations().forEach((a) => a.cancel());
      el.style.zIndex = String(z++);
      const r = (Math.random() - 0.5) * 22 + angle * 8;
      const base = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      el.animate(
        [
          { transform: `${base} rotate(${r - 8}deg) scale(0.55)`, opacity: 0, offset: 0 },
          { transform: `${base} rotate(${r}deg) scale(1.06)`, opacity: 1, offset: 0.14 },
          { transform: `${base} rotate(${r}deg) scale(1)`, opacity: 1, offset: 0.6 },
          { transform: `${base} translateY(${DROP}px) rotate(${r + 5}deg) scale(0.94)`, opacity: 0, offset: 1 },
        ],
        { duration: LIFE_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
      );
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      guard(now - last);
      last = now;
      const p = pointer(now);
      const x = p.x * w;
      const y = p.y * h;
      if (Math.hypot(x - lx, y - ly) >= EVERY_PX) {
        drop(x, y, Math.atan2(y - ly, x - lx));
        lx = x;
        ly = y;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      els.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    };
  }, [w, h, live, active, fallBack, pointer]);

  const frameStyle = {
    position: "absolute" as const,
    left: 0,
    top: 0,
    width: photoW,
    aspectRatio: "4 / 5",
    padding: photoW * 0.06,
    paddingBottom: photoW * 0.16,
    background: "#fff",
    borderRadius: 6,
    boxShadow: "0 10px 24px -10px rgba(45,24,16,0.45)",
    willChange: "transform, opacity",
  };

  return (
    <div
      ref={box}
      style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.soft})`, touchAction: "pan-y", cursor: live ? "crosshair" : "default" }}
    >
      <p style={{ position: "absolute", inset: 0, margin: 0, display: "grid", placeItems: "center", textAlign: "center", fontSize: Math.max(22, Math.min(w * 0.13, 64)), lineHeight: 1.05, fontWeight: 700, letterSpacing: "-0.03em", color: COLORS.ink, fontFamily: "inherit", padding: "0 8%" }}>
        <span>
          Leave a<br />
          <span style={{ color: COLORS.pink }}>trail.</span>
        </span>
      </p>

      {live
        ? Array.from({ length: POOL }, (_, i) => (
            <div key={i} ref={(el) => { pool.current[i] = el; }} style={{ ...frameStyle, opacity: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sources[i % sources.length]} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: 2 }} />
            </div>
          ))
        : STILL_SPOTS.map((spot, i) => (
            <div key={i} style={{ ...frameStyle, left: `${spot.x}%`, top: `${spot.y}%`, transform: `translate(-50%, -50%) rotate(${spot.r}deg)` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sources[i % sources.length]} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: 2 }} />
            </div>
          ))}
    </div>
  );
}
