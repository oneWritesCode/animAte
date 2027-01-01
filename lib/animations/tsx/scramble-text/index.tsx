"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(ScrambleTextPlugin);

const PHRASES = ["MAKE IT MOVE", "FEEL THE MOTION", "SHIP THE MAGIC"];
const SCRAMBLE_CHARACTERS = "!<>-'$%^&*()~`@=+*^?#";

export default function ScrambleText() {
  const textRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = textRef.current;
    if (!element) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ repeat: -1 });
      PHRASES.forEach((phrase) => {
        timeline.to(element, {
          duration: 1.3,
          ease: "none",
          scrambleText: { text: phrase, chars: SCRAMBLE_CHARACTERS, revealDelay: 0.25, speed: 0.6 },
        });
        timeline.to({}, { duration: 1.1 });
      });
    });

    return () => context.revert();
  }, []);

  return (
    <div
      className="grid place-items-center text-center rounded-[20px] scale-80"
    >
      <span
        ref={textRef}
        className="font-mono text-lg font-bold tracking-[0.08em]"
        style={{
          color: "#F5A67A",
        }}
      >
        {PHRASES[0]}
      </span>
    </div>
  );
}
