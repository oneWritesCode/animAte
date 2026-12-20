/** A contributor's name, with links to their GitHub and X when they shared them. */
export default function Credit({ name, github, twitter }: { name: string | null; github?: string | null; twitter?: string | null }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2">
      <span className="font-medium">{name ?? "Anonymous"}</span>
      {github ? <a href={`https://github.com/${github}`} target="_blank" rel="noopener noreferrer" className="text-xs text-zinc-500 underline">GitHub</a> : null}
      {twitter ? <a href={`https://x.com/${twitter}`} target="_blank" rel="noopener noreferrer" className="text-xs text-zinc-500 underline">X</a> : null}
    </span>
  );
}
