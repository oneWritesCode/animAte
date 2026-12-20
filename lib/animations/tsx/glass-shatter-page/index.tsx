"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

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
// The pages behind the glass. Click the box to shatter into the next one.
const SCENES = [
  { a: COLORS.bg, b: COLORS.soft, ink: COLORS.ink, accent: COLORS.pink, title: ["Make it", "move."], sub: "Animations you can copy.", cta: "Get started" },
  { a: COLORS.primary, b: COLORS.pink, ink: "#FFFFFF", accent: "#FFE3D6", title: ["Built to", "be copied."], sub: "One file. Paste. Done.", cta: "Open library" },
  { a: COLORS.peach, b: "#FFD9B8", ink: COLORS.ink, accent: COLORS.primary, title: ["Free,", "forever."], sub: "Open source, MIT.", cta: "Star on GitHub" },
];
const AUTO_MS = 4200; // time between automatic shatters (0 = only on click)
const SHARDS_ACROSS = 9; // shards along the longer side
const CRACK_MS = 340; // cracks spread before the glass lets go
const GRAVITY = 3.6; // x box height per second squared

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
type Shard = { pts: number[]; cx: number; cy: number; dist: number; vx: number; vy: number; vr: number };

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cuts the box into jittered triangles. */
function buildShards(w: number, h: number): Shard[] {
  const rand = mulberry(7);
  const cell = Math.max(w, h) / SHARDS_ACROSS;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const grid: [number, number][][] = [];
  for (let j = 0; j <= rows; j++) {
    const line: [number, number][] = [];
    for (let i = 0; i <= cols; i++) {
      let x = Math.min(w, i * cell);
      let y = Math.min(h, j * cell);
      if (i > 0 && i < cols) x += (rand() - 0.5) * cell * 0.5;
      if (j > 0 && j < rows) y += (rand() - 0.5) * cell * 0.5;
      line.push([Math.max(0, Math.min(w, x)), Math.max(0, Math.min(h, y))]);
    }
    grid.push(line);
  }
  const shards: Shard[] = [];
  const add = (a: [number, number], b: [number, number], c: [number, number]) => {
    const cx = (a[0] + b[0] + c[0]) / 3;
    const cy = (a[1] + b[1] + c[1]) / 3;
    shards.push({ pts: [a[0], a[1], b[0], b[1], c[0], c[1]], cx, cy, dist: 0, vx: 0, vy: 0, vr: (rand() - 0.5) * 7 });
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const p00 = grid[j][i], p10 = grid[j][i + 1], p01 = grid[j + 1][i], p11 = grid[j + 1][i + 1];
      if ((i + j) % 2 === 0) {
        add(p00, p10, p11);
        add(p00, p11, p01);
      } else {
        add(p00, p10, p01);
        add(p10, p11, p01);
      }
    }
  }
  return shards;
}

