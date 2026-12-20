import ReviewCard from "./ReviewCard";
import { asFiles, builtInInfo, listPending } from "@/lib/community/queries";

/** Everything waiting for review, as cards with Approve / Reject. Render it only for admins. */
export default async function ReviewQueue() {
  const waiting = await listPending();
  if (!waiting.length) return <p className="text-sm text-zinc-500">All caught up. Nothing is waiting for review.</p>;

  return (
    <div className="space-y-6">
      {waiting.map((version) => {
        const original = builtInInfo(version.animation.builtInId);
        const isImprovement = Boolean(original) || version.number > 1;
        return (
          <ReviewCard
            key={version.id}
            versionId={version.id}
            kind={isImprovement ? "improvement" : "new"}
            title={isImprovement ? `Improvement to ${version.animation.name}` : version.animation.name}
            meta={`${version.animation.category} · v${version.number}`}
            message={version.message}
            author={{ name: version.author.name ?? "Someone", email: version.author.email, github: version.author.github, twitter: version.author.twitter }}
            files={asFiles(version.files)}
            previousFiles={version.parent ? asFiles(version.parent.files) : null}
            originalHref={original?.href}
          />
        );
      })}
    </div>
  );
}
