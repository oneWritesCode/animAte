"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthModal from "./AuthModal";
import { api } from "@/lib/community/draft";

/**
 * "Add yours": signs the person in first (email, name, socials, code), then sends them to the playground
 * to write the animation. Its "Post your animation" button continues to the form.
 */
export default function AddYoursButton({ className = "", label = "Add yours" }: { className?: string; label?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function start() {
    const { data } = await api<{ contributor: { name: string | null } | null }>("/api/auth/me");
    if (data.contributor?.name) router.push("/playground");
    else setOpen(true);
  }

  return (
    <>
      <button type="button" onClick={() => void start()} className={`rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-85 ${className}`}>
        {label}
      </button>
      {open ? <AuthModal onClose={() => setOpen(false)} onDone={() => router.push("/playground")} /> : null}
    </>
  );
}
