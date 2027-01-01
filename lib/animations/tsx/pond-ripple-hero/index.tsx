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
const MAX_DROPS = 8; // ripples alive at once (also set in the shader)
const DROP_EVERY_PX = 38; // the cursor drops a new ripple every this many pixels
const DROP_EVERY_MS = 90; // ...but never faster than this
const SPEED = 0.42; // how fast the ring spreads (box heights per second)
const STRENGTH = 0.012; // how much the picture bends
const LIFETIME = 3.2; // seconds a ripple lasts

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
/** Draws the landing-page hero. Used as the picture the effect bends. */
function drawHero(ctx: CanvasRenderingContext2D, w: number, h: number, font: string) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, COLORS.bg);
  bg.addColorStop(1, COLORS.soft);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // dot grid, so bending shows up even on empty areas
  ctx.fillStyle = "rgba(196,120,112,0.28)";
  const step = Math.max(16, Math.round(w / 16));
  for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) ctx.fillRect(x, y, 1.6, 1.6);

  const blob = (x: number, y: number, r: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  };
  blob(w * 0.88, h * 0.12, w * 0.5, COLORS.pink, 0.35);
  blob(w * 0.05, h * 0.95, w * 0.55, COLORS.peach, 0.55);

  const fs = Math.max(22, Math.min(w * 0.14, 78));
  const left = w * 0.09;
  const total = fs * 0.5 + fs * 2.1 + fs * 0.9 + fs * 1.1;
  let y = (h - total) / 2 + fs * 0.4;

  ctx.textBaseline = "alphabetic";
  ctx.font = `600 ${Math.round(fs * 0.3)}px ${font}`;
  const label = "FREE & OPEN SOURCE";
  const lw = ctx.measureText(label).width + fs * 0.5;
  ctx.fillStyle = "rgba(232,83,74,0.12)";
  ctx.beginPath();
  ctx.roundRect(left, y - fs * 0.34, lw, fs * 0.5, fs * 0.25);
  ctx.fill();
  ctx.fillStyle = COLORS.primary;
  ctx.fillText(label, left + fs * 0.25, y);

  y += fs * 1.25;
  ctx.font = `700 ${Math.round(fs)}px ${font}`;
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("Make it", left, y);
  y += fs * 1.02;
  ctx.fillStyle = COLORS.pink;
  ctx.fillText("move.", left, y);

  y += fs * 0.85;
  ctx.font = `400 ${Math.round(fs * 0.3)}px ${font}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText("Animations you can copy, paste and ship.", left, y);

  y += fs * 0.4;
  const bw = fs * 2.6;
  const bh = fs * 0.78;
  ctx.fillStyle = COLORS.primary;
  ctx.beginPath();
  ctx.roundRect(left, y, bw, bh, bh / 2);
  ctx.fill();
  ctx.font = `600 ${Math.round(fs * 0.3)}px ${font}`;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.fillText("Get started", left + bw / 2, y + bh / 2 + fs * 0.11);
  ctx.textAlign = "left";
}
function compileProgram(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const build = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, build(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, build(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  return program;
}

function uploadTexture(gl: WebGLRenderingContext, source: HTMLCanvasElement) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return texture;
}
const VERTEX = `
attribute vec2 aPos; varying vec2 vUv;
void main() { vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5); gl_Position = vec4(aPos, 0.0, 1.0); }`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D uTex; uniform vec4 uDrops[8]; uniform float uTime; uniform float uAspect;
uniform float uSpeed; uniform float uStrength; uniform float uLife;
varying vec2 vUv;
void main() {
  vec2 p = vec2(vUv.x * uAspect, vUv.y);
  vec2 off = vec2(0.0); float shade = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 d = uDrops[i];
    float age = uTime - d.z;
    if (age < 0.0 || age > uLife || d.w <= 0.0) continue;
    vec2 dir = p - d.xy; float r = length(dir);
    float x = r - age * uSpeed;
    float env = exp(-x * x * 160.0) * exp(-age * 1.15) * d.w;
    float wave = sin(x * 64.0) * env;
    off += (dir / (r + 0.0001)) * wave * uStrength;
    shade += wave;
  }
  vec3 col = texture2D(uTex, vUv + off / vec2(uAspect, 1.0)).rgb;
  col += shade * 0.12;
  col -= max(-shade, 0.0) * 0.05;
  gl_FragColor = vec4(col, 1.0);
}`;

