import { asString } from "./http";
import { checkSocial } from "./socials-server";

/** The "who are you" part of signing up: a name, plus an optional GitHub and X handle. */
export type Profile = { name: string; github: string | null; twitter: string | null };
export type ProfileCheck = { ok: true; profile: Profile } | { ok: false; error: string; field: "name" | "github" | "twitter" };

/**
 * Cleans and verifies the profile the person typed.
 * Links become usernames ("https://github.com/x/y" -> "x"), wrong sites and made-up GitHub accounts are refused.
 */
export async function checkProfile(body: Record<string, unknown>): Promise<ProfileCheck> {
  const name = asString(body.name, 60).replace(/\s+/g, " ");
  if (name.length < 2) return { ok: false, field: "name", error: "Enter your name. It is shown next to your animation." };

  const [github, twitter] = await Promise.all([
    checkSocial("github", asString(body.github, 200)),
    checkSocial("twitter", asString(body.twitter, 200)),
  ]);
  if (!github.ok) return { ok: false, field: "github", error: github.error };
  if (!twitter.ok) return { ok: false, field: "twitter", error: twitter.error };

  return { ok: true, profile: { name, github: github.handle, twitter: twitter.handle } };
}
