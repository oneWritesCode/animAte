"use client";
import { ReactLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import React, { useMemo } from "react";

// Pages with their own scrolling areas (the code editor): the browser scrolls natively there.
const NATIVE_SCROLL_PREFIXES = ["/playground"];

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const native = NATIVE_SCROLL_PREFIXES.some((prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`));

  // Lenis stays mounted (so the page tree never remounts), it just stops taking over the wheel and touch.
  const options = useMemo(() => (native ? { smoothWheel: false, syncTouch: false } : {}), [native]);

  return (
    <ReactLenis root options={options}>
      {children}
    </ReactLenis>
  );
}
