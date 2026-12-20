"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthModal from "./AuthModal";
import { api, saveDraft } from "@/lib/community/draft";
import type { PlaygroundFile } from "@/lib/playground/protocol";

/**
 * The "Post your animation" button for the playground header.
 * It keeps a copy of the code, then either opens the login popup or goes straight to /submit.
 */
export default function PostAnimationButton({ files }: { files: PlaygroundFile[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function start() {
    saveDraft(files);
    const { data } = await api<{ contributor: { name: string | null } | null }>("/api/auth/me");
    if (data.contributor?.name) router.push("/submit");
    else setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void start()}
        className="cursor-pointer rounded-[0.75rem] border border-black bg-white px-4 py-1 text-black transition hover:bg-black hover:text-white"
      >
        Post your animation
      </button>
      {open ? <AuthModal onClose={() => setOpen(false)} onDone={() => router.push("/submit")} /> : null}
    </>
  );
}
