"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { useAddYours } from "./AddYoursButton";

const WORDS = "Your animation could be here".split(" ");
const STAR = "M12 2.5 L14.3 9.7 L21.5 12 L14.3 14.3 L12 21.5 L9.7 14.3 L2.5 12 L9.7 9.7Z";
const SPARK = "origin-center transform-fill animate-[pop-in_.6s_.5s_cubic-bezier(.3,1.6,.5,1)_backwards]";
const NAMES = ["@you", "@your-name", "@designer", "@dev"];

const GLYPH: Record<string, ReactNode> = {
  check: <path d="M5 9.5l2.5 2.5L13 6.5" />,
  hash: <path d="M7 5v8M11 5v8M5 7.5h8M5 10.5h8" />,
  plus: <path d="M9 5.5v7M5.5 9h7" />,
  dot: <circle cx="9" cy="9" r="1.6" />,
  lines: <path d="M5.5 7h7M5.5 9h5M5.5 11h6" />,
  one: <path d="M8 6.5l1.5-1v7.5" />,
  bar: <path d="M5.5 9h7" />,
};
// x, y, glyph, filled, faint: little tiles that fly out of the star on hover.
const TILES: [number, number, string, boolean, boolean][] = [
  [-34, -12, "check", false, false], [-56, -12, "hash", true, false], [-78, -12, "dot", false, true],
  [-34, 12, "lines", false, false], [-56, 12, "plus", false, false], [-78, 12, "bar", false, true],
  [34, -12, "one", false, false], [56, -12, "check", true, false], [78, -12, "dot", false, true],
  [34, 12, "dot", true, false], [56, 12, "hash", false, false], [78, 12, "plus", false, true],
  [-100, 0, "dot", false, true], [100, 0, "bar", false, true],
];

