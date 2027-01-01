"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  MotionConfig,
  easeInOut,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import logo from "../public/images/logo.png";
import VisitorCount from "./VisitorsCount";
import { GitHubIcon } from "./icons";

const SOLID_AFTER_PX = 12;
const HIDE_AFTER_PX = 120;
const GITHUB_URL = "https://github.com/onewritescode/animate";
const EASE = [0.22, 1, 0.36, 1] as const;

const LINKS = [
  { label: "playground", href: "/playground", external: false },
  { label: "library", href: "/library", external: false },
  { label: "contribution", href: "/contribution", external: false },
];

const LINK_CLASSES =
  "relative block px-1 py-1 capitalize transition-colors duration-300 hover:text-black";

/** The hamburger: two bars that cross into an X. Only transforms animate. */
function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block h-4 w-4" aria-hidden="true">
      <motion.span
        className="absolute left-0 top-[3px] h-[2px] w-full rounded-full bg-current"
        animate={open ? { y: 4, rotate: 45 } : { y: 0, rotate: 0 }}
        transition={{ duration: 1.2, ease: EASE }}
      />
      <motion.span
        className="absolute left-0 top-[11px] h-[2px] w-full rounded-full bg-current"
        animate={open ? { y: -4, rotate: -45 } : { y: 0, rotate: 0 }}
        transition={{ duration: 1.2, ease: EASE }}
      />
    </span>
  );
}

export function Navbar() {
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
        className="fixed inset-x-0 top-0 z-50 flex justify-center px-2 pt-1 sm:px-6 sm:pt-3"
        initial={false}
        animate={{ y: hidden ? "-120%" : "0%" }}
        transition={{ duration: 0.8, ease: easeInOut }}
      >
        <nav
          aria-label="Main"
          className="relative flex w-full max-w-4xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-4 sm:py-2.5"
        >
          {/* Frosted background. Only opacity and scale animate, which the GPU handles for free. */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl border border-black/10 bg-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xs"
            initial={false}
            animate={{ opacity: isSolid || menuOpen ? 1 : 0, scale: isSolid || menuOpen ? 1 : 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
          />

          {/* Brand */}
          <Link
            href="/"
            className="relative flex shrink-0 items-center transition-opacity hover:opacity-90"
            aria-label="animAte home"
          >
            <Image src={logo} alt="" priority className="aspect-square h-5 w-6" />
            <span className="bg-gradient-to-r from-[#F5A67A] to-[#ee4ca8] bg-clip-text font-sans text-lg font-bold uppercase tracking-tight text-transparent sm:text-xl -translate-x-1">
              nimAte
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

            <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} className="size-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white p-2 shadow-md">
              <Link
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block aspect-square w-4"
                aria-label="GitHub"
              >
                <GitHubIcon className="size-4" />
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
              className="flex size-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-zinc-800 shadow-md outline-none focus-visible:ring-2 focus-visible:ring-[#ee4ca8] sm:hidden cursor-pointer"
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
                        className={`block rounded-xl px-3 py-1 text-base capitalize transition-colors active:bg-black/5 ${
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