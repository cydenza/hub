/**
 * The handful of things about the owner rather than the projects. Placeholders
 * until you say otherwise - this is the only file to edit for them.
 */
/** Display name in the header and the OG card. */
export const OWNER = "cyden";

/** Taken from this machine's git user.name - verify before the site goes public. */
export const GITHUB = "https://github.com/cydenza";

/** This address ends up on a public page; swap it if it shouldn't be. */
export const MAIL = "cydenza@bluemoonsoft.com";

/** Canonical origin for sitemap, robots and OG tags. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}
