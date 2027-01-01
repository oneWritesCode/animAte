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
const GX = 26; // cloth points across
const GY = 18; // cloth points down
const SLACK = 0.95; // how much narrower the top rod is than the cloth (lower = deeper folds)
const GRAVITY = 0.9; // x box height per second squared
const HOME = 0.035; // how strongly the silk springs back to its hanging shape (0 = floppy)
const PULL_RADIUS = 0.3; // x box width: how far your cursor reaches
const PULL_HOVER = 0.05; // pull strength while hovering
const PULL_PRESS = 0.16; // pull strength while pressing
const ITERATIONS = 6; // constraint passes: higher = stiffer silk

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
attribute vec3 aPos; attribute vec3 aNrm; attribute vec2 aUv;
uniform vec2 uRes; varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main() {
  vec2 c = uRes * 0.5;
  vec2 p = aPos.xy + (aPos.xy - c) * aPos.z * 0.0005;
  vUv = aUv; vN = aNrm; vP = aPos;
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
}`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D uTex; uniform float uH; varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main() {
  vec3 n = normalize(vN);
  vec3 l = normalize(vec3(-0.45, -0.55, 0.75));
  float diff = dot(n, l) * 0.5 + 0.5;
  vec3 v = vec3(0.0, 0.0, 1.0);
  vec3 hv = normalize(l + v);
  float spec = pow(max(dot(n, hv), 0.0), 28.0) * 0.2;
  float sheen = pow(1.0 - max(n.z, 0.0), 2.0) * 0.12;
  vec3 col = texture2D(uTex, vUv).rgb;
  col *= 0.62 + diff * 0.4;
  col += vec3(1.0, 0.92, 0.9) * spec + vec3(0.95, 0.55, 0.6) * sheen * 0.4;
  col *= 1.0 - smoothstep(0.0, 1.0, vUv.y) * 0.04;
  gl_FragColor = vec4(col, 1.0);
}`;

type Cloth = { x: Float32Array; y: Float32Array; z: Float32Array; px: Float32Array; py: Float32Array; pz: Float32Array };

type Props = { mode?: Mode };

