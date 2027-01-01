"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthModal from "./AuthModal";
import { api, saveTarget } from "@/lib/community/draft";

type Target = { type: "builtin" | "community"; id: string };

/**
 * "Improve this": remembers which animation it is, signs the person in if needed, then opens the playground.
 * When they press "Post your animation" there, the form already has this animation selected.
 */
export default function ImproveButton({ target, name }: { target: Target; name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function go() {
    saveTarget({ ...target, name });
    router.push("/playground");
  }

  async function start() {
    const { data } = await api<{ contributor: { name: string | null } | null }>("/api/auth/me");
    if (data.contributor?.name) go();
    else setOpen(true);
  }

  return (
    <>
      <button type="button" onClick={() => void start()} className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-medium transition hover:bg-zinc-50">
        Improve this
      </button>
      {open ? <AuthModal onClose={() => setOpen(false)} onDone={go} /> : null}
    </>
  );
}
