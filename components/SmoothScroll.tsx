"use client";
import { ReactLenis } from "lenis/react";
<<<<<<< Updated upstream
import React from "react";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root>
=======
import { usePathname } from "next/navigation";
import React, { Suspense, useEffect, useMemo, useState } from "react";

// Pages with their own scrolling areas (the code editor): the browser scrolls natively there.
const NATIVE_SCROLL_PREFIXES = ["/playground"];

function PathnameWatcher({ onNativeChange }: { onNativeChange: (native: boolean) => void }) {
  const pathname = usePathname();
  const native = NATIVE_SCROLL_PREFIXES.some((prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`));

  useEffect(() => {
    onNativeChange(native);
  }, [native, onNativeChange]);

  return null;
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [native, setNative] = useState(false);

  // Lenis stays mounted (so the page tree never remounts), it just stops taking over the wheel and touch.
  const options = useMemo(() => (native ? { smoothWheel: false, syncTouch: false } : {}), [native]);

  return (
    <ReactLenis root options={options}>
      <Suspense fallback={null}>
        <PathnameWatcher onNativeChange={setNative} />
      </Suspense>
>>>>>>> Stashed changes
      {children}
    </ReactLenis>
  );
}