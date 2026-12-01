"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { MagneticLetters, useMagneticField } from "../components/Magnetic";
import { FEATURES, STATS } from "./about-library/content";
import { LibraryStage } from "./about-library/LibraryStage";

// Below `lg` the layout is one centred column. From `lg` it is two columns with the text on the right.

export default function AboutLibrary() {
  const sectionRef = useRef<HTMLElement>(null);
  useMagneticField(sectionRef);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="about-library"
        className="relative mx-auto w-full max-w-6xl overflow-x-clip px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-12 lg:px-8 lg:pb-28"
      >
        <div className="grid items-center gap-8 sm:gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="w-full lg:scale-110"
          >
            <LibraryStage />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center lg:text-right"
          >
            <p className="text-sm font-bold uppercase tracking-tighter sm:text-base lg:text-lg leading-none">
              <MagneticLetters
                text="The library"
                gradient="linear-gradient(90deg, var(--color-secondary), var(--color-secondary-light))"
              />
            </p>
            <h2 className="mt-1 text-[1.75rem] font-semibold leading-[0.9] tracking-tighter min-[400px]:text-3xl sm:text-4xl md:text-5xl xl:text-6xl">
              <MagneticLetters text=" Motion you can feel before you copy it." />
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm tracking-tighter sm:mt-4 sm:text-base lg:ml-auto lg:mr-0">
              <MagneticLetters text=" A growing collection of hand-built animations for buttons, loaders, text, cards and backgrounds. Pick one, see it move, and take it home." />
            </p>

            <ul className="mt-6 grid gap-x-6 gap-y-4 text-left sm:mt-8 sm:grid-cols-2 sm:gap-y-2 lg:text-right">
              {FEATURES.map((feature) => (
                <li
                  key={feature.title}
                  className="flex gap-3 lg:flex-row-reverse"
                >
                  <span className="mt-1 flex h-4 aspect-square shrink-0 items-center justify-center rounded-full border border-[var(--color-primary)]/10 bg-[var(--color-secondary)]/10 text-[var(--color-pink)]">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3 w-3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      aria-hidden="true"
                    >
                      <path d="m5 12 5 5 9-10" />
                    </svg>
                  </span>

                  <div>
                    <p className="text-sm font-medium sm:text-base">
                      <MagneticLetters text={feature.title} />
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm">
                      <MagneticLetters text={feature.text} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-col items-center gap-5 sm:gap-6 lg:items-end lg:flex-row lg:justify-end">
              <dl className="flex flex-wrap items-start justify-center gap-x-6 gap-y-3 sm:gap-x-8 lg:justify-end">
                {STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col-reverse text-center"
                  >
                    <dt className="text-xs leading-none">
                      <MagneticLetters text={stat.label} />
                    </dt>
                    <dd className="text-xl font-semibold tracking-tight sm:text-2xl">
                      <MagneticLetters text={stat.value.toString()} />
                    </dd>
                  </div>
                ))}
              </dl>

              <Link
                href="/library"
                data-magnetic="block"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--foreground)] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:shadow-lg min-[400px]:w-auto sm:px-6"
              >
                <MagneticLetters text="Browse the library" />
                <span aria-hidden>{"->"}</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
