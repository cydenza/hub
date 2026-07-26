import { fetchHubJson, toListed } from "./hubJson";
import { discoverMock, mockHubJson } from "./sources/mock";
import { discoverVercel } from "./sources/vercel";
import type { Board, Discovered, LabItem, Listed } from "./types";

/**
 * Names that are obviously not meant for an audience. Deliberately narrow:
 * it only fires on a leading marker, so `fps-test` survives while `test-foo`
 * doesn't. Anything this misses is what HUB_EXCLUDE is for.
 */
const PRIVATE_NAME = /^([._]|(test|tmp|temp|sandbox|scratch)([-_]|$))/i;

function excluded(): Set<string> {
  return new Set(
    (process.env.HUB_EXCLUDE ?? "")
      .split(",")
      .map((slug) => slug.trim())
      .filter(Boolean),
  );
}

function source(): string {
  return (process.env.HUB_SOURCE ?? "mock").toLowerCase();
}

/** L1 - who exists, and where does it live. */
async function discover(): Promise<Discovered[]> {
  const mode = source();
  const found: Discovered[] = [];

  if (mode.includes("mock")) found.push(...discoverMock());

  if (mode.includes("vercel")) {
    const live = await discoverVercel();
    // A real deployment always beats a fixture with the same slug.
    const realSlugs = new Set(live.map((project) => project.slug));
    return [...live, ...found.filter((project) => !realSlugs.has(project.slug))];
  }

  return found;
}

/** L2 - what does each project say about itself. */
async function enrich(found: Discovered[]) {
  const useFixtures = source().includes("mock");

  return Promise.all(
    found.map(async (project) => {
      // Fixture entries answer locally; there is no server to ask.
      const hub = useFixtures
        ? (mockHubJson(project.slug) ?? (source().includes("vercel") ? await fetchHubJson(project.url) : null))
        : await fetchHubJson(project.url);

      return { project, hub };
    }),
  );
}

function byOrderThenName(a: Listed, b: Listed): number {
  if (a.featured !== b.featured) return a.featured ? -1 : 1;
  if (a.order !== b.order) return a.order - b.order;
  return a.slug.localeCompare(b.slug);
}

function byRecency(a: LabItem, b: LabItem): number {
  return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
}

const SEOUL = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/**
 * Last board that resolved cleanly. Lives in module scope, so a warm server
 * can keep serving it when the Vercel API is down or the token has expired -
 * a stale board beats an empty page.
 */
let lastGood: Board | null = null;

export async function getBoard(): Promise<Board> {
  const mode = source();

  try {
    const skip = excluded();
    const found = (await discover()).filter((project) => {
      if (skip.has(project.slug)) {
        console.info(`[hub] skipping ${project.slug} (HUB_EXCLUDE)`);
        return false;
      }
      if (PRIVATE_NAME.test(project.slug)) {
        console.info(`[hub] skipping ${project.slug} (looks private)`);
        return false;
      }
      return true;
    });

    const listed: Listed[] = [];
    const lab: LabItem[] = [];

    for (const { project, hub } of await enrich(found)) {
      if (hub?.hidden) continue;

      if (hub) {
        listed.push(toListed(project, hub));
      } else {
        lab.push({
          slug: project.slug,
          framework: project.framework,
          updatedAt: project.updatedAt,
          url: project.url,
        });
      }
    }

    const stamp = new Date();
    const board: Board = {
      listed: listed.sort(byOrderThenName),
      lab: lab.sort(byRecency),
      syncedAt: SEOUL.format(stamp),
      now: stamp.getTime(),
      source: mode,
      degraded: null,
    };

    lastGood = board;
    return board;
  } catch (error) {
    const reason = error instanceof Error ? error.message : "discovery failed";
    console.error(`[hub] ${reason}`);

    if (lastGood) return { ...lastGood, degraded: reason };

    const stamp = new Date();
    return {
      listed: [],
      lab: [],
      syncedAt: SEOUL.format(stamp),
      now: stamp.getTime(),
      source: mode,
      degraded: reason,
    };
  }
}
