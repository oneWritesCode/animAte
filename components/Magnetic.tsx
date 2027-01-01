"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

/* -------------------------------------------------------------------------- */
/*  Text helpers: split text into the pieces that get pulled by the cursor     */
/* -------------------------------------------------------------------------- */

/** The sideways nudge the magnet effect applied (read from the inline style, which is much cheaper than asking GSAP). */
function nudgeOf(element: HTMLElement) {
  const inline = element.style.transform;
  if (!inline) return 0;
  const match = /translate(?:3d)?\(\s*(-?[\d.]+)px/.exec(inline);
  return match ? Number(match[1]) : 0;
}

/**
 * Every letter is its own magnet. Words stay together so a line never breaks in the middle of a word.
 *
 * `gradient` paints one CSS gradient across the whole text, e.g.
 *   gradient="linear-gradient(90deg, #8B7CF6, #E8534A, #F5A67A)"
 * Putting `bg-clip-text text-transparent` on a parent does NOT work here, because every letter
 * is its own moving layer. So each letter gets the gradient itself, sized to the whole text and
 * shifted by its own position, which makes the letters line up as one continuous gradient.
 */
export function MagneticLetters({
  text,
  gradient,
}: {
  text: string;
  gradient?: string;
}) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const words = text.split(" ");

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    if (!gradient || !wrapper) return;

    function paintGradient() {
      const wrapperBox = wrapper!.getBoundingClientRect();
      const letters = Array.from(
        wrapper!.querySelectorAll<HTMLElement>("[data-magnetic='letter']"),
      );

      // Read everything first, then write everything. Mixing the two forces the browser to
      // re-layout the page once per letter, which is very slow with hundreds of letters.
      const restingLefts = letters.map((letter) => {
        // Measure where the letter rests, ignoring the nudge the magnet effect may have applied.
        return (
          letter.getBoundingClientRect().left -
          nudgeOf(letter) -
          wrapperBox.left
        );
      });

      letters.forEach((letter, index) => {
        letter.style.backgroundSize = `${wrapperBox.width}px 100%`;
        letter.style.backgroundPosition = `${-restingLefts[index]}px 0`;
        letter.style.color = "transparent"; // only hide the normal colour once the gradient is in place
      });
    }

    paintGradient();
    const resizeObserver = new ResizeObserver(paintGradient);
    resizeObserver.observe(wrapper);
    document.fonts?.ready.then(paintGradient); // web fonts change letter widths after load
    return () => resizeObserver.disconnect();
  }, [gradient, text]);

  return (
    <span ref={wrapperRef} aria-label={text}>
      {words.map((word, wordIndex) => (
        <span key={wordIndex} aria-hidden="true">
          {wordIndex > 0 && " "}
          <span className="inline-block whitespace-nowrap">
            {[...word].map((letter, letterIndex) => (
              <span
                key={letterIndex}
                data-magnetic="letter"
                className="inline-block"
                style={
                  gradient
                    ? {
                        backgroundImage: gradient,
                        backgroundRepeat: "no-repeat",
                        backgroundClip: "text",
                        WebkitBackgroundClip: "text",
                      }
                    : undefined
                }
              >
                {letter}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Every word is a magnet (used for paragraphs and inside buttons). */
export function MagneticWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <span aria-label={text}>
      {words.map((word, index) => (
        <span key={index} aria-hidden="true">
          {index > 0 && " "}
          <span data-magnetic="word" className="inline-block">
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  The magnetic field                                                         */
/* -------------------------------------------------------------------------- */

interface MagnetProfile {
  /** How far (px) from an element the cursor starts to attract it. */
  radius: number;
  /** How much of the distance to the cursor the element moves (0 to 1). */
  strength: number;
  /** The most (px) the element may ever move. */
  maxPull: number;
}

// Mark any element with data-magnetic="letter" | "word" | "block" and it joins the field.
const PROFILES: Record<string, MagnetProfile> = {
  letter: { radius: 140, strength: 0.28, maxPull: 12 },
  word: { radius: 130, strength: 0.22, maxPull: 8 },
  block: { radius: 220, strength: 0.16, maxPull: 10 }, // whole buttons / badges: a gentler pull
};

interface Magnet {
  element: HTMLElement;
  profile: MagnetProfile;
  parent: Magnet | null;
  centerX: number;
  centerY: number;
  isPulled: boolean;
  /** True once it has ever moved, so we only ask GSAP for its offset when there is one. */
  hasMoved: boolean;
  lastX: number;
  lastY: number;
  moveX: ((value: number) => void) | null;
  moveY: ((value: number) => void) | null;
}

/**
 * Makes every [data-magnetic] element inside `rootRef` lean towards the mouse.
 *
 * Built to stay smooth with 1000+ letters on a modest laptop:
 *  - one listener, and the work runs at most once per frame (not once per mouse event)
 *  - it sleeps while the section is off screen
 *  - letters far from the cursor are skipped with two cheap comparisons
 *  - moving letters reuse one tween each (quickTo) instead of creating a new tween per event
 *  - no letter keeps its own GPU layer while it is resting
 * Does nothing on touch screens or when the user prefers reduced motion.
 */
export function useMagneticField(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const wantsReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!canHover || wantsReducedMotion) return;

    const elements = Array.from(
      root.querySelectorAll<HTMLElement>("[data-magnetic]"),
    );
    const magnets: Magnet[] = elements.map((element) => ({
      element,
      profile:
        PROFILES[element.dataset.magnetic ?? "letter"] ?? PROFILES.letter,
      parent: null,
      centerX: 0,
      centerY: 0,
      isPulled: false,
      hasMoved: false,
      lastX: 0,
      lastY: 0,
      moveX: null,
      moveY: null,
    }));
    const byElement = new Map(
      magnets.map((magnet) => [magnet.element, magnet]),
    );
    for (const magnet of magnets) {
      const parentElement =
        magnet.element.parentElement?.closest<HTMLElement>("[data-magnetic]");
      magnet.parent = (parentElement && byElement.get(parentElement)) || null;
    }

    const offsetOf = (magnet: Magnet, axis: "x" | "y") =>
      magnet.hasMoved ? Number(gsap.getProperty(magnet.element, axis)) || 0 : 0;

    /** Where each element sits on the page when nothing is pulling it. */
    function measure() {
      // Reads only, no writes in between, so the browser lays the page out once.
      for (const magnet of magnets) {
        const rect = magnet.element.getBoundingClientRect();
        // Take away the offset we applied ourselves, so the centre is the resting one.
        const offsetX =
          offsetOf(magnet, "x") +
          (magnet.parent ? offsetOf(magnet.parent, "x") : 0);
        const offsetY =
          offsetOf(magnet, "y") +
          (magnet.parent ? offsetOf(magnet.parent, "y") : 0);
        magnet.centerX = rect.left + window.scrollX + rect.width / 2 - offsetX;
        magnet.centerY = rect.top + window.scrollY + rect.height / 2 - offsetY;
      }
    }

    function release(magnet: Magnet) {
      magnet.isPulled = false;
      magnet.lastX = 0;
      magnet.lastY = 0;
      // The release tween takes over this element, so the next pull builds a fresh quickTo.
      magnet.moveX = null;
      magnet.moveY = null;
      gsap.to(magnet.element, {
        x: 0,
        y: 0,
        duration: 1.1,
        ease: "elastic.out(1, 0.35)",
        overwrite: "auto",
      });
    }

    function pull(magnet: Magnet, x: number, y: number) {
      // Ignore changes too small to see.
      if (
        magnet.isPulled &&
        Math.abs(x - magnet.lastX) < 0.15 &&
        Math.abs(y - magnet.lastY) < 0.15
      )
        return;
      if (!magnet.moveX || !magnet.moveY) {
        const settings = { duration: 0.45, ease: "power3.out" };
        magnet.moveX = gsap.quickTo(magnet.element, "x", settings);
        magnet.moveY = gsap.quickTo(magnet.element, "y", settings);
      }
      magnet.isPulled = true;
      magnet.hasMoved = true;
      magnet.lastX = x;
      magnet.lastY = y;
      magnet.moveX(x);
      magnet.moveY(y);
    }

    let needsMeasure = true;
    let isVisible = false;
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    function update() {
      frame = 0;
      if (!isVisible) return;
      if (needsMeasure) {
        measure();
        needsMeasure = false;
      }

      const viewTop = window.scrollY - 260;
      const viewBottom = window.scrollY + window.innerHeight + 260;

      for (const magnet of magnets) {
        const { profile } = magnet;
        const deltaX = pointerX - magnet.centerX;
        const deltaY = pointerY - magnet.centerY;

        // Cheap rejects first: off screen, or clearly outside the radius.
        if (
          magnet.centerY < viewTop ||
          magnet.centerY > viewBottom ||
          deltaX > profile.radius ||
          deltaX < -profile.radius ||
          deltaY > profile.radius ||
          deltaY < -profile.radius
        ) {
          if (magnet.isPulled) release(magnet);
          continue;
        }

        const distance = Math.hypot(deltaX, deltaY);
        if (distance > profile.radius) {
          if (magnet.isPulled) release(magnet);
          continue;
        }

        // Stronger when closer, fading to nothing at the edge of the radius.
        const falloff = 1 - distance / profile.radius;
        let pullX = deltaX * profile.strength * falloff;
        let pullY = deltaY * profile.strength * falloff;
        const strength = Math.hypot(pullX, pullY);
        if (strength > profile.maxPull) {
          pullX *= profile.maxPull / strength;
          pullY *= profile.maxPull / strength;
        }
        pull(magnet, pullX, pullY);
      }
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType === "touch" || !isVisible) return;
      pointerX = event.pageX;
      pointerY = event.pageY;
      if (!frame) frame = requestAnimationFrame(update); // many events in one frame = one update
    }

    function releaseAll() {
      magnets.filter((magnet) => magnet.isPulled).forEach(release);
    }

    const markDirty = () => {
      needsMeasure = true;
    };

    // Only the sections you can see do any work.
    const visibility = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (!isVisible) releaseAll();
      },
      { rootMargin: "200px" },
    );
    visibility.observe(root);

    // Text re-wraps when the section changes size (resize, fonts, images), so measure again.
    const resizeObserver = new ResizeObserver(markDirty);
    resizeObserver.observe(root);

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("resize", markDirty);
    window.addEventListener("blur", releaseAll);
    document.documentElement.addEventListener("mouseleave", releaseAll);
    document.fonts?.ready.then(markDirty);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", markDirty);
      window.removeEventListener("blur", releaseAll);
      document.documentElement.removeEventListener("mouseleave", releaseAll);
      magnets.forEach((magnet) => {
        gsap.killTweensOf(magnet.element);
        gsap.set(magnet.element, { clearProps: "transform" });
      });
    };
  }, [rootRef]);
}