/** The grid's last item: an invitation to post an animation. Its button starts the "Add yours" flow. */
export function SubmitSlot() {
  const { start, modal } = useAddYours();
  const slotRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [typed, setTyped] = useState(NAMES[0]);

  // The dashed border is an SVG rect, so it needs the slot's size in pixels.
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const observer = new ResizeObserver(() => setSize({ width: slot.clientWidth, height: slot.clientHeight }));
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  // "by @you": types and deletes a few handles.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let name = 0;
    let length = NAMES[0].length;
    let deleting = true;
    let timer: number;
    const step = () => {
      const word = NAMES[name];
      if (!deleting && length < word.length) length += 1;
      else if (!deleting) deleting = true;
      else if (length > 0) length -= 1;
      else {
        deleting = false;
        name = (name + 1) % NAMES.length;
      }
      setTyped(NAMES[name].slice(0, length));
      const wait = !deleting && length === NAMES[name].length ? 1400 : deleting ? 45 : length === 0 ? 300 : 90;
      timer = window.setTimeout(step, wait);
    };
    timer = window.setTimeout(step, 1400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <div
        ref={slotRef}
        onClick={start}
        className="group/slot relative grid w-full cursor-pointer justify-items-center overflow-hidden rounded-[20px] bg-transparent px-6 pb-6 pt-8 text-center outline-0 transition-[translate] duration-[450ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-[3px] motion-reduce:**:animate-none! motion-reduce:**:transition-none!"
      >
        {/* Dashed border: an SVG rect, so the dashes can march. */}
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
          <rect
            x="1"
            y="1"
            rx="19"
            width={Math.max(0, size.width - 2)}
            height={Math.max(0, size.height - 2)}
            fill="none"
            strokeWidth="1.2"
            strokeDasharray="6 6"
            className="animate-march stroke-[#11111166] transition-[stroke] duration-[400ms] group-hover/slot:stroke-[#111] group-hover/slot:[animation-duration:3s] group-focus-within/slot:stroke-[#111]"
          />
        </svg>

        <div className="relative size-11" aria-hidden="true">
          <svg className="relative z-[1] size-11 overflow-visible" viewBox="0 0 24 24">
            <g className="origin-center transform-fill animate-[pop-in_.7s_.2s_cubic-bezier(.3,1.5,.5,1)_backwards,wobble_3.6s_1.4s_ease-in-out_infinite] group-hover/slot:animate-[hop_.6s_cubic-bezier(.3,1.5,.5,1)]">
              <path
                d={STAR}
                fill="#111"
                className="animate-[shadow-nudge_3.6s_1.4s_ease-in-out_infinite] opacity-15 transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.5,1)] group-hover/slot:animate-none group-hover/slot:[transform:translate(1.8px,1.8px)]"
              />
              <path d={STAR} fill="#fff" stroke="#111" strokeWidth=".55" strokeLinejoin="round" />
            </g>
            <path d="M20 1.5v4M18 3.5h4" fill="none" stroke="#111" strokeWidth=".55" strokeLinecap="round" className={SPARK} />
            <path d="M4 18.5v3M2.5 20h3" fill="none" stroke="#111" strokeWidth=".55" strokeLinecap="round" className={SPARK} style={{ animationDelay: ".6s" }} />
          </svg>
          {TILES.map(([x, y, glyph, filled, faint], index) => (
            <span
              key={index}
              className="absolute left-1/2 top-1/2 -ml-[9px] -mt-[9px] size-[18px] opacity-0 transition-[transform,opacity] duration-[450ms,300ms] ease-[cubic-bezier(.3,1.5,.5,1)] [transform:translate(0,0)_scale(.2)] group-hover/slot:opacity-[var(--o)] group-hover/slot:delay-[var(--d)] group-hover/slot:[transform:translate(var(--x),var(--y))_scale(1)] group-focus-within/slot:opacity-[var(--o)] group-focus-within/slot:[transform:translate(var(--x),var(--y))_scale(1)]"
              style={{ "--x": `${x}px`, "--y": `${y}px`, "--o": faint ? 0.25 : 1, "--d": `${((Math.hypot(x, y) / 100) * 0.18).toFixed(2)}s` } as CSSProperties}
            >
              <svg viewBox="0 0 18 18" className="block size-full">
                <rect x="1.5" y="1.5" width="15" height="15" rx="4.5" fill={filled ? "#111" : "#fff"} stroke="#111" strokeWidth="1" />
                <g fill="none" stroke={filled ? "#fff" : "#111"} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  {GLYPH[glyph]}
                </g>
              </svg>
            </span>
          ))}
          {Array.from({ length: 8 }, (_, index) => {
            const angle = (index / 8) * Math.PI * 2;
            return (
              <span
                key={`dot-${index}`}
                className="absolute left-1/2 top-1/2 -m-0.5 size-1 rounded-full bg-[#111] opacity-0 group-hover/slot:animate-[gather_.6s_var(--d)_cubic-bezier(.2,.8,.3,1)_forwards]"
                style={{ "--sx": `${Math.cos(angle) * 120}px`, "--sy": `${Math.sin(angle) * 40}px`, "--d": `${index * 0.03}s` } as CSSProperties}
              />
            );
          })}
        </div>

        <h2 className="mb-0 mt-[22px] text-[19px] font-bold leading-[1.3]">
          {WORDS.map((word, index) => (
            <span
              key={index}
              className="inline-block animate-[rise_.5s_cubic-bezier(.3,1.4,.5,1)_forwards] opacity-0 [transform:translateY(8px)] motion-reduce:opacity-100 motion-reduce:[transform:none]"
              style={{ animationDelay: `${0.5 + index * 0.06}s` }}
            >
              {word}
              {index < WORDS.length - 1 ? "\u00a0" : ""}
            </span>
          ))}
        </h2>
        <p className="mb-0 mt-2 max-w-[22ch] animate-[fade-in_.6s_1s_backwards] text-[15px] text-[#8a7a74] opacity-80 transition-opacity duration-[400ms] group-hover/slot:opacity-45 group-focus-within/slot:opacity-45">
          Send it in. We review it. Your name stays on it.
        </p>
        <span
          aria-hidden="true"
          className="mt-5 inline-flex h-[30px] animate-[fade-in_.6s_1.2s_backwards] items-center gap-1.5 rounded-full border border-[#11111114] bg-white px-2.5 text-[13px] font-medium opacity-65 transition-[opacity,transform] duration-[300ms,400ms] ease-[cubic-bezier(.3,1,.5,1)] group-hover/slot:opacity-0 group-hover/slot:[transform:translateY(-8px)] group-focus-within/slot:opacity-0 group-focus-within/slot:[transform:translateY(-8px)] motion-reduce:hidden [@media(hover:none)]:hidden"
        >
          by <b className="font-semibold">{typed}</b>
          <i className="h-3.5 w-[1.5px] animate-caret bg-[#111]" />
        </span>
        {/* Slides up on hover. Touch screens and reduced motion keep it in view. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center motion-reduce:static motion-reduce:mt-4 [@media(hover:none)]:static [@media(hover:none)]:mt-4">
          <button
            type="button"
            className="group/cta pointer-events-auto inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl border-0 bg-[#111] px-6 text-[15px] font-semibold text-white transition-transform duration-[550ms] ease-[cubic-bezier(.3,1.25,.5,1)] [transform:translateY(70px)_rotate(-8deg)] group-hover/slot:[transform:none] group-focus-within/slot:[transform:none] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#111] motion-reduce:[transform:none] [@media(hover:none)]:[transform:none]"
          >
            Submit yours
            <ArrowRight aria-hidden="true" className="size-[15px] transition-transform duration-300 ease-[cubic-bezier(.3,1.6,.5,1)] group-hover/cta:translate-x-1" />
          </button>
        </div>
      </div>
      {modal}
    </>
  );
}
