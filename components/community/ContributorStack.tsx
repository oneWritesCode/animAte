"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ContributorSummary } from "@/lib/community/queries";
import { Face } from "./Face";

const HIDE_DELAY_MS = 140;
const RING_TURN_MS = 7000;

/**
 * Overlapping contributor faces. Hover or focus one: the stack spreads, the face pops and a card drops
 * below with their numbers and links. While nobody is hovering, a ring with a first name circles one
 * face at a time. Pupils follow the cursor and faces blink now and then.
 */
export function ContributorStack({ people, onShowWork }: { people: ContributorSummary[]; onShowWork: (name: string) => void }) {
  const [open, setOpen] = useState(-1);
  const [direction, setDirection] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const ringTextRef = useRef<SVGTextPathElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const openRef = useRef(-1); // the ring and timers read this, so they never act on a stale index
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const avatars = () => [...(stackRef.current?.children ?? [])] as HTMLElement[];

  function rest() {
    avatars().forEach((avatar, index) => {
      avatar.style.transform = "";
      avatar.style.zIndex = String(people.length - index);
    });
  }

  function show(index: number) {
    window.clearTimeout(hideTimer.current);
    if (index === openRef.current) return;
    setDirection(openRef.current < 0 ? 0 : Math.sign(index - openRef.current));
    openRef.current = index;
    setOpen(index);
    avatars().forEach((avatar, k) => {
      const distance = k - index;
      const push = k === index ? 0 : Math.sign(distance) * Math.max(0, 22 - Math.abs(distance) * 4);
      avatar.style.transform = k === index ? "translateY(-10px) scale(1.18)" : `translateX(${push}px) scale(${1 - Math.min(Math.abs(distance), 3) * 0.03})`;
      avatar.style.zIndex = String(k === index ? 99 : people.length - Math.abs(distance));
    });
  }

  function hide() {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      openRef.current = -1;
      setOpen(-1);
      rest();
    }, HIDE_DELAY_MS);
  }

  // Place the card under the open face, with its arrow pointing at it.
  useEffect(() => {
    if (open < 0) return;
    const stage = stageRef.current;
    const card = cardRef.current;
    const avatar = avatars()[open];
    if (!stage || !card || !avatar) return;
    const stageBox = stage.getBoundingClientRect();
    const box = avatar.getBoundingClientRect();
    const centre = box.left + box.width / 2 - stageBox.left;
    const width = card.offsetWidth;
    // Keep the card inside the window on phones.
    const minLeft = 16 - stageBox.left;
    const maxLeft = window.innerWidth - 16 - width - stageBox.left;
    const left = Math.max(minLeft, Math.min(maxLeft, centre - width / 2));
    card.style.left = `${left}px`;
    card.style.top = `${box.bottom - stageBox.top + 12}px`;
    card.style.setProperty("--ox", `${centre - left}px`);
     
  }, [open]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  // Pupils follow the cursor.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (event: PointerEvent) => {
      stage.querySelectorAll<SVGElement>("[data-pupils]").forEach((pupils) => {
        const box = (pupils.ownerSVGElement ?? pupils).getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const distance = Math.hypot(dx, dy) || 1;
        const reach = Math.min(3.5, distance / 30);
        pupils.style.transform = `translate(${(dx / distance) * reach}px, ${(dy / distance) * reach}px)`;
      });
    };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);

  // Random blinks.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || people.length === 0) return;
    const timer = window.setInterval(() => {
      const list = avatars();
      const avatar = list[Math.floor(Math.random() * list.length)];
      if (!avatar) return;
      avatar.dataset.blink = "";
      window.setTimeout(() => delete avatar.dataset.blink, 140);
    }, 700);
    return () => window.clearInterval(timer);
     
  }, [people.length]);

  // The name ring: one full turn around a face, then it moves to the next.
  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    const text = ringTextRef.current;
    const arc = arcRef.current;
    if (!stage || !ring || !text || !arc || people.length === 0) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let turn = 0;
    let timer: number | undefined;
    let animation: Animation | null = null;

    const part = (on: boolean) => {
      if (openRef.current >= 0) return;
      avatars().forEach((avatar, k) => {
        avatar.style.transform = on && k !== turn ? `translateX(${Math.sign(k - turn) * 30}px)` : "";
      });
    };
    const spin = () => {
      if (openRef.current >= 0 || stage.matches(":hover")) {
        timer = window.setTimeout(spin, 400);
        return;
      }
      const avatar = avatars()[turn];
      if (!avatar) return;
      text.textContent = people[turn].name.split(" ")[0].toUpperCase();
      // Leave a gap in the outer arc where the name sits.
      const share = text.getComputedTextLength() / (2 * Math.PI * 31);
      const circumference = 2 * Math.PI * 35;
      const gap = 5;
      arc.setAttribute("stroke-dasharray", `${circumference * (1 - share) - 2 * gap} ${share * circumference + 2 * gap}`);
      arc.setAttribute("stroke-dashoffset", String(-(share * circumference + gap)));
      const stageBox = stage.getBoundingClientRect();
      const box = avatar.getBoundingClientRect();
      ring.style.left = `${box.left + box.width / 2 - stageBox.left}px`;
      ring.style.top = `${box.top + box.height / 2 - stageBox.top}px`;
      part(true);
      animation = ring.animate(
        [{ opacity: 0, transform: "rotate(-20deg)" }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.92 }, { opacity: 0, transform: "rotate(340deg)" }],
        { duration: RING_TURN_MS, easing: "linear" },
      );
      animation.onfinish = () => {
        part(false);
        turn = (turn + 1) % people.length;
        timer = window.setTimeout(spin, 500);
      };
    };
    const stop = () => {
      window.clearTimeout(timer);
      if (animation) {
        animation.onfinish = null;
        animation.cancel();
        animation = null;
      }
      if (openRef.current < 0) rest();
    };
    const start = () => {
      stop();
      timer = window.setTimeout(spin, 800);
    };
    stage.addEventListener("pointerenter", stop);
    stage.addEventListener("pointerleave", start);
    spin();
    return () => {
      stop();
      stage.removeEventListener("pointerenter", stop);
      stage.removeEventListener("pointerleave", start);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rest()/avatars() only touch the DOM
  }, [people]);

  if (people.length === 0) return null;
  const person = open >= 0 ? people[open] : null;

  return (
    <div className="mb-[22px] flex flex-col items-start gap-1.5 py-3.5 motion-reduce:**:animate-none! motion-reduce:**:transition-none!" aria-label="Top contributors">
      <div ref={stageRef} className="group/stage relative ml-1">
        <div ref={stackRef} className="peer/stack group/stack flex px-3.5 py-1.5" data-open={open >= 0 ? "" : undefined} onPointerLeave={hide}>
          {people.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              className="group/sa relative -ml-3.5 block size-[60px] cursor-pointer rounded-full border-[3px] border-background bg-transparent p-0 transition-[transform,filter,opacity] duration-[450ms,300ms,300ms] ease-[cubic-bezier(.2,.9,.25,1.15)] will-change-transform first:ml-0 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-foreground group-data-open/stack:not-data-hot:saturate-[.35] group-data-open/stack:not-data-hot:opacity-75"
              style={{ zIndex: people.length - index }}
              data-hot={open === index ? "" : undefined}
              aria-label={`${entry.name}: ${entry.versions} ${entry.versions === 1 ? "version" : "versions"}`}
              aria-expanded={open === index}
              onPointerEnter={() => show(index)}
              onFocus={() => show(index)}
              onBlur={hide}
            >
              <Face seed={entry.id} variant="stack" />
            </button>
          ))}
        </div>

        <svg ref={ringRef} className="pointer-events-none absolute z-[100] -ml-[50px] -mt-[50px] size-[100px] overflow-visible opacity-0 group-hover/stage:invisible peer-data-open/stack:invisible" viewBox="0 0 100 100" aria-hidden="true">
          <path id="contributor-ring-path" fill="none" d="M50,50 m-31,0 a31,31 0 1,1 62,0 a31,31 0 1,1 -62,0" />
          <path ref={arcRef} fill="none" stroke="#0c0c0c" strokeOpacity=".55" strokeWidth=".8" strokeLinecap="round" d="M50,50 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1 -70,0" />
          <text fontSize="11" fontWeight="700" fill="#0c0c0c" letterSpacing="1.5" style={{ fontFamily: "var(--font-geist-sans), system-ui" }}>
            <textPath ref={ringTextRef} href="#contributor-ring-path" />
          </text>
        </svg>

        <div
          ref={cardRef}
          className="pointer-events-none absolute z-50 w-[280px] max-w-[calc(100vw-32px)] origin-[var(--ox,50%)_0] -translate-y-2 scale-[.94] rounded-[20px] border border-line bg-white p-4 opacity-0 shadow-[0_24px_60px_-20px_#0c0c0c33,0_2px_6px_#0c0c0c0d] transition-[opacity,translate,scale,left] duration-[250ms,350ms,350ms,450ms] ease-[cubic-bezier(.2,.9,.25,1.1)] after:absolute after:-top-[7px] after:left-[var(--ox,50%)] after:-ml-[7px] after:size-3.5 after:rotate-45 after:border-l after:border-t after:border-line after:bg-white after:transition-[left] after:duration-[450ms] after:content-[''] data-show:pointer-events-auto data-show:translate-y-0 data-show:scale-100 data-show:opacity-100"
          data-show={person ? "" : undefined}
          onPointerEnter={() => window.clearTimeout(hideTimer.current)}
          onPointerLeave={hide}
          onFocus={() => window.clearTimeout(hideTimer.current)}
          onBlur={hide}
        >
          {person ? (
            <div key={person.id} className="grid animate-swap-in gap-3" style={{ "--dir": direction } as CSSProperties}>
              <div className="flex items-center gap-2.5">
                <div className="size-10 shrink-0">
                  <Face seed={person.id} variant="stack" />
                </div>
                <div>
                  <b className="block text-[15px] leading-[1.2]">{person.name}</b>
                  <small className="text-[13px]">{person.github ? `@${person.github}` : "Contributor"} · {person.posted + person.improved} {person.posted + person.improved === 1 ? "animation" : "animations"}</small>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Stat value={person.posted + person.improved} label="Animations" />
                <Stat value={person.versions} label="Versions" />
                <Stat value={person.improved} label="Improved" />
              </div>
              <div className="flex gap-1.5">
                {person.github ? (
                  <a href={`https://github.com/${person.github}`} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {ICONS.github}GitHub
                  </a>
                ) : null}
                {person.twitter ? (
                  <a href={`https://x.com/${person.twitter}`} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {ICONS.x}X
                  </a>
                ) : null}
                <button type="button" onClick={() => onShowWork(person.name)} className={LINK}>
                  {ICONS.profile}Their work
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const LINK =
  "flex h-[34px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-line bg-white p-0 text-[13px] font-medium text-foreground no-underline transition-colors duration-200 hover:bg-background focus-visible:outline-2 focus-visible:outline-foreground [&_svg]:size-3.5";

// The design's own icons for the card's links.
const ICONS = {
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.2 2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.4l7.9-9L1 2h7l4.8 6.4L18.2 2zm-1.2 18h1.9L7.1 4H5.1l11.9 16z" />
    </svg>
  ),
  profile: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </svg>
  ),
};

function Stat({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLElement>(null);
  // Counts up from 0 each time the card opens for someone.
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.textContent = String(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 600);
      element.textContent = String(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <div className="rounded-xl bg-background px-2.5 py-2">
      <b ref={ref} className="block text-xl leading-[1.2] tabular-nums">{value}</b>
      <span className="text-xs">{label}</span>
    </div>
  );
}
