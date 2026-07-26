export type Locale = "ko" | "en";

/** Text that exists in both languages. */
export type Bi = Record<Locale, string>;

/** What a project says about itself, once it ships a hub.json. */
export type Tier = "live" | "beta" | "wip";

/** Deployment health, straight from Vercel's readyState. */
export type State = "READY" | "BUILDING" | "ERROR" | "QUEUED" | "UNKNOWN";

/** A project that earned a panel on the board. */
export type Listed = {
  slug: string;
  name: Bi;
  tagline: Bi;
  stack: string[];
  tier: Tier;
  state: State;
  host: string;
  url: string;
  accent?: string;
  order: number;
  featured: boolean;
};

/** A deployed project with no hub.json - listed by name only. */
export type LabItem = {
  slug: string;
  framework: string;
  /** Epoch ms of the last production deploy, or null if Vercel didn't say. */
  updatedAt: number | null;
  url: string;
};

/** What one discovery source hands back, before hub.json enrichment. */
export type Discovered = {
  slug: string;
  url: string;
  host: string;
  framework: string;
  state: State;
  updatedAt: number | null;
};

export type Board = {
  listed: Listed[];
  lab: LabItem[];
  /** Formatted in Asia/Seoul on the server so it can't drift on hydration. */
  syncedAt: string;
  /** Same instant as `syncedAt`, for rendering relative deploy ages. */
  now: number;
  source: string;
  /** Set when the live source failed and this is a fallback render. */
  degraded: string | null;
};
