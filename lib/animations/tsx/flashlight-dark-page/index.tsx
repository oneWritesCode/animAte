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
  ink: "#2D1810",
  primary: "#E8534A",
  pink: "#EE4CA8",
  peach: "#F5A67A",
  muted: "#C47870",
  night: "#080505", // the darkness over the page
};
const BEAM = 0.24; // beam radius as a share of the box's longer side
const SOFT_EDGE = 0.55; // 0 = hard circle, 1 = very soft edge
const DARKNESS = 0.75; // 1 = pitch black
const FOLLOW = 0.06; // how quickly the light catches up with the cursor (0..1)
const FLICKER = 0.025; // tiny live flicker of the beam
// Put your own landing-page screenshot here (a file in your public folder, e.g. "/landing.png").
// Leave it empty to use the small built-in page instead.
const PAGE_IMAGE = "";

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
    if (now - s.last < IDLE_MS)
      return { x: s.x, y: s.y, down: s.down, real: true };
    const t = now / 1000;
    return {
      x: 0.5 + 0.3 * Math.sin(t * 1.1) + 0.1 * Math.sin(t * 2.3),
      y: 0.5 + 0.26 * Math.sin(t * 1.7 + 1),
      down: false,
      real: false,
    };
  }, []);
}
const STILL = { x: 0.5, y: 0.42 }; // where the beam sits in the still image

type Props = { mode?: Mode };

export default function FlashlightDarkPage({ mode = "auto" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const { live, active, fallBack } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);
  const pointer = usePointer(box);
  const [clicks, setClicks] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = PAGE_IMAGE !== "" && !imageFailed;

  useEffect(() => {
    const layer = dark.current;
    const halo = glow.current;
    if (!layer || !halo || !w || !h) return;
    const radius = Math.max(w, h) * BEAM;
    const paint = (x: number, y: number, r: number) => {
      const inner = Math.max(0, 1 - SOFT_EDGE) * r;
      layer.style.background = `radial-gradient(circle ${r}px at ${x}px ${y}px, rgba(8,5,5,0) 0, rgba(8,5,5,0) ${inner}px, rgba(8,5,5,${DARKNESS}) ${r}px)`;
      halo.style.background = `radial-gradient(circle ${r * 0.9}px at ${x}px ${y}px, rgba(255,214,170,0.12), rgba(255,214,170,0) 70%)`;
    };
    if (!live) {
      paint(STILL.x * w, STILL.y * h, radius);
      return;
    }
    let x = STILL.x * w;
    let y = STILL.y * h;
    let beam = radius;
    let raf = 0;
    let last = performance.now();
    const guard = makeFrameGuard(fallBack);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      guard(now - last);
      last = now;
      const p = pointer(now);
      x += (p.x * w - x) * FOLLOW;
      y += (p.y * h - y) * FOLLOW;
      const target =
        radius * (p.down ? 1.25 : 1) * (1 + Math.sin(now / 90) * FLICKER);
      beam += (target - beam) * 0.2;
      paint(x, y, beam);
    };
    if (active) raf = requestAnimationFrame(frame);
    else paint(x, y, radius);
    return () => cancelAnimationFrame(raf);
  }, [w, h, live, active, fallBack, pointer, clicks]);

  const fs = Math.max(26, Math.min(w * 0.15, 80));
  return (
    <div
      ref={box}
      onPointerDown={() => setClicks((c) => c + 1)}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: COLORS.night,
        scale:0.95,
        touchAction: "pan-y",
        cursor: live ? "none" : "default",
      }}
    >
      {/* the page that hides in the dark */}
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={PAGE_IMAGE}
          alt="Landing page"
          draggable={false}
          onError={() => setImageFailed(true)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center", userSelect: "none" }}
        />
      ) : (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.soft})`,
          padding: "0 9%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: fs * 0.22,
          fontFamily: "inherit",
        }}
      >
        <span
          style={{
            alignSelf: "flex-start",
            fontSize: fs * 0.28,
            fontWeight: 600,
            color: COLORS.primary,
            background: "rgba(232,83,74,0.12)",
            padding: `${fs * 0.08}px ${fs * 0.22}px`,
            borderRadius: 999,
          }}
        >
          FREE & OPEN SOURCE
        </span>
        <h2
          style={{
            margin: 0,
            fontSize: fs,
            lineHeight: 1.02,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            color: COLORS.ink,
          }}
        >
          Find the
          <br />
          <span style={{ color: COLORS.pink }}>light.</span>
        </h2>
        <p style={{ margin: 0, fontSize: fs * 0.3, color: COLORS.muted }}>
          Move your cursor to explore the page.
        </p>
        <div style={{ display: "flex", gap: fs * 0.2, marginTop: fs * 0.1 }}>
          <span
            style={{
              background: COLORS.primary,
              color: "#fff",
              fontWeight: 600,
              fontSize: fs * 0.3,
              padding: `${fs * 0.2}px ${fs * 0.55}px`,
              borderRadius: 999,
            }}
          >
            Get started
          </span>
          <span
            style={{
              border: `1.5px solid ${COLORS.peach}`,
              color: COLORS.ink,
              fontWeight: 600,
              fontSize: fs * 0.3,
              padding: `${fs * 0.2}px ${fs * 0.55}px`,
              borderRadius: 999,  
            }}
          >
            Docs
          </span>
        </div>
      </div>
      )}
      {/* darkness with a hole where the beam is */}
      <div
        ref={dark}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: COLORS.night,
          pointerEvents: "none",
        }}
      />
      {/* warm glow of the bulb */}
      <div
        ref={glow}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}