type Props = { mode?: Mode };

export default function PondRippleHero({ mode = "auto" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { live, active, fallBack } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);
  const pointer = usePointer(box);
  const [, setNoGl] = useState(false);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    const font = getComputedStyle(cv).fontFamily || "sans-serif";
    const hero = document.createElement("canvas");
    hero.width = cv.width;
    hero.height = cv.height;
    const hctx = hero.getContext("2d")!;
    hctx.scale(dpr, dpr);
    drawHero(hctx, w, h, font);

    const gl = cv.getContext("webgl", { antialias: false });
    const program = gl ? compileProgram(gl, VERTEX, FRAGMENT) : null;
    if (!gl || !program) {
      // no WebGL: flat hero with a few rings drawn on top
      const ctx = cv.getContext("2d");
      if (ctx) {
        ctx.drawImage(hero, 0, 0);
        ctx.strokeStyle = "rgba(238,76,168,0.35)";
        ctx.lineWidth = 1.5;
        for (const r of [0.08, 0.16, 0.25]) {
          ctx.beginPath();
          ctx.arc(w * 0.62 * dpr, h * 0.5 * dpr, r * w * dpr, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      const failed = window.setTimeout(() => setNoGl(true), 0);
      return () => window.clearTimeout(failed);
    }

    const aspect = w / h;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    uploadTexture(gl, hero);
    gl.useProgram(program);
    gl.viewport(0, 0, cv.width, cv.height);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const uDrops = gl.getUniformLocation(program, "uDrops");
    const uTime = gl.getUniformLocation(program, "uTime");
    gl.uniform1i(gl.getUniformLocation(program, "uTex"), 0);
    gl.uniform1f(gl.getUniformLocation(program, "uAspect"), aspect);
    gl.uniform1f(gl.getUniformLocation(program, "uSpeed"), SPEED);
    gl.uniform1f(gl.getUniformLocation(program, "uStrength"), STRENGTH);
    gl.uniform1f(gl.getUniformLocation(program, "uLife"), LIFETIME);

    const drops = new Float32Array(MAX_DROPS * 4);
    let next = 0;
    const addDrop = (x: number, y: number, time: number, amp: number) => {
      drops.set([x * aspect, y, time, amp], next * 4);
      next = (next + 1) % MAX_DROPS;
    };
    const render = (time: number) => {
      gl.uniform4fv(uDrops, drops);
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    if (!live) {
      // still image: three rings frozen mid-flight
      addDrop(0.64, 0.5, 0, 1.3);
      addDrop(0.3, 0.72, 0.5, 1);
      addDrop(0.82, 0.22, 0.9, 0.9);
      render(1.25);
      return;
    }

    let raf = 0;
    let last = performance.now();
    let lastDrop = 0;
    let lx = -1;
    let ly = -1;
    const guard = makeFrameGuard(fallBack);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      guard(now - last);
      last = now;
      const p = pointer(now);
      const moved = Math.hypot((p.x - lx) * w, (p.y - ly) * h);
      if (moved > DROP_EVERY_PX && now - lastDrop > DROP_EVERY_MS) {
        addDrop(p.x, p.y, now / 1000, p.down ? 1.6 : 1);
        lx = p.x;
        ly = p.y;
        lastDrop = now;
      }
      render(now / 1000);
    };
    if (active) raf = requestAnimationFrame(frame);
    else render(0);
    return () => cancelAnimationFrame(raf);
  }, [w, h, live, active, fallBack, pointer]);

  return (
    <div ref={box} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: COLORS.bg, touchAction: "pan-y" }}>
      <canvas ref={canvas} role="img" aria-label="A landing page hero that ripples like water under your cursor" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
