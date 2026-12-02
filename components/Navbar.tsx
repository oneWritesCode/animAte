"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import logo from "../public/images/logo.png";
import VisitorCount from "./VisitorsCount";

// Tweak these
const SOLID_AFTER_PX = 12; // the bar gets its frosted background after this much scrolling
const HIDE_AFTER_PX = 120; // scrolling down past this hides the bar; scrolling up brings it back
const GITHUB_URL = "https://github.com/onewritescode/animate";
const EASE = [0.22, 1, 0.36, 1] as const; // smooth "ease out expo"-style curve

const LINKS = [
  { label: "playground", href: "/playground", external: false },
  { label: "library", href: "/library", external: false },
  { label: "contribution", href: GITHUB_URL, external: true },
];

const LINK_CLASSES =
  "relative block px-1 py-1 capitalize transition-colors duration-300 hover:text-black";

function GitHubIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M18.7503 39.5832C8.33366 42.7082 8.33366 34.3748 4.16699 33.3332M33.3337 45.8332V37.7707C33.4118 36.7773 33.2776 35.7786 32.9399 34.8411C32.6023 33.9035 32.0689 33.0486 31.3753 32.3332C37.917 31.604 44.792 29.1248 44.792 17.7498C44.7915 14.8411 43.6726 12.044 41.667 9.93733C42.6167 7.39255 42.5495 4.57972 41.4795 2.08316C41.4795 2.08316 39.0212 1.354 33.3337 5.1665C28.5587 3.87237 23.5253 3.87237 18.7503 5.1665C13.0628 1.354 10.6045 2.08316 10.6045 2.08316C9.53444 4.57972 9.46729 7.39255 10.417 9.93733C8.39642 12.0596 7.27641 14.882 7.29199 17.8123C7.29199 29.104 14.167 31.5832 20.7087 32.3957C20.0232 33.1039 19.4946 33.9486 19.1572 34.8747C18.8198 35.8007 18.6812 36.7875 18.7503 37.7707V45.8332"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The hamburger: two bars that cross into an X. Only transforms animate. */
function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block h-4 w-4" aria-hidden="true">
      <motion.span
        className="absolute left-0 top-[3px] h-[2px] w-full rounded-full bg-current"
        animate={open ? { y: 4, rotate: 45 } : { y: 0, rotate: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
      />
      <motion.span
        className="absolute left-0 top-[11px] h-[2px] w-full rounded-full bg-current"
        animate={open ? { y: -4, rotate: -45 } : { y: 0, rotate: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
      />
    </span>
  );
}

export function Navbar({ className = "" }: { className?: string }) {
  const pathname = usePathname() ?? "";
  const { scrollY } = useScroll();
  const [isSolid, setIsSolid] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Scroll state only flips at thresholds, so React re-renders a handful of times, not every frame.
  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setIsSolid(latest > SOLID_AFTER_PX);
    setIsHidden(latest > previous && latest > HIDE_AFTER_PX);
  });

  // Close on Escape or a click outside the header.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    const onPointer = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  // Close the menu if the screen grows to the desktop layout.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const onChange = () => query.matches && setMenuOpen(false);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const hidden = isHidden && !menuOpen;
  const isActive = (href: string) => href !== GITHUB_URL && pathname.startsWith(href);

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-2 sm:px-6 sm:pt-3"
        initial={false}
        animate={{ y: hidden ? "-120%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <nav
          aria-label="Main"
          className="relative flex w-full max-w-4xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-4 sm:py-2.5"
        >
          {/* Frosted background. Only opacity and scale animate, which the GPU handles for free. */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl border border-black/10 bg-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-sm"
            initial={false}
            animate={{ opacity: isSolid || menuOpen ? 1 : 0, scale: isSolid || menuOpen ? 1 : 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
          />

          {/* Brand */}
          <Link
            href="/"
            className="relative flex shrink-0 items-center gap-1.5 transition-opacity hover:opacity-90"
            aria-label="animAte home"
          >
            <Image src={logo} alt="" priority className="aspect-square h-6 w-6" />
            <span className="bg-gradient-to-r from-[#F5A67A] to-[#ee4ca8] bg-clip-text font-sans text-lg font-bold uppercase tracking-tight text-transparent sm:text-xl">
              animAte
            </span>
          </Link>

          {/* Desktop links */}
          <ul className="relative hidden items-center gap-4 text-sm sm:flex">
            {LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`${LINK_CLASSES} ${isActive(link.href) ? "text-black" : "text-zinc-600"}`}
                >
                  {link.label}
                  {isActive(link.href) && (
                    // One underline that glides from link to link when the page changes.
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-1 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#F5A67A] to-[#ee4ca8]"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right side */}
          <div className="relative flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-sm shadow-md md:flex">
              <div className="size-2 animate-pulse rounded-full border border-green-500 bg-green-400" />
              <VisitorCount />
            </div>

            <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} className="rounded-xl border border-gray-200 bg-white p-2 shadow-md">
              <Link
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block aspect-square w-4"
                aria-label="GitHub"
              >
                <GitHubIcon className={className} />
              </Link>
            </motion.div>

            {/* Mobile menu button */}
            <motion.button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              whileTap={{ scale: 0.92 }}
              className="flex size-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-zinc-800 shadow-md outline-none focus-visible:ring-2 focus-visible:ring-[#ee4ca8] sm:hidden"
            >
              <MenuIcon open={menuOpen} />
            </motion.button>
          </div>

          {/* Mobile menu */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                id="mobile-menu"
                key="mobile-menu"
                className="absolute inset-x-0 top-full mt-2 origin-top overflow-hidden rounded-2xl border border-black/10 bg-white/90 p-2 shadow-[0_16px_40px_rgba(0,0,0,0.12)] backdrop-blur-md sm:hidden"
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.28, ease: EASE }}
              >
                <ul className="flex flex-col">
                  {LINKS.map((link, index) => (
                    <motion.li
                      key={link.label}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + index * 0.05, duration: 0.3, ease: EASE }}
                    >
                      <Link
                        href={link.href}
                        {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        aria-current={isActive(link.href) ? "page" : undefined}
                        onClick={() => setMenuOpen(false)}
                        className={`block rounded-xl px-3 py-3 text-base capitalize transition-colors active:bg-black/5 ${
                          isActive(link.href) ? "bg-black/5 font-medium text-black" : "text-zinc-700"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
                <motion.div
                  className="mt-1 flex items-center gap-1.5 border-t border-black/5 px-3 pb-1 pt-3 text-sm text-zinc-600"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25, duration: 0.3 }}
                >
                  <div className="size-2 animate-pulse rounded-full border border-green-500 bg-green-400" />
                  <VisitorCount />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </motion.header>
    </MotionConfig>
  );
}

export default Navbar;