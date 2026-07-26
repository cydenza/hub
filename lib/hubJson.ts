import { z } from "zod";
import type { Bi, Listed, Discovered } from "./types";

/**
 * The contract a project opts into. Everything except `hub` is optional, and
 * name/tagline accept a plain string when you don't care about both languages.
 */
const bilingual = z.union([
  z.string(),
  z.object({ ko: z.string(), en: z.string() }),
]);

export const hubJsonSchema = z.object({
  hub: z.literal(1),
  name: bilingual.optional(),
  tagline: bilingual.optional(),
  tags: z.array(z.string()).max(8).optional(),
  status: z.enum(["live", "beta", "wip"]).optional(),
  accent: z
    .string()
    .regex(/^#[0-9a-fA-F]{3,8}$/, "accent must be a hex colour")
    .optional(),
  order: z.number().optional(),
  featured: z.boolean().optional(),
  hidden: z.boolean().optional(),
});

export type HubJson = z.infer<typeof hubJsonSchema>;

function bi(value: string | Bi | undefined, fallback: string): Bi {
  if (!value) return { ko: fallback, en: fallback };
  if (typeof value === "string") return { ko: value, en: value };
  return value;
}

/** Turns "cdy-trader-angr" into "cdy trader angr" for a passable fallback. */
function humanise(slug: string): string {
  return slug.replace(/[-_]+/g, " ").trim();
}

const TIMEOUT_MS = 2000;

/**
 * Asks one project for its hub.json. A project that doesn't answer isn't an
 * error - it just means the project hasn't opted in yet, so it lands in the
 * lab instead. Runs server-side, so same-origin rules never apply.
 */
export async function fetchHubJson(url: string): Promise<HubJson | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(new URL("/hub.json", url).toString(), {
      signal: ctl.signal,
      headers: { accept: "application/json" },
      next: { revalidate: 600, tags: ["projects"] },
    });

    if (!res.ok) return null;

    const parsed = hubJsonSchema.safeParse(await res.json());
    if (!parsed.success) {
      // A malformed file demotes that one project and nothing else.
      console.warn(`[hub] ignoring invalid hub.json at ${url}: ${parsed.error.issues[0]?.message}`);
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Merges a discovered deployment with what its hub.json declared. */
export function toListed(found: Discovered, hub: HubJson): Listed {
  return {
    slug: found.slug,
    name: bi(hub.name, humanise(found.slug)),
    tagline: bi(hub.tagline, ""),
    stack: hub.tags ?? (found.framework ? [found.framework] : []),
    tier: hub.status ?? "live",
    state: found.state,
    host: found.host,
    url: found.url,
    accent: hub.accent,
    order: hub.order ?? 100,
    featured: hub.featured ?? false,
  };
}
