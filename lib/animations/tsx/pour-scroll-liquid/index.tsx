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
const WAVE_HEIGHT = 0.014; // calm wave height, x box height
const SPLASH = 0.028; // extra wave height when you scroll fast, x box height
const WAVE_SPEED = 1.6; // how fast the surface ripples
const POINTS = 30; // points along the surface (more = smoother)
const STILL_LEVEL = 0.58; // how full the still image is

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
 * Where the effect is, from 0 to 1.
 * - "auto": plays on its own (back and forth), perfect for a preview
 * - "window": follows the page scroll, perfect for a real landing page
 * - or pass a `progress` number yourself (for example from a scroll library)
 */
type Drive = "auto" | "window";
const AUTO_SECONDS = 9; // one full back-and-forth in "auto"

function currentProgress(drive: Drive, controlled: number | undefined, now: number) {
  if (controlled !== undefined) return Math.min(1, Math.max(0, controlled));
  if (drive === "window") {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }
  return 0.5 - 0.5 * Math.cos((now / 1000 / AUTO_SECONDS) * Math.PI * 2);
}
const TAU = Math.PI * 2;

function surface(level: number, amp: number, phase: number, tilt: number, w: number, h: number) {
  const pts: string[] = [];
  for (let i = 0; i <= POINTS; i++) {
    const u = i / POINTS;
    const y = level + amp * Math.sin(u * TAU * 1.6 + phase) + amp * 0.55 * Math.sin(u * TAU * 3.2 - phase * 1.3) + tilt * (u - 0.5);
    pts.push(`${(u * w).toFixed(1)}px ${y.toFixed(1)}px`);
  }
  return `polygon(${pts.join(",")},${w}px ${h + 60}px,0px ${h + 60}px)`;
}

type Props = { mode?: Mode; drive?: Drive; progress?: number };

export default function PourScrollLiquid({ mode = "auto", drive = "auto", progress }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const controlled = useRef(progress);
  const { live, active, fallBack } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);

  useEffect(() => {
    controlled.current = progress;
  }, [progress]);

  useEffect(() => {
    const b = back.current;
    const f = front.current;
    if (!b || !f || !w || !h) return;
    const apply = (p: number, time: number, speed: number) => {
      const amp = h * (WAVE_HEIGHT + Math.min(Math.abs(speed) * h * 0.00012, SPLASH));
      const levelOf = (value: number) => (1 - value) * (h + amp * 4) - amp * 2;
      b.style.clipPath = surface(levelOf(Math.min(1, p + 0.035)), amp * 1.2, time * WAVE_SPEED * 0.8 + 2, -speed * h * 0.0016, w, h);
      f.style.clipPath = surface(levelOf(p), amp, time * WAVE_SPEED, speed * h * 0.0016, w, h);
      if (counter.current) counter.current.textContent = `${Math.round(p * 100)}%`;
    };
    if (!live) {
      apply(STILL_LEVEL, 0.6, 0);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let prev = currentProgress(drive, controlled.current, last);
    let speed = 0;
    const guard = makeFrameGuard(fallBack);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.max(1, now - last) / 1000;
      guard(now - last);
      last = now;
      const p = currentProgress(drive, controlled.current, now);
      speed += ((p - prev) / dt - speed) * 0.12; // smoothed scroll speed, progress per second
      prev = p;
      apply(p, now / 1000, speed);
    };
    if (active) raf = requestAnimationFrame(frame);
    else apply(prev, 0, 0);
    return () => cancelAnimationFrame(raf);
  }, [w, h, live, active, fallBack, drive]);

  const fs = Math.max(26, Math.min(w * 0.16, 84));
  const copy = (ink: string, accent: string, sub: string) => (
    <div style={{ position: "absolute", inset: 0, padding: "0 9%", display: "flex", flexDirection: "column", justifyContent: "center", gap: fs * 0.2, fontFamily: "inherit" }}>
      <h2 style={{ margin: 0, fontSize: fs, lineHeight: 1.02, fontWeight: 700, letterSpacing: "-0.03em", color: ink }}>
        Pour it<br />
        <span style={{ color: accent }}>on.</span>
      </h2>
      <p style={{ margin: 0, fontSize: fs * 0.3, color: sub }}>Scroll and the page fills up.</p>
    </div>
  );

  return (
    <div ref={box} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: `linear-gradient(135deg, ${COLORS.bg}, ${COLORS.soft})`, touchAction: "pan-y" }}>
      {copy(COLORS.ink, COLORS.pink, COLORS.muted)}
      {/* back wave */}
      <div ref={back} aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${COLORS.peach}, ${COLORS.primary})`, clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)", willChange: "clip-path" }} />
      {/* front wave, with the headline turned light inside it */}
      <div ref={front} aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${COLORS.primary}, ${COLORS.pink})`, clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)", willChange: "clip-path" }}>
        {copy("#FFFFFF", "#FFE3D6", "rgba(255,255,255,0.85)")}
      </div>
      <span ref={counter} aria-hidden="true" style={{ position: "absolute", right: "6%", top: "5%", fontSize: Math.max(11, fs * 0.28), fontWeight: 600, color: COLORS.muted, fontVariantNumeric: "tabular-nums", fontFamily: "inherit" }}>0%</span>
    </div>
  );
}
