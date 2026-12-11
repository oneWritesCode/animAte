"use client";

import { useEffect, useRef } from "react";

/* ========================================================================== */
/*  <FollowTextLetter />                                                       */
/*  Every letter turns to face your cursor. Copy this file, then use it like:  */
/*                                                                             */
/*    <h1 className="text-6xl font-bold">                                      */
/*      <FollowTextLetter block text="Look at" />                              */
/*      <FollowTextLetter block text="me closely" className="text-pink-500" /> */
/*    </h1>                                                                    */
/*                                                                             */
/*  Font, size and colour come from the parent or your className.              */
/*  No libraries. Works anywhere on the page, no wrapper box needed.           */
/* ========================================================================== */

// Tweak these
const MAX_TURN = 80; // most a letter will turn, in degrees
const REACH = 320; // px: how far away the cursor still turns a letter fully
const FOLLOW = 1.06; // how quickly letters catch up (0..1, higher is snappier)
const WAVE = 0.04; // each letter lags a little more than the one before it
const SHADOW = "rgba(238, 76, 168, 0.4)"; // colour of the shadow that swings opposite the cursor

type FollowTextLetterProps = {
  /** The words to show. */
  text: string;
  /** Any classes you want (colour, size, weight...). */
  className?: string;
  /** true puts it on its own line, false (default) lets it sit inline next to other text. */
  block?: boolean;
};

export function FollowTextLetter({
  text: rawText,
  className,
  block = false,
}: FollowTextLetterProps) {
  const text = rawText.trim();
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // People who ask their system for less motion keep plain text.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = Array.from(
      el.querySelectorAll<HTMLElement>("[data-letter]"),
    );
    const turn = letters.map(() => ({ x: 0, y: 0 })); // current rotation of each letter
    let pointer: { x: number; y: number } | null = null; // null = cursor is away, letters rest
    let raf = 0;
    let onScreen = true;

    const frame = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      let moving = false;

      letters.forEach((letter, i) => {
        // offsetLeft/Top ignore transforms, so the letter's centre stays stable while it turns
        const cx = box.left + letter.offsetLeft + letter.offsetWidth / 2;
        const cy = box.top + letter.offsetTop + letter.offsetHeight / 2;

        let goalY = 0;
        let goalX = 0;
        if (pointer) {
          const dx = pointer.x - cx;
          const dy = pointer.y - cy;
          const near = Math.max(0.35, 1 - Math.hypot(dx, dy) / (REACH * 3));
          goalY = Math.max(-1, Math.min(1, dx / REACH)) * MAX_TURN * near;
          goalX = -Math.max(-1, Math.min(1, dy / REACH)) * MAX_TURN * near;
        }

        const k = Math.max(0.03, FOLLOW - i * WAVE);
        turn[i].y += (goalY - turn[i].y) * k;
        turn[i].x += (goalX - turn[i].x) * k;
        if (
          Math.abs(goalY - turn[i].y) > 0.05 ||
          Math.abs(goalX - turn[i].x) > 0.05
        )
          moving = true;

        letter.style.transform = `perspective(360px) rotateY(${turn[i].y.toFixed(2)}deg) rotateX(${turn[i].x.toFixed(2)}deg)`;
        const sx = (-turn[i].y / MAX_TURN) * 7;
        const sy = (turn[i].x / MAX_TURN) * 7;
        letter.style.textShadow = `${sx.toFixed(1)}px ${sy.toFixed(1)}px 0 ${SHADOW}`;
      });

      // Keep looping only while something is still moving, so an idle page costs nothing.
      if (moving && onScreen) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && onScreen) raf = requestAnimationFrame(frame);
    };
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      wake();
    };
    const onAway = () => {
      pointer = null;
      wake();
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) wake();
    });
    observer.observe(el);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onAway);
    window.addEventListener("blur", onAway);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onAway);
      window.removeEventListener("blur", onAway);
    };
  }, [text]);

  return (
    // position: relative makes every letter measure itself from this box
    <span
      ref={root}
      className={className}
      aria-label={text}
      style={{
        position: "relative",
        display: block ? "block" : "inline-block",
      }}
    >
      {text.split(" ").map((word, w, words) => (
        <span
          key={w}
          aria-hidden="true"
          style={{ display: "inline-block", whiteSpace: "nowrap" }}
        >
          {[...word].map((char, c) => (
            <span
              key={c}
              data-letter
              style={{ display: "inline-block", willChange: "transform" }}
            >
              {char}
            </span>
          ))}
          {w < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Demo for the library preview (you don't need this part)                    */
/* -------------------------------------------------------------------------- */
export default function FollowTextLettersDemo() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "grid",
        placeItems: "center",
        containerType: "inline-size",
        background: "linear-gradient(135deg, #FDF5F5, #FDE8E4)",
        color: "#2D1810",
      }}
    >
      <h2
        style={{
          margin: 0,
          textAlign: "center",
          fontSize: "17cqw",
          lineHeight: 1.08,
          fontWeight: 700,
          letterSpacing: "-0.03em",
        }}
      >
        <FollowTextLetter block text="Look at" />
        <FollowTextLetter block text="me closely" className="text-[#EE4CA8]" />
      </h2>
    </div>
  );
}
