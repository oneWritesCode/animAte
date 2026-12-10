"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const BUTTON_PULL = 0.35; // how far the button follows the cursor (0..1)
const LABEL_PULL = 0.2; // how far the text follows it

// Plain inline styles, so this works in any project (no Tailwind or CSS file needed).
const fieldStyle = { display: "grid", placeItems: "center", width: 240, height: 150 } as const;
const buttonStyle = {
  padding: "14px 30px",
  border: 0,
  borderRadius: 999,
  background: "#18181b",
  color: "#fff",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
} as const;
const labelStyle = { display: "inline-block" } as const;

export default function MagneticButton() {
  const fieldRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const field = fieldRef.current;
    const button = buttonRef.current;
    const label = labelRef.current;
    if (!field || !button || !label) return;

    const context = gsap.context(() => {
      const springOptions = { duration: 0.8, ease: "elastic.out(1, 0.45)" };
      const followOptions = { duration: 0.4, ease: "power3.out" };

      const moveButtonX = gsap.quickTo(button, "x", springOptions);
      const moveButtonY = gsap.quickTo(button, "y", springOptions);
      const moveLabelX = gsap.quickTo(label, "x", followOptions);
      const moveLabelY = gsap.quickTo(label, "y", followOptions);

      const handlePointerMove = (event: PointerEvent) => {
        const bounds = button.getBoundingClientRect();
        const offsetX = event.clientX - (bounds.left + bounds.width / 2);
        const offsetY = event.clientY - (bounds.top + bounds.height / 2);
        moveButtonX(offsetX * BUTTON_PULL);
        moveButtonY(offsetY * BUTTON_PULL);
        moveLabelX(offsetX * LABEL_PULL);
        moveLabelY(offsetY * LABEL_PULL);
      };

      const handlePointerLeave = () => {
        moveButtonX(0);
        moveButtonY(0);
        moveLabelX(0);
        moveLabelY(0);
      };

      field.addEventListener("pointermove", handlePointerMove);
      field.addEventListener("pointerleave", handlePointerLeave);

      return () => {
        field.removeEventListener("pointermove", handlePointerMove);
        field.removeEventListener("pointerleave", handlePointerLeave);
      };
    }, field);

    return () => context.revert();
  }, []);

  return (
    <div ref={fieldRef} style={fieldStyle}>
      <button
        ref={buttonRef}
        type="button"
        style={buttonStyle}
      >
        <span ref={labelRef} style={labelStyle}>
          Hover me
        </span>
      </button>
    </div>
  );
}
