import type { AnimationItem } from "@/lib/types";

export const SITE_NAME = "animAte";
export const SITE_TAGLINE =
  "Free open source animation library for CSS, React, GSAP and Framer Motion";
export const SITE_DESCRIPTION =
  "animAte is a free, open source library of hundreds of copy-paste web animations: CSS loaders, hover buttons, text effects and backgrounds, plus React components built with GSAP and Framer Motion. Preview each one live and copy the code.";
export const GITHUB_URL = "https://github.com/onewritescode/animate";
export const AUTHOR_NAME = "Deepak";
export const X_HANDLE = "@triordeep";

function resolveSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).origin; // also removes any trailing slash or path
  } catch {
    return "http://localhost:3000";
  }
}

export const SITE_URL = resolveSiteUrl();

export const CATEGORY_LABEL: Record<AnimationItem["category"], string> = {
  entrance: "Entrance",
  attention: "Attention",
  hover: "Hover",
  loaders: "Loader",
  text: "Text",
  background: "Background",
};

export function frameworkOf(item: AnimationItem): string {
  if (item.source === "css") return "CSS";
  const names: Record<string, string> = {
    "framer-motion": "Framer Motion",
    gsap: "GSAP",
    react: "React",
  };
  return (
    item.dependencies.map((dep) => names[dep] ?? dep).join(" + ") || "React"
  );
}

export function animationPath(item: AnimationItem) {
  return `/animations/${item.id}`;
}

/** A plain-language description that search engines and AI assistants can quote. */
export function describeAnimation(item: AnimationItem): string {
  const kind = CATEGORY_LABEL[item.category].toLowerCase();
  const how =
    item.source === "css"
      ? "pure CSS, no JavaScript needed"
      : `a React component using ${frameworkOf(item)}`;
  return `${item.name} is a free ${kind} animation for websites, built with ${how}. Preview it live and copy the code from animAte, the open source animation library.`;
}
