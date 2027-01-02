import { Suspense } from "react";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import AddYoursButton from "@/components/community/AddYoursButton";
import ContributionBrowser, {
  type BrowseItem,
} from "@/components/community/ContributionBrowser";
import ReviewQueue from "@/components/community/ReviewQueue";
import { getContributor, isAdminEmail } from "@/lib/community/auth";
import {
  listContributions,
  summarizeContributors,
  type ContributionCard,
} from "@/lib/community/queries";

export const metadata: Metadata = {
  title: "Community Creations · animAte",
  description:
    "Animations and improvements posted by the animAte community, each with its creator and full history.",
};

const TOP_CONTRIBUTORS = 7;

export default function ContributionPage() {
  return (
    <main className="ca-page">
      <BackButton />
      <Suspense fallback={<Header />}>
        <Content />
      </Suspense>
    </main>
  );
}

// "Dec 20", with the year only when it isn't this year, so it fits on the card's footer.
const shortDate = (value: Date) =>
  value.toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    ...(value.getFullYear() === new Date().getFullYear()
      ? {}
      : { year: "numeric" }),
  });

function toBrowseItem(card: ContributionCard): BrowseItem {
  return {
    slug: card.slug,
    name: card.name,
    category: card.category,
    description: card.description,
    tags: card.tags,
    improves: card.improves,
    versions: card.versions,
    contributors: card.contributors,
    updated: shortDate(card.updatedAt),
    history: card.history.map((version) => ({
      number: version.number,
      message: version.message,
      date: shortDate(version.createdAt),
      author: version.author.name ?? "Anonymous",
      authorId: version.author.id,
    })),
  };
}

async function Content() {
  const [person, contributions] = await Promise.all([
    getContributor(),
    listContributions({ includeAll: true }),
  ]);
  const people = summarizeContributors(contributions);
  const stats = {
    animations: contributions.length,
    contributors: people.length,
    versions: contributions.reduce((total, card) => total + card.versions, 0),
  };

  return (
    <>
      <Header stats={stats} />
      {/* Only you (an email in ADMIN_EMAILS) see the review queue here. */}
      {person && isAdminEmail(person.email) ? (
        <section className="ca-review">
          <h2>Waiting for your review</h2>
          <ReviewQueue />
        </section>
      ) : null}
      <ContributionBrowser
        items={contributions.map(toBrowseItem)}
        people={people.slice(0, TOP_CONTRIBUTORS)}
      />
    </>
  );
}

/** Title, description, numbers and "Add yours". Without stats it is the loading state. */
function Header({
  stats,
}: {
  stats?: { animations: number; contributors: number; versions: number };
}) {
  const numbers = stats
    ? ([
        [stats.animations, stats.animations === 1 ? "animation" : "animations"],
        [
          stats.contributors,
          stats.contributors === 1 ? "contributor" : "contributors",
        ],
        [stats.versions, stats.versions === 1 ? "version" : "versions"],
      ] as const)
    : null;
  return (
    <header className="ca-head">
      <div>
        <h1>
          Community <span>Creations</span>
        </h1>
        <p>
          Every animation here was sent in, reviewed by hand, and keeps its
          author&rsquo;s name on every version.
        </p>
      </div>
      <div>
        <dl className="ca-stats" aria-busy={!numbers}>
          {(
            numbers ?? [
              ["–", "animations"],
              ["–", "contributors"],
              ["–", "versions"],
            ]
          ).map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="ca-add">
          <AddYoursButton className="ca-btn">
            <Plus className="ca-ic" aria-hidden="true" />
            Add yours
          </AddYoursButton>
        </div>
      </div>
    </header>
  );
}
