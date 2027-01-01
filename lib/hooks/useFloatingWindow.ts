"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

/* -------------------------------------------------------------------------- */
/*  A window that floats above the page: drag it, resize it, expand it.        */
/*  Same behaviour as the preview window in the playground.                    */
/* -------------------------------------------------------------------------- */

export type Corner = "nw" | "ne" | "sw" | "se";
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

type Options = {
  minWidth?: number;
  minHeight?: number;
  /** Never wider / taller than this share of the screen (0..1). */
  maxWidthRatio?: number;
  maxHeightRatio?: number;
  /** Size of the window when "expanded", as a share of the screen (0..1). */
  expandedRatio?: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);
const EXPAND_ANIMATION_MS = 320;

/**
 * One handle per corner; the classes put it on that corner with the matching resize cursor.
 * They sit 6px inside the corner so a rounded, clipped window can still be grabbed there.
 */
export const CORNER_HANDLES: { corner: Corner; className: string }[] = [
  { corner: "nw", className: "left-1.5 top-1.5 cursor-nwse-resize" },
  { corner: "ne", className: "right-1.5 top-1.5 cursor-nesw-resize" },
  { corner: "sw", className: "bottom-1.5 left-1.5 cursor-nesw-resize" },
  { corner: "se", className: "bottom-1.5 right-1.5 cursor-nwse-resize" },
];

export function useFloatingWindow({
  minWidth = 320,
  minHeight = 260,
  maxWidthRatio = 0.95,
  maxHeightRatio = 0.95,
  expandedRatio = 0.9,
}: Options = {}) {
  const windowRef = useRef<HTMLElement>(null);
  // null until the first drag/resize/expand: until then your CSS classes place the window.
  const [box, setBox] = useState<Box | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  // true for a moment after expand/restore, so only those changes are animated (never a drag)
  const [isAnimating, setIsAnimating] = useState(false);
  const savedBox = useRef<Box | null>(null);
  const animationTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(animationTimer.current), []);

  /** The window's current box in screen pixels (read from the DOM, so it works before any state). */
  const readBox = useCallback((): Box => {
    const rect = windowRef.current!.getBoundingClientRect();
    return {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  }, []);

  /** Keeps the window fully on screen. */
  const keepOnScreen = useCallback(
    (left: number, top: number, width: number, height: number): Box => {
      return {
        width,
        height,
        left: clamp(left, 0, Math.max(0, window.innerWidth - width)),
        top: clamp(top, 0, Math.max(0, window.innerHeight - height)),
      };
    },
    [],
  );

  /**
   * Shared pointer logic. `update(startBox, dx, dy)` returns the new box for how far the pointer
   * moved since the press. Pointer capture keeps events coming even when the cursor leaves the handle.
   */
  function startInteraction(
    event: ReactPointerEvent<HTMLElement>,
    update: (start: Box, dx: number, dy: number) => Box,
  ) {
    event.preventDefault();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);

    const start = readBox();
    const originX = event.clientX;
    const originY = event.clientY;
    setIsInteracting(true);
    setIsAnimating(false);
    setBox(start);

    function onMove(moveEvent: PointerEvent) {
      setBox(
        update(start, moveEvent.clientX - originX, moveEvent.clientY - originY),
      );
    }
    function onEnd() {
      setIsInteracting(false);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onEnd);
      handle.removeEventListener("pointercancel", onEnd);
    }
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onEnd);
    handle.addEventListener("pointercancel", onEnd);
  }

  function startDrag(event: ReactPointerEvent<HTMLElement>) {
    if (isExpanded) return; // an expanded window is already as big as it gets
    startInteraction(event, (start, dx, dy) =>
      keepOnScreen(start.left + dx, start.top + dy, start.width, start.height),
    );
  }

  function startResize(event: ReactPointerEvent<HTMLElement>, corner: Corner) {
    event.stopPropagation();
    if (isExpanded) return;
    startInteraction(event, (start, dx, dy) => {
      const maxWidth = window.innerWidth * maxWidthRatio;
      const maxHeight = window.innerHeight * maxHeightRatio;
      const growsLeft = corner === "nw" || corner === "sw";
      const growsUp = corner === "nw" || corner === "ne";

      // Dragging a left/top corner outwards means moving the pointer in the negative direction.
      const width = clamp(
        start.width + (growsLeft ? -dx : dx),
        minWidth,
        maxWidth,
      );
      const height = clamp(
        start.height + (growsUp ? -dy : dy),
        minHeight,
        maxHeight,
      );

      // The edge opposite the corner stays where it was, so left/top move when growing left/up.
      const left = growsLeft ? start.left + (start.width - width) : start.left;
      const top = growsUp ? start.top + (start.height - height) : start.top;
      return keepOnScreen(left, top, width, height);
    });
  }

  /** Big and centred, or back to where it was. */
  function toggleExpand() {
    window.clearTimeout(animationTimer.current);
    setIsAnimating(true);
    animationTimer.current = window.setTimeout(
      () => setIsAnimating(false),
      EXPAND_ANIMATION_MS,
    );

    if (isExpanded) {
      setBox(savedBox.current);
      setIsExpanded(false);
      return;
    }
    savedBox.current = readBox();
    const width = window.innerWidth * expandedRatio;
    const height = window.innerHeight * expandedRatio;
    setBox({
      width,
      height,
      left: (window.innerWidth - width) / 2,
      top: (window.innerHeight - height) / 2,
    });
    setIsExpanded(true);
  }

  // If the browser gets smaller, pull the window back in so it never hides off screen.
  const isPlaced = box !== null;
  useEffect(() => {
    if (!isPlaced) return;
    const onResize = () => {
      setBox((current) => {
        if (!current) return current;
        const width = Math.min(
          current.width,
          window.innerWidth * maxWidthRatio,
        );
        const height = Math.min(
          current.height,
          window.innerHeight * maxHeightRatio,
        );
        return keepOnScreen(current.left, current.top, width, height);
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isPlaced, keepOnScreen, maxWidthRatio, maxHeightRatio]);

  return {
    windowRef,
    box,
    isInteracting,
    isExpanded,
    isAnimating,
    startDrag,
    startResize,
    toggleExpand,
  };
}
