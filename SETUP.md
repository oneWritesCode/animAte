# Contributions: update (v2)

Copy the files from this zip over your project (same folder paths). Nothing here pushes anything.

## 1. Delete the old pages
Delete `app/community` and `app/api/profile` (replaced by `app/contribution` and `app/api/social`).

## 2. Database (one new column)
```
npx prisma migrate dev --name contribution_kinds
npx prisma generate
```
Restart `npm run dev` completely afterwards. Commit `lib/generated/prisma` and `prisma/migrations`.

## 3. What changed
- **Socials**: GitHub and X accept a username or a whole link. Links are turned into the username,
  wrong sites, emails and non-profile links are refused. GitHub accounts are checked against GitHub
  itself (set `GITHUB_TOKEN` in `.env` so you don't hit its 60-per-hour limit). X can't be checked for
  free, so for X the format is checked and the person gets a link to open and confirm.
- **Sign-in popup**: email + name + GitHub + X first, then the 6-digit code.
- **/contribution**: browse, search, filter (all / new / improvements). `/contribution/<slug>` has the
  code, contributors and history. Admin emails also see the review queue on /contribution.
- **Form** has two options: a new animation (name, category, tags, description) or an improvement
  (pick the animation, say what changed; it is added to that animation's history).
- **Email to you** (every address in `ADMIN_EMAILS`) on every submission, with a "Review it" button.
- Declining removes it from the site and frees its name.

## 4. Two small edits in your own files
`components/Library.tsx`: so community animations show up in the library search.
```tsx
import CommunityMatches from "./community/CommunityMatches";
// ...right above the line {items.length === 0 ? (  <EmptyResults .../>  ) : ( ...grid... )}:
<CommunityMatches query={query} />
```
`app/sitemap.ts`: add to the `pages` list
```ts
{ url: `${SITE_URL}/contribution`, changeFrequency: "daily", priority: 0.6 },
```
Optional: a "Contributions" link in your navbar pointing to `/contribution`.

## 5. Env (unchanged)
`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AUTH_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_EMAILS`,
plus optional `GITHUB_TOKEN`. Also run `npm install nodemailer && npm install -D @types/nodemailer` if not done.
