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

// Organization sponsors need the read:org scope on the token. Without it GitHub rejects the whole
// query, so we ask again with people only (the page keeps working, just without company sponsors).
const buildQuery = (includeOrganizations: boolean) => /* GraphQL */ `
  query Sponsors($login: String!) {
    user(login: $login) {
      sponsorshipsAsMaintainer(first: 100, includePrivate: false, activeOnly: true) {
        nodes {
          tier { monthlyPriceInDollars isOneTime }
          sponsorEntity {
            __typename
            ... on User { login name avatarUrl(size: 160) url }
            ${includeOrganizations ? "... on Organization { login name avatarUrl(size: 160) url }" : ""}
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

type GraphqlResponse = {
  data?: { user?: { sponsorshipsAsMaintainer?: { nodes: (SponsorNode | null)[] } } };
  errors?: { message: string }[];
};

async function runQuery(token: string, includeOrganizations: boolean): Promise<GraphqlResponse> {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: buildQuery(includeOrganizations), variables: { login: SPONSORABLE_LOGIN } }),
    // GitHub's rate limit is generous, but there is no reason to ask on every visit.
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);
  return (await response.json()) as GraphqlResponse;
}

export async function fetchGithubSponsors(): Promise<GithubSponsor[]> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return [];

  let json = await runQuery(token, true);
  if (json.errors?.some((error) => error.message.includes("read:org"))) {
    console.warn("[sponsors] Token has no read:org scope, so company sponsors are skipped. Add the scope to include them.");
    json = await runQuery(token, false);
  }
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