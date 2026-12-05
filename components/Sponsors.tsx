"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import Link from "next/link";
import type { GithubSponsor } from "@/lib/github-sponsors";
import { MailIcon, XIcon } from "./icons";
import { MagneticLetters, useMagneticField } from "./Magnetic";

// Tweak these
const SPONSOR_URL = "https://github.com/sponsors/onewritescode";
const X_URL = "https://x.com/triordeep";
const CONTACT_EMAIL = "deepak.coding78@gmail.com";
const AVATAR_SIZE = 72; // px
const GOLD_FROM = 50; // $/month for the gold ring
const PINK_FROM = 10; // $/month for the pink ring
const SKELETON_COUNT = 6;

const CONTACT_BUTTON_CLASSES =
  "inline-flex items-center justify-center gap-3 rounded-xl px-5 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold transition hover:opacity-90";

function ringFor(monthly: number) {
  if (monthly >= GOLD_FROM) return "linear-gradient(135deg,#f7c948,#f08a24)";
  if (monthly >= PINK_FROM) return "linear-gradient(135deg,#ee4ca8,#ff8a5c)";
  return "linear-gradient(135deg,#e5e7eb,#d4d4d8)";
}

function GithubMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
}

/** One sponsor: round profile picture with a coloured ring; name and @login slide in on hover. */
function SponsorAvatar({ sponsor }: { sponsor: GithubSponsor }) {
  const rootRef = useRef<HTMLAnchorElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  // Micro-interaction: the picture leans toward the cursor and springs back on leave.
  useEffect(() => {
    const root = rootRef.current;
    const image = imageRef.current;
    if (!root || !image) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const moveX = gsap.quickTo(image, "x", { duration: 0.4, ease: "power3.out" });
    const moveY = gsap.quickTo(image, "y", { duration: 0.4, ease: "power3.out" });

    const onMove = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      moveX((event.clientX - (box.left + box.width / 2)) * 0.22);
      moveY((event.clientY - (box.top + box.height / 2)) * 0.22);
    };
    const onEnter = () => gsap.to(image, { scale: 1.14, rotate: gsap.utils.random(-6, 6), duration: 0.4, ease: "back.out(2.2)" });
    const onLeave = () => {
      moveX(0);
      moveY(0);
      gsap.to(image, { scale: 1, rotate: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" });
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <Link
      ref={rootRef}
      href={sponsor.url}
      target="_blank"
      rel="noopener noreferrer"
      data-sponsor
      aria-label={`${sponsor.name} (@${sponsor.login}) on GitHub`}
      className="group relative flex flex-col items-center gap-2 outline-none"
    >
      <div
        ref={imageRef}
        className="rounded-full p-[3px] shadow-sm will-change-transform"
        style={{ background: ringFor(sponsor.monthly), width: AVATAR_SIZE + 6, height: AVATAR_SIZE + 6 }}
      >
        {/* A plain <img> accepts GitHub's avatar host without any next.config image rules. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sponsor.avatarUrl}
          alt=""
          width={AVATAR_SIZE}
          height={AVATAR_SIZE}
          loading="lazy"
          className="size-full rounded-full border-2 border-white bg-zinc-100 object-cover"
        />
      </div>
      <span className="pointer-events-none absolute top-full z-10 mt-1 -translate-y-1 whitespace-nowrap rounded-full bg-zinc-950 px-3 py-1 text-center text-xs font-medium text-white opacity-0 shadow-lg transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        {sponsor.name}
        {sponsor.name !== sponsor.login ? <span className="ml-1 text-zinc-400">@{sponsor.login}</span> : null}
      </span>
    </Link>
  );
}

export default function Sponsors() {
  const sectionRef = useRef<HTMLElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  useMagneticField(sectionRef);

  const [sponsors, setSponsors] = useState<GithubSponsor[] | null>(null); // null = still loading

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/sponsors", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { sponsors: [] }))
      .then((data: { sponsors?: GithubSponsor[] }) => setSponsors(data.sponsors ?? []))
      .catch((error) => {
        if ((error as Error).name !== "AbortError") setSponsors([]);
      });
    return () => controller.abort();
  }, []);

  // Entrance: avatars pop in one after another once the wall scrolls into view,
  // then each one floats gently on its own rhythm.
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall || !sponsors?.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const tiles = gsap.utils.toArray<HTMLElement>("[data-sponsor]");
      if (reduce) return;

      gsap.set(tiles, { opacity: 0, scale: 0.3, y: 40, rotate: () => gsap.utils.random(-25, 25) });

      const floats = tiles.map((tile) =>
        gsap.to(tile, {
          y: `+=${gsap.utils.random(-7, 7)}`,
          duration: gsap.utils.random(2.2, 3.4),
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
        }),
      );

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            floats.forEach((tween) => tween.pause());
            return;
          }
          if (!wall.dataset.played) {
            wall.dataset.played = "1";
            gsap.to(tiles, {
              opacity: 1,
              scale: 1,
              y: 0,
              rotate: 0,
              duration: 0.9,
              ease: "back.out(1.8)",
              stagger: { each: 0.07, from: "center" },
              onComplete: () => floats.forEach((tween) => tween.play()),
            });
          } else {
            floats.forEach((tween) => tween.play());
          }
        },
        { threshold: 0.2 },
      );
      observer.observe(wall);
      return () => observer.disconnect();
    }, wall);

    return () => ctx.revert();
  }, [sponsors]);

  // Micro-interaction on the sponsor button: the heart beats while you hover.
  useEffect(() => {
    const button = buttonRef.current;
    if (!button || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const heart = button.querySelector<HTMLElement>("[data-heart]");
    if (!heart) return;
    const beat = gsap.timeline({ repeat: -1, paused: true })
      .to(heart, { scale: 1.35, duration: 0.18, ease: "power2.out" })
      .to(heart, { scale: 1, duration: 0.18, ease: "power2.in" })
      .to(heart, { scale: 1.25, duration: 0.14, ease: "power2.out" })
      .to(heart, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    const start = () => beat.play(0);
    const stop = () => {
      beat.pause();
      gsap.to(heart, { scale: 1, duration: 0.25 });
    };
    button.addEventListener("pointerenter", start);
    button.addEventListener("pointerleave", stop);
    return () => {
      button.removeEventListener("pointerenter", start);
      button.removeEventListener("pointerleave", stop);
      beat.kill();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <section ref={sectionRef} id="sponsors" className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            <MagneticLetters text="Sponsors" />
          </h2>
          <p className="mt-4 text-sm text-zinc-600 sm:text-base">
            animAte is free and open source. Sponsor it on GitHub to keep it that way, and your profile picture lands on this wall.
          </p>

          <a
            ref={buttonRef}
            href={SPONSOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic="block"
            className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-zinc-950/20 transition hover:shadow-xl"
          >
            <span data-heart className="inline-block text-[#ee4ca8]">
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                <path d="M12 21s-7.5-4.6-9.5-9.3C1.2 8.5 3 5 6.4 5c2 0 3.3 1.1 5.6 3.4C14.3 6.1 15.6 5 17.6 5 21 5 22.8 8.5 21.5 11.7 19.5 16.4 12 21 12 21z" />
              </svg>
            </span>
            {/* <GithubMark className="size-4" /> */}
            Become a sponsor
          </a>
        </div>

        {/* The wall: loading placeholders, then real sponsors, or an invitation when there are none yet. */}
        <div ref={wallRef} className="mx-auto mt-12 flex max-w-3xl flex-wrap items-start justify-center gap-x-6 gap-y-8 pb-6">
          {sponsors === null
            ? Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  className="animate-pulse rounded-full bg-zinc-200/70"
                  style={{ width: AVATAR_SIZE + 6, height: AVATAR_SIZE + 6, animationDelay: `${index * 120}ms` }}
                />
              ))
            : sponsors.length > 0
              ? sponsors.map((sponsor) => <SponsorAvatar key={sponsor.login} sponsor={sponsor} />)
              : (
                <a
                  href={SPONSOR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-3 text-sm text-zinc-500 transition hover:text-[var(--color-primary)]"
                >
                  <span
                    className="grid place-items-center rounded-full border-2 border-dashed border-zinc-300 text-2xl transition-colors hover:border-[var(--color-primary)]"
                    style={{ width: AVATAR_SIZE + 6, height: AVATAR_SIZE + 6 }}
                  >
                    +
                  </span>
                  Be the first sponsor
                </a>
              )}
        </div>

        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mt-8 text-3xl font-semibold tracking-tight sm:mt-12 sm:text-5xl md:text-6xl">
            <MagneticLetters text="Any Questions?" />
          </h2>

          <div className="mt-6 flex flex-wrap justify-center gap-3 sm:mt-8 sm:gap-4">
            <a
              href={X_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="block"
              className={`${CONTACT_BUTTON_CLASSES} bg-[var(--foreground)] text-white shadow-sm`}
            >
              <XIcon />
              <MagneticLetters text="Twitter / X" />
            </a>

            <a
              href={`mailto:${CONTACT_EMAIL}`}
              data-magnetic="block"
              className={`${CONTACT_BUTTON_CLASSES} border border-black/20 bg-white/80 shadow-sm`}
            >
              <MailIcon className="aspect-square w-5" strokeWidth={1.5} />
              <MagneticLetters text="Email" />
            </a>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
