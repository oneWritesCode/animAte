"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import AuthModal from "./AuthModal";
import { api } from "@/lib/community/draft";

/**
 * The "Add yours" flow: signs the person in first (email, name, socials, code), then sends them to the
 * playground to write the animation. Its "Post your animation" button continues to the form.
 * Returns `start` for any button and `modal` to render next to it.
 */
export function useAddYours() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function start() {
    const { data } = await api<{ contributor: { name: string | null } | null }>("/api/auth/me");
    if (data.contributor?.name) router.push("/playground");
    else setOpen(true);
  }

  // Portalled to <body>, so a moving or clipped parent (a grid card) never traps the fixed overlay.
  const modal = open ? createPortal(<AuthModal onClose={() => setOpen(false)} onDone={() => router.push("/playground")} />, document.body) : null;
  return { start: () => void start(), modal };
}

export default function AddYoursButton({
  className = "rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-85",
  label = "Add yours",
  children,
}: {
  className?: string;
  label?: string;
  /** Replaces the label, e.g. an icon and text. */
  children?: ReactNode;
}) {
  const { start, modal } = useAddYours();
  return (
    <>
      <button type="button" onClick={start} className={className}>
        {children ?? label}
      </button>
      {modal}
    </>
  );
}
