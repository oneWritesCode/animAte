import { allAnimations } from "@/lib/animations";
import { CATEGORY_LABEL, GITHUB_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL, animationPath, frameworkOf } from "@/lib/site";
import type { AnimationCategory } from "@/lib/types";

/**
 * /llms.txt: a short, plain-text map of the site for AI assistants (see llmstxt.org).
 * It is generated from the animation list, so it never goes out of date.
 */
export function GET() {
  const byCategory = new Map<AnimationCategory, typeof allAnimations>();
  for (const item of allAnimations) {
    byCategory.set(item.category, [...(byCategory.get(item.category) ?? []), item]);
  }

  const sections = [...byCategory.entries()].map(([category, items]) => {
    const lines = items.map(
      (item) => `- [${item.name}](${SITE_URL}${animationPath(item)}): ${frameworkOf(item)} ${CATEGORY_LABEL[category].toLowerCase()} animation`,
    );
    return `## ${CATEGORY_LABEL[category]} animations\n\n${lines.join("\n")}`;
  });

  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} is free to use. Every animation page shows a live preview and the full source code, so you can copy it into your own project. React animations use GSAP or Framer Motion; CSS animations need no JavaScript.

## Main pages

- [Animation library](${SITE_URL}/library): browse, search and filter every animation
- [Playground](${SITE_URL}/playground): edit React animations live in the browser
- [Source code on GitHub](${GITHUB_URL}): open source, contributions welcome

${sections.join("\n\n")}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