function paintScene(ctx: CanvasRenderingContext2D, w: number, h: number, font: string, index: number) {
  const s = SCENES[index % SCENES.length];
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, s.a);
  g.addColorStop(1, s.b);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.arc(w * 0.86, h * 0.16, w * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.04, h * 0.98, w * 0.3, 0, Math.PI * 2);
  ctx.fill();

  const fs = Math.max(22, Math.min(w * 0.14, 78));
  const left = w * 0.09;
  let y = h / 2 - fs * 1.2;
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 ${Math.round(fs)}px ${font}`;
  ctx.fillStyle = s.ink;
  ctx.fillText(s.title[0], left, y);
  y += fs * 1.02;
  ctx.fillStyle = s.accent;
  ctx.fillText(s.title[1], left, y);
  y += fs * 0.75;
  ctx.font = `400 ${Math.round(fs * 0.3)}px ${font}`;
  ctx.fillStyle = s.ink;
  ctx.globalAlpha = 0.75;
  ctx.fillText(s.sub, left, y);
  ctx.globalAlpha = 1;
  y += fs * 0.4;
  const bw = fs * 3;
  const bh = fs * 0.78;
  ctx.fillStyle = s.ink;
  ctx.beginPath();
  ctx.roundRect(left, y, bw, bh, bh / 2);
  ctx.fill();
  ctx.font = `600 ${Math.round(fs * 0.3)}px ${font}`;
  ctx.fillStyle = index % 3 === 1 ? COLORS.primary : "#fff";
  ctx.textAlign = "center";
  ctx.fillText(s.cta, left + bw / 2, y + bh / 2 + fs * 0.11);
  ctx.textAlign = "left";
}

function drawCracks(ctx: CanvasRenderingContext2D, shards: Shard[], ix: number, iy: number, radius: number) {
  ctx.lineJoin = "round";
  const edge = (x1: number, y1: number, x2: number, y2: number) => {
    const mx = (x1 + x2) / 2 - ix;
    const my = (y1 + y2) / 2 - iy;
    if (Math.hypot(mx, my) > radius) return;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  };
  const stroke = (style: string, width: number, dx: number) => {
    ctx.beginPath();
    for (const s of shards) {
      const p = s.pts;
      edge(p[0] + dx, p[1] + dx, p[2] + dx, p[3] + dx);
      edge(p[2] + dx, p[3] + dx, p[4] + dx, p[5] + dx);
      edge(p[4] + dx, p[5] + dx, p[0] + dx, p[1] + dx);
    }
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  stroke("rgba(45,24,16,0.35)", 1.1, 0);
  stroke("rgba(255,255,255,0.85)", 0.8, 0.8);
}

type Props = { mode?: Mode };

export default function GlassShatterPage({ mode = "auto" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { live, active, fallBack } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);
  const sceneIndex = useRef(0);
  const trigger = useRef<((x: number, y: number) => void) | null>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !w || !h) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const font = getComputedStyle(cv).fontFamily || "sans-serif";
    const shards = buildShards(w, h);

    // each page is painted once into its own canvas
    const pages: HTMLCanvasElement[] = SCENES.map((_, index) => {
      const page = document.createElement("canvas");
      page.width = cv.width;
      page.height = cv.height;
      const pctx = page.getContext("2d")!;
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintScene(pctx, w, h, font, index);
      return page;
    });
    const drawPage = (index: number) => ctx.drawImage(pages[index % pages.length], 0, 0, w, h);

    if (!live) {
      // still image: page one with a crack pattern radiating from the middle
      drawPage(sceneIndex.current);
      drawCracks(ctx, shards, w * 0.55, h * 0.45, Math.max(w, h) * 0.34);
      return;
    }

    let raf = 0;
    let last = performance.now();
    let idleSince = last;
    let shattering = false;
    let t0 = 0;
    let impact = { x: w / 2, y: h / 2 };
    let from = sceneIndex.current;
    let maxDist = 1;
    let dirty = true;
    const guard = makeFrameGuard(fallBack);

    const start = (x: number, y: number) => {
      if (shattering) return;
      shattering = true;
      t0 = performance.now();
      impact = { x, y };
      from = sceneIndex.current;
      maxDist = 1;
      for (const s of shards) {
        s.dist = Math.hypot(s.cx - x, s.cy - y);
        maxDist = Math.max(maxDist, s.dist);
      }
      for (const s of shards) {
        const dx = s.cx - x;
        const dy = s.cy - y;
        const len = Math.hypot(dx, dy) || 1;
        const push = (0.35 + (1 - s.dist / maxDist) * 0.9) * Math.max(w, h) * 0.45;
        s.vx = (dx / len) * push * (0.6 + Math.sin(s.cx * 12.9 + s.cy * 78.2) * 0.2);
        s.vy = (dy / len) * push * 0.35 - h * 0.25;
      }
    };
    trigger.current = start;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      guard(now - last);
      last = now;

      if (!shattering) {
        if (dirty) {
          drawPage(sceneIndex.current);
          dirty = false;
        }
        if (AUTO_MS > 0 && now - idleSince > AUTO_MS) start(w * (0.35 + Math.random() * 0.3), h * (0.35 + Math.random() * 0.3));
        return;
      }

      const t = now - t0;
      const to = (from + 1) % SCENES.length;
      const crackRadius = Math.max(w, h) * 1.2 * Math.min(1, t / CRACK_MS);
      ctx.globalAlpha = 1;

      if (t < CRACK_MS) {
        drawPage(from);
        drawCracks(ctx, shards, impact.x, impact.y, crackRadius);
        return;
      }

      drawPage(to);
      const g = GRAVITY * h;
      let alive = false;
      for (const s of shards) {
        const delay = (s.dist / maxDist) * 260;
        const sec = (t - CRACK_MS - delay) / 1000;
        const p = s.pts;
        ctx.save();
        if (sec > 0) {
          const dx = s.vx * sec;
          const dy = s.vy * sec + 0.5 * g * sec * sec;
          if (s.cy + dy > h * 1.4) {
            ctx.restore();
            continue;
          }
          const fade = Math.max(0, 1 - Math.max(0, sec - 0.7) / 0.7);
          if (fade <= 0) {
            ctx.restore();
            continue;
          }
          alive = true;
          ctx.globalAlpha = fade;
          ctx.translate(s.cx + dx, s.cy + dy);
          ctx.rotate(s.vr * sec);
          ctx.scale(1 - sec * 0.12, 1 - sec * 0.12);
          ctx.translate(-s.cx, -s.cy);
        } else {
          alive = true;
        }
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(p[2], p[3]);
        ctx.lineTo(p[4], p[5]);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(pages[from % pages.length], 0, 0, w, h);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (!alive) {
        shattering = false;
        sceneIndex.current = to;
        idleSince = now;
        dirty = true;
      }
    };

    if (active) raf = requestAnimationFrame(frame);
    else drawPage(sceneIndex.current);
    return () => {
      cancelAnimationFrame(raf);
      trigger.current = null;
    };
  }, [w, h, live, active, fallBack]);

  const onDown = useCallback((event: React.PointerEvent) => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    trigger.current?.(event.clientX - rect.left, event.clientY - rect.top);
  }, []);

  return (
    <div
      ref={box}
      onPointerDown={onDown}
      style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: COLORS.bg, cursor: live ? "pointer" : "default", touchAction: "pan-y" }}
    >
      <canvas ref={canvas} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} aria-label="A landing page that shatters like glass into the next page" role="img" />
    </div>
  );
}