export default function SilkHeroCloth({ mode = "auto" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { live, active, fallBack } = useLiveMode(box, mode);
  const { w, h } = useBoxSize(box);
  const pointer = usePointer(box);
  const [glFailed, setGlFailed] = useState(false);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    const font = getComputedStyle(cv).fontFamily || "sans-serif";

    // the hero picture the cloth wears
    const hero = document.createElement("canvas");
    hero.width = cv.width;
    hero.height = cv.height;
    const hctx = hero.getContext("2d")!;
    hctx.scale(dpr, dpr);
    drawHero(hctx, w, h, font);

    const gl = cv.getContext("webgl", { antialias: true, premultipliedAlpha: false });
    const program = gl ? compileProgram(gl, VERTEX, FRAGMENT) : null;
    if (!gl || !program) {
      // no WebGL: show the flat hero
      const ctx = cv.getContext("2d");
      if (ctx) ctx.drawImage(hero, 0, 0);
      const failed = window.setTimeout(() => setGlFailed(true), 0);
      return () => window.clearTimeout(failed);
    }

    const count = GX * GY;
    const cloth: Cloth = {
      x: new Float32Array(count), y: new Float32Array(count), z: new Float32Array(count),
      px: new Float32Array(count), py: new Float32Array(count), pz: new Float32Array(count),
    };
    const restH = w / (GX - 1);
    const restV = h / (GY - 1);
    const cx = w / 2;
    for (let j = 0; j < GY; j++) {
      for (let i = 0; i < GX; i++) {
        const k = j * GX + i;
        const x = cx + (i / (GX - 1) * w - cx) * SLACK;
        cloth.x[k] = cloth.px[k] = x;
        cloth.y[k] = cloth.py[k] = (j / (GY - 1)) * h;
      }
    }

    const step = (dt: number, time: number, ptr: { x: number; y: number; down: boolean }) => {
      const g = GRAVITY * h;
      const radius = PULL_RADIUS * w;
      const strength = ptr.down ? PULL_PRESS : PULL_HOVER;
      const tx = ptr.x * w;
      const ty = ptr.y * h;
      for (let k = GX; k < count; k++) {
        const vx = (cloth.x[k] - cloth.px[k]) * 0.985;
        const vy = (cloth.y[k] - cloth.py[k]) * 0.985;
        const vz = (cloth.z[k] - cloth.pz[k]) * 0.985;
        cloth.px[k] = cloth.x[k];
        cloth.py[k] = cloth.y[k];
        cloth.pz[k] = cloth.z[k];
        const breeze = Math.sin(time * 1.1 + cloth.x[k] * 0.03 + cloth.y[k] * 0.012) * h * 0.9;
        const hx = cx + ((k % GX) / (GX - 1) * w - cx) * SLACK;
        const hy = Math.floor(k / GX) * restV;
        cloth.x[k] += vx + (hx - cloth.x[k]) * HOME;
        cloth.y[k] += vy + g * dt * dt + (hy - cloth.y[k]) * HOME;
        cloth.z[k] += -cloth.z[k] * HOME * 0.6;
        cloth.z[k] += vz + breeze * dt * dt;
        const d = Math.hypot(cloth.x[k] - tx, cloth.y[k] - ty);
        if (d < radius) {
          const f = (1 - d / radius) ** 2 * strength;
          cloth.x[k] += (tx - cloth.x[k]) * f;
          cloth.y[k] += (ty - cloth.y[k]) * f;
          cloth.z[k] += (h * 0.22 - cloth.z[k]) * f * 1.4;
        }
      }
      const pair = (a: number, b: number, rest: number) => {
        const dx = cloth.x[b] - cloth.x[a];
        const dy = cloth.y[b] - cloth.y[a];
        const dz = cloth.z[b] - cloth.z[a];
        const dist = Math.hypot(dx, dy, dz) || 1e-4;
        const diff = (dist - rest) / dist;
        const wa = a < GX ? 0 : 0.5;
        const wb = b < GX ? 0 : 0.5;
        const total = wa + wb;
        if (!total) return;
        const fa = diff * (wa / total);
        const fb = diff * (wb / total);
        cloth.x[a] += dx * fa; cloth.y[a] += dy * fa; cloth.z[a] += dz * fa;
        cloth.x[b] -= dx * fb; cloth.y[b] -= dy * fb; cloth.z[b] -= dz * fb;
      };
      const shear = Math.hypot(restH, restV);
      for (let it = 0; it < ITERATIONS; it++) {
        for (let j = 0; j < GY; j++) {
          for (let i = 0; i < GX; i++) {
            const k = j * GX + i;
            if (i < GX - 1) pair(k, k + 1, restH);
            if (j < GY - 1) pair(k, k + GX, restV);
            if (i < GX - 1 && j < GY - 1) {
              pair(k, k + GX + 1, shear);
              pair(k + 1, k + GX, shear);
            }
          }
        }
        for (let i = 0; i < GX; i++) {
          cloth.x[i] = cx + (i / (GX - 1) * w - cx) * SLACK;
          cloth.y[i] = 0;
          cloth.z[i] = 0;
        }
      }
    };

    // geometry
    const posNrm = new Float32Array(count * 6);
    const uv = new Float32Array(count * 2);
    const indices = new Uint16Array((GX - 1) * (GY - 1) * 6);
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      uv[(j * GX + i) * 2] = i / (GX - 1);
      uv[(j * GX + i) * 2 + 1] = j / (GY - 1);
    }
    let n = 0;
    for (let j = 0; j < GY - 1; j++) for (let i = 0; i < GX - 1; i++) {
      const a = j * GX + i;
      indices.set([a, a + 1, a + GX, a + 1, a + GX + 1, a + GX], n);
      n += 6;
    }
    const fillBuffers = () => {
      for (let j = 0; j < GY; j++) {
        for (let i = 0; i < GX; i++) {
          const k = j * GX + i;
          const l = j * GX + Math.max(i - 1, 0), r = j * GX + Math.min(i + 1, GX - 1);
          const u = Math.max(j - 1, 0) * GX + i, d = Math.min(j + 1, GY - 1) * GX + i;
          const ax = cloth.x[r] - cloth.x[l], ay = cloth.y[r] - cloth.y[l], az = cloth.z[r] - cloth.z[l];
          const bx = cloth.x[d] - cloth.x[u], by = cloth.y[d] - cloth.y[u], bz = cloth.z[d] - cloth.z[u];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          const len = Math.hypot(nx, ny, nz) || 1;
          nx /= len; ny /= len; nz /= len;
          posNrm.set([cloth.x[k], cloth.y[k], cloth.z[k], nx, ny, nz], k * 6);
        }
      }
    };
    fillBuffers();

    const vbo = gl.createBuffer();
    const uvb = gl.createBuffer();
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvb);
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, posNrm, gl.DYNAMIC_DRAW);
    uploadTexture(gl, hero);
    gl.useProgram(program);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(gl.getUniformLocation(program, "uRes"), w, h);
    gl.uniform1i(gl.getUniformLocation(program, "uTex"), 0);
    const aPos = gl.getAttribLocation(program, "aPos");
    const aNrm = gl.getAttribLocation(program, "aNrm");
    const aUv = gl.getAttribLocation(program, "aUv");

    const draw = () => {
      fillBuffers();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, posNrm);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(aNrm);
      gl.vertexAttribPointer(aNrm, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvb);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };

    // Warm-up: let the silk settle, with a soft tug so the still image has folds too.
    for (let s = 0; s < 150; s++) step(1 / 60, s / 60, { x: 0.64, y: 0.55, down: s < 70 });
    draw();
    if (!live) return;

    let raf = 0;
    let last = performance.now();
    const guard = makeFrameGuard(fallBack);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 1 / 30);
      guard(now - last);
      last = now;
      const p = pointer(now);
      step(dt, now / 1000, p);
      draw();
    };
    if (active) raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [w, h, live, active, fallBack, pointer]);

  return (
    <div ref={box} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: COLORS.bg, touchAction: "pan-y", cursor: live ? "grab" : "default" }}>
      <canvas ref={canvas} role="img" aria-label="A landing page hero hanging like silk cloth that follows your cursor" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      {/* the rod the cloth hangs from */}
      <div aria-hidden="true" style={{ position: "absolute", left: "5%", right: "5%", top: 0, height: 7, borderRadius: "0 0 6px 6px", background: `linear-gradient(${COLORS.primary}, ${COLORS.pink})`, boxShadow: "0 3px 8px rgba(45,24,16,0.25)" }} />
      {glFailed ? null : null}
    </div>
  );
}
