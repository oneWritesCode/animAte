/**
 * FloatingBlobs — warm-themed animated gradient blobs that float around
 * the border edges of whatever container they're placed in.
 *
 * Usage:  wrap your section in `relative overflow-hidden` and drop
 *         <FloatingBlobs /> as the first child (z-0, behind content).
 *
 * Every size and offset shrinks with the screen, so phones get small, soft blobs
 * instead of 400px discs that swallow the whole section.
 */

// Tweak these
const DESKTOP_WIDTH = 1280; // the screen width where blobs reach their full size
const MIN_SCALE = 0.45; // smallest a blob gets (0.45 = 45% of its desktop size)
const MAX_BLUR = 69; // px of blur on desktop
const MIN_BLUR = 34; // px of blur on phones (also cheaper to draw)

/** A length that is `px` on desktop and shrinks with the screen down to MIN_SCALE of that. */
const fluid = (px: number) =>
  `clamp(${Math.round(px * MIN_SCALE)}px, ${((px / DESKTOP_WIDTH) * 100).toFixed(2)}vw, ${px}px)`;

/** Blur softens with the screen too: MAX_BLUR on desktop, MIN_BLUR on phones. */
const BLUR = `clamp(${MIN_BLUR}px, ${((MAX_BLUR / DESKTOP_WIDTH) * 100).toFixed(2)}vw, ${MAX_BLUR}px)`;

type Blob = {
  /** Which float animation it uses (blob-1 … blob-4 in globals.css). */
  animation: 1 | 2 | 3 | 4;
  size: number; // desktop diameter in px
  /** Offsets in desktop px (negative = pokes out of the container) or percentages. */
  top?: number | string;
  bottom?: number | string;
  left?: number | string;
  right?: number | string;
  background: string;
  opacity: number;
  delay?: string;
};

const BLOBS: Blob[] = [
  // TOP-LEFT corner — coral red
  {
    animation: 1,
    size: 420,
    top: -120,
    left: -80,
    background: "radial-gradient(circle, var(--color-primary-light) 0%, var(--color-primary) 55%, transparent 80%)",
    opacity: 0.38,
  },
  // TOP-RIGHT corner — warm peach
  {
    animation: 2,
    size: 360,
    top: -100,
    right: -100,
    background: "radial-gradient(circle, var(--color-secondary-light) 0%, var(--color-secondary) 55%, transparent 80%)",
    opacity: 0.4,
  },
  // BOTTOM-LEFT corner — soft rose
  {
    animation: 3,
    size: 380,
    bottom: -110,
    left: -90,
    background: "radial-gradient(circle, var(--color-accent) 0%, var(--color-primary-light) 55%, transparent 80%)",
    opacity: 0.35,
  },
  // BOTTOM-RIGHT corner — warm orange cream
  {
    animation: 4,
    size: 340,
    bottom: -90,
    right: -80,
    background: "radial-gradient(circle, var(--color-secondary-light) 0%, var(--color-accent) 55%, transparent 80%)",
    opacity: 0.38,
  },
  // CENTER-LEFT — deep coral, slow drift
  {
    animation: 2,
    size: 280,
    top: "40%",
    left: -80,
    background: "radial-gradient(circle, var(--color-primary) 0%, var(--color-primary-hover) 60%, transparent 80%)",
    opacity: 0.22,
    delay: "3s",
  },
  // CENTER-RIGHT — peach, offset timing
  {
    animation: 1,
    size: 260,
    top: "35%",
    right: -70,
    background: "radial-gradient(circle, var(--color-secondary) 0%, var(--color-secondary-light) 60%, transparent 80%)",
    opacity: 0.24,
    delay: "5s",
  },
];

/** Numbers are desktop pixels (made fluid, and negated so they poke outward); strings pass through. */
const place = (value: number | string | undefined) => {
  if (value === undefined) return undefined;
  if (typeof value === "string") return value;
  return value < 0 ? `calc(-1 * ${fluid(-value)})` : fluid(value);
};

export function FloatingBlobs() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-60">
      {BLOBS.map((blob, index) => (
        <div
          key={index}
          className={`blob blob-${blob.animation}`}
          style={{
            width: fluid(blob.size),
            height: fluid(blob.size),
            top: place(blob.top),
            bottom: place(blob.bottom),
            left: place(blob.left),
            right: place(blob.right),
            background: blob.background,
            opacity: blob.opacity,
            animationDelay: blob.delay,
            filter: `blur(${BLUR})`,
          }}
        />
      ))}
    </div>
  );
}