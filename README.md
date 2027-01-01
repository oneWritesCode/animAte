# animAte

A free, open source library of copy-paste web animations in CSS, React, GSAP and Framer Motion. Preview each one live, copy the code, or edit it in the browser playground.

## Contents
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Using an animation](#using-an-animation)
- [Adding an animation](#adding-an-animation)
- [Routes](#routes)
- [Sponsors, database and analytics](#sponsors-database-and-analytics)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Features
- 188 animations: 100 pure CSS and 88 React components
- Search, category filters, sorting and favourites (saved in your browser)
- Live previews and one-click code copy
- Playground with a code editor and a draggable, resizable preview
- Light and dark theme
- SEO: per-animation pages, sitemap, robots, JSON-LD, Open Graph image and `llms.txt`

| Category   | CSS | React |
|------------|----:|------:|
| Entrance   |  24 |     1 |
| Attention  |  20 |     2 |
| Hover      |  16 |    16 |
| Loaders    |  20 |    68 |
| Text       |  12 |     1 |
| Background |   8 |     0 |

## Tech stack
| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion, GSAP, Lenis (smooth scroll) |
| Playground | CodeMirror 6, Sucrase, esbuild, sandboxed iframe |
| Data | Prisma 7 with Neon Postgres (set up, not yet used by any page) |
| Analytics | Vercel Analytics, GoatCounter, Umami |

## Getting started
You need Node.js 20.19+ (or 22.12+) and npm. No database or API keys are needed to run the site.

```bash
git clone https://github.com/oneWritesCode/animAte.git
cd animAte
npm install
npm run dev
```

Open http://localhost:3000. `npm run dev` first generates the animation registry and playground runtime.

## Environment variables
All are optional for local development. Put them in `.env.local` (ignored by git).

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public site address for SEO links. Falls back to the Vercel URL, then localhost |
| `GITHUB_TOKEN` | Loads GitHub Sponsors. Add `read:org` to include organisation sponsors. Without a token the list is empty |
| `GITHUB_SPONSORS_LOGIN` | Account whose sponsors are shown (default `onewritescode`) |
| `DATABASE_URL` | Pooled Postgres URL used by the Prisma client |
| `DATABASE_URL_UNPOOLED` | Direct Postgres URL used by the Prisma CLI |

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type check with `tsc --noEmit` (run `npx next typegen` once first) |
| `npm run registry` | Validate component animations and rebuild the registry |
| `npm run playground:runtime` | Rebuild the playground bundle |

## Project structure
```
app/                  Pages, API route, SEO files
components/           UI (playground/ and about-library/ hold their own parts)
context/              Theme provider
lib/
  animations/css/     CSS animations, one file per category
  animations/tsx/     React animations, one folder each
  playground/         Iframe runtime, message protocol, starter code
  types.ts            Shared types
  site.ts             Site name, links, descriptions
prisma/               Schema and migrations
scripts/              Registry and playground build scripts
public/               Images and SVG components
```

Generated and ignored by git, so do not edit: `lib/animations/registry.generated.ts`, `public/r/`, `public/playground-runtime.js`, `public/playground-tailwind.js`.

## How it works

### Two kinds of animation
- **CSS**: objects in `lib/animations/css/*.ts`. `build()` turns each into CSS and HTML.
- **React**: folders in `lib/animations/tsx/`. `scripts/build-registry.ts` writes metadata and lazy preview loaders to `registry.generated.ts`, and the source code to `public/r/<id>.json`. The code is fetched only when needed, which keeps the library page light.

`lib/animations/index.ts` merges both into `allAnimations`.

### Playground
1. `scripts/build-playground-runtime.ts` bundles React, GSAP, Framer Motion and Sucrase for the iframe, and copies the Tailwind browser build.
2. The page sends your files to the iframe with `postMessage` (`run`).
3. The iframe compiles them, renders the default export of `index.tsx`, and replies `ready`, `rendered` or `error`.

You can import `react`, `react-dom`, `framer-motion`, `gsap` and its common plugins, and your own local files. To allow another package, add it to `EXTERNAL_MODULES` in `lib/playground/runtime-entry.ts`.

`/playground/<id>` opens React animations only.

## Using an animation
1. Open the library and pick an animation.
2. **CSS**: copy the CSS into your stylesheet and the HTML into your markup.
3. **React**: run the shown `npm install` command if any, then copy the files into your project. Many components use Tailwind classes, so set up Tailwind if the styles are missing.
4. **React with the shadcn CLI**: copy the `npx shadcn@latest add …/r/shadcn/<id>.json` command from the code panel. It installs the dependencies and puts the files in `components/animate/<id>/`.

## Adding an animation

### React component
Create `lib/animations/tsx/my-animation/` with two files.

`index.tsx`:
```tsx
export default function MyAnimation() {
  return <div className="size-16 animate-pulse rounded-xl bg-rose-400" />;
}
```

`meta.ts`:
```ts
import type { ComponentAnimationMeta } from "@/lib/types";

export default {
  id: "my-animation",
  name: "My Animation",
  category: "loaders", // entrance | attention | hover | loaders | text | background
  date: 1796713200000, // Date.now() when added; drives the "New" badge and sorting
  tags: ["pulse", "loader"],
  dependencies: [], // e.g. ["gsap"] or ["framer-motion"]
} satisfies ComponentAnimationMeta;
```

Then run `npm run registry`. It stops with an error if:
- `index.tsx` or its default export is missing
- a required field is missing, `tags` is empty, or `date` is not a number
- `id` is not kebab-case or is already used
- a file uses an `@/` import or a relative import outside its folder
- `dependencies` does not match the packages imported (`react` and `react-dom` are implied)

Keep the folder name and `id` easy to match. Extra `.css` or `.ts` files in the folder are copied along with the component.

### CSS animation
Add an object to the matching file, for example `lib/animations/css/hover.ts`:
```ts
{
  id: "tilt",
  name: "Tilt Hover",
  category: "hover",
  date: 1796713200000,
  tags: ["css", "hover"],
  classBody: `${box}\n  transition: transform 0.3s ease;`,
  hoverBody: `  transform: rotate(6deg);`,
}
```
Other fields: `keyframes`, `duration`, `easing`, `infinite`, `extraCss`, `html`, `kind`, `previewText`. Keep `id` unique; CSS ids are not checked automatically.

### Checklist
- Looks good at card size
- Respects `prefers-reduced-motion` where possible
- Opens in the playground (React only)

## Routes
| Route | Content |
|---|---|
| `/` | Landing page |
| `/library` | All animations |
| `/animations/[id]` | One animation |
| `/playground` | Blank playground |
| `/playground/[id]` | Playground loaded with a React animation |
| `/license`, `/terms`, `/privacy`, `/privacy-policy` | Legal pages |
| `/api/sponsors` | Public GitHub sponsors, cached for an hour |
| `/llms.txt`, `/sitemap.xml`, `/robots.txt` | For search engines and AI tools |

## Sponsors, database and analytics
- **Sponsors** come from the GitHub GraphQL API (`lib/github-sponsors.ts`).
- **Database**: `prisma/schema.prisma` has a `Sponsor` model and `lib/prisma.ts` creates the client, but nothing uses them yet. To work on it:
  ```bash
  npx prisma migrate dev
  npx prisma generate
  ```
- **Analytics** IDs are hardcoded in `app/layout.tsx` and `components/VisitorsCount.tsx`. **If you fork this project, replace or remove them.**

## Deployment
On Vercel:
1. Import the repository.
2. Add the environment variables you need.
3. Deploy. `prebuild` generates the required files automatically.

Elsewhere: `npm run build && npm start`.

## Troubleshooting
| Problem | Fix |
|---|---|
| `registry.generated` not found | `npm run registry` |
| Playground stays blank | `npm run playground:runtime` |
| "Failed to fetch Geist" during build | The build needs access to Google Fonts |
| Sponsors list is empty | Set `GITHUB_TOKEN` and check the server logs |
| New animation not showing | `npm run registry`, then restart the dev server |

## Contributing
1. Fork and create a branch.
2. Make your change.
3. Run `npm run lint`, `npm run typecheck` and `npm run build`. CI runs the same checks on every pull request.
4. Write a commit message that says what changed, for example `add typewriter text animation`, not `fix`.
5. Open a pull request.

## License
[MIT](LICENSE) © 2026 Deepak ([@oneWritesCode](https://github.com/oneWritesCode))
