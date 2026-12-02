"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import gsap from "gsap";
import { FLOATING_CHIPS } from "./content";
import { FloatingChip } from "./FloatingChip";
import { Tile } from "./Tile";
import { TILES } from "./tiles";

/** The tilted 3D board of tiles, with chips floating above it. Follows the pointer a little. */
export function LibraryStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  // Pointer position over the stage, -1 to 1.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 16 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 16 });

  // The classic isometric board, plus a little extra tilt from the pointer.
  const rotateX = useTransform(smoothY, [-1, 1], [62, 50]);
  const rotateZ = useTransform(smoothX, [-1, 1], [-48, -32]);

  // A glowing outline runs over the tiles one by one, like a scanner.
  useEffect(() => {
    const board = boardRef.current;
    if (!board || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      const tiles = gsap.utils.toArray<HTMLElement>("[data-tile]", board);
      const scan = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
      tiles.forEach((tile, index) => {
        scan.fromTo(
          tile,
          { outline: "0px solid rgba(232,83,74,0)" },
          {
            outline: "3px solid rgba(232,83,74,0.9)",
            duration: 0.25,
            yoyo: true,
            repeat: 1,
            clearProps: "outline",
          },
          index * 0.22,
        );
      });
    }, board);

    return () => context.revert();
  }, []);

  return (
    <div
      ref={stageRef}
      onPointerMove={(event) => {
        const bounds = stageRef.current!.getBoundingClientRect();
        pointerX.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1);
        pointerY.set(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
      }}
      onPointerLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
      }}
      className="relative mx-auto aspect-square w-full max-w-[480px] [perspective:1400px]"
    >
      <motion.div
        ref={boardRef}
        style={{ rotateX, rotateZ, transformStyle: "preserve-3d" }}
        // A bit wider on phones so the tiles don't get tiny.
        className="absolute left-1/2 top-1/2 grid w-[76%] -translate-x-1/2 -translate-y-1/2 grid-cols-3 gap-2 sm:w-[70%] sm:gap-3"
      >
        {TILES.map((tile, index) => (
          <Tile key={index} index={index} tone={tile.tone} shrinkContent={tile.shrinkContent}>
            {tile.content}
          </Tile>
        ))}
      </motion.div>

      {FLOATING_CHIPS.map((chip) => (
        <FloatingChip key={chip.label} {...chip} pointerX={smoothX} pointerY={smoothY} />
      ))}
    </div>
  );
}
