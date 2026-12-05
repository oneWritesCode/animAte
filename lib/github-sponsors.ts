/**
 * Server-side helper: asks GitHub who sponsors you.
 * Only PUBLIC sponsors are returned (people who chose to hide their sponsorship stay hidden).
 * The token never leaves the server, so it is safe to use from the API route.
 */

export interface GithubSponsor {
  login: string;
  name: string;
  avatarUrl: string;
  url: string;
  /** Monthly amount in dollars, 0 for one-time sponsors. */
  monthly: number;
}

const SPONSORABLE_LOGIN = process.env.GITHUB_SPONSORS_LOGIN ?? "onewritescode";

const QUERY = /* GraphQL */ `
  query Sponsors($login: String!) {
    user(login: $login) {
      sponsorshipsAsMaintainer(first: 100, includePrivate: false, activeOnly: true) {
        nodes {
          tier { monthlyPriceInDollars isOneTime }
          sponsorEntity {
            __typename
            ... on User { login name avatarUrl(size: 160) url }
            ... on Organization { login name avatarUrl(size: 160) url }
          }
        }
      }
    }
  }
`;

interface SponsorNode {
  tier: { monthlyPriceInDollars: number; isOneTime: boolean } | null;
  sponsorEntity: { login: string; name: string | null; avatarUrl: string; url: string } | null;
}

export async function fetchGithubSponsors(): Promise<GithubSponsor[]> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return [];

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { login: SPONSORABLE_LOGIN } }),
    // GitHub's rate limit is generous, but there is no reason to ask on every visit.
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);

  const json = (await response.json()) as {
    data?: { user?: { sponsorshipsAsMaintainer?: { nodes: (SponsorNode | null)[] } } };
    errors?: { message: string }[];
  };
  if (json.errors?.length) throw new Error(json.errors[0].message);

  const nodes = json.data?.user?.sponsorshipsAsMaintainer?.nodes ?? [];
  return nodes
    .flatMap((node) => {
      const entity = node?.sponsorEntity;
      if (!entity?.login) return []; // a sponsor type we don't know, or a hidden one
      return [
        {
          login: entity.login,
          name: entity.name || entity.login,
          avatarUrl: entity.avatarUrl,
          url: entity.url,
          monthly: node?.tier && !node.tier.isOneTime ? node.tier.monthlyPriceInDollars : 0,
        },
      ];
    })
    .sort((a, b) => b.monthly - a.monthly);
}
