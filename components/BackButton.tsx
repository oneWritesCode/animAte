"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

/** Goes to the previous page, or to `fallback` when this page was opened directly. */
export function BackButton({ fallback = "/" }: { fallback?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() =>
        window.history.length > 1 ? router.back() : router.push(fallback)
      }
      className="my-4 inline-flex p-2 cursor-pointer items-center gap-2 rounded-xl shadow-sm bg-white pl-2.5 pr-3.5 text-[15px] font-medium text-foreground hover:border-mut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back
    </button>
  );
}
