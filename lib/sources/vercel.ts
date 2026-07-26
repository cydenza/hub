import type { Discovered, State } from "../types";

const API = "https://api.vercel.com/v10/projects";
const PAGE_LIMIT = 100;
const MAX_PAGES = 3;

/**
 * The docs type `alias`, `targets` and `latestDeployments` as bare
 * array/object, and the exact shape shifts with token scope. So every read
 * below is defensive: try the places a production hostname can hide, in
 * order of how canonical it is, and give up quietly rather than throwing.
 */
type Loose = Record<string, unknown>;

function asRecord(value: unknown): Loose | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Loose)
    : null;
}

/** `alias` entries are sometimes strings, sometimes `{ domain }`. */
function hostnames(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      if (typeof entry === "string") return entry;
      const rec = asRecord(entry);
      const domain = rec?.domain ?? rec?.alias;
      return typeof domain === "string" ? domain : null;
    })
    .filter((host): host is string => Boolean(host));
}

/**
 * A custom domain beats a vercel.app one, and among equals the shortest wins -
 * that's the bare `<name>.vercel.app` rather than the
 * `<name>-<hash>-<scope>.vercel.app` variants.
 */
function pickHost(candidates: string[]): string | null {
  if (!candidates.length) return null;
  const sorted = [...candidates].sort((a, b) => a.length - b.length);
  return sorted.find((host) => !host.endsWith(".vercel.app")) ?? sorted[0];
}

function readyState(value: unknown): State {
  const raw = typeof value === "string" ? value.toUpperCase() : "";
  if (raw === "READY") return "READY";
  if (raw === "ERROR" || raw === "CANCELED") return "ERROR";
  if (raw === "BUILDING" || raw === "INITIALIZING") return "BUILDING";
  if (raw === "QUEUED") return "QUEUED";
  return "UNKNOWN";
}

const FRAMEWORK_LABELS: Record<string, string> = {
  nextjs: "Next.js",
  vite: "Vite",
  "create-react-app": "CRA",
  sveltekit: "SvelteKit",
  "sveltekit-1": "SvelteKit",
  nuxtjs: "Nuxt",
  astro: "Astro",
  remix: "Remix",
  "react-router": "React Router",
  fastapi: "FastAPI",
  flask: "Flask",
  django: "Django",
  express: "Express",
  hono: "Hono",
  nestjs: "NestJS",
  vue: "Vue",
  svelte: "Svelte",
  solidstart: "SolidStart",
  "solidstart-1": "SolidStart",
  tanstack: "TanStack",
  "tanstack-start": "TanStack Start",
  node: "Node",
  python: "Python",
  go: "Go",
  rust: "Rust",
  hugo: "Hugo",
  jekyll: "Jekyll",
  eleventy: "Eleventy",
  docusaurus: "Docusaurus",
  "docusaurus-2": "Docusaurus",
  storybook: "Storybook",
  vitepress: "VitePress",
  container: "Container",
};

function frameworkLabel(value: unknown): string {
  if (typeof value !== "string" || !value) return "static";
  return FRAMEWORK_LABELS[value] ?? value;
}

function timestamp(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Pulls one project down to just the fields the board needs. */
function normalise(raw: Loose): Discovered | null {
  const slug = typeof raw.name === "string" ? raw.name : null;
  if (!slug) return null;

  // A paused project is deliberately off the air; don't advertise it.
  if (raw.paused === true) return null;

  const targets = asRecord(raw.targets);
  const production = asRecord(targets?.production);
  const deployments = Array.isArray(raw.latestDeployments)
    ? raw.latestDeployments
    : [];
  const latestProd =
    deployments
      .map(asRecord)
      .find((dep) => dep && (dep.target === "production" || dep.target == null)) ?? null;

  const candidates = [
    ...hostnames(raw.alias),
    ...hostnames(production?.alias),
    ...hostnames(latestProd?.alias),
  ];

  let host = pickHost(candidates);

  // Last resort: the deployment's own hostname.
  if (!host) {
    const direct = production?.url ?? latestProd?.url;
    if (typeof direct === "string" && direct) host = direct;
  }

  // No production hostname means there is nothing to link to yet.
  if (!host) return null;

  return {
    slug,
    url: host.startsWith("http") ? host : `https://${host}`,
    host: "vercel",
    framework: frameworkLabel(raw.framework),
    state: readyState(production?.readyState ?? latestProd?.readyState),
    updatedAt:
      timestamp(production?.createdAt) ??
      timestamp(latestProd?.createdAt) ??
      timestamp(raw.updatedAt),
  };
}

/** Both documented response shapes: a bare array, or `{ projects, pagination }`. */
function unwrap(body: unknown): { projects: Loose[]; next: string | number | null } {
  if (Array.isArray(body)) {
    return { projects: body.map(asRecord).filter(Boolean) as Loose[], next: null };
  }

  const rec = asRecord(body);
  const list = Array.isArray(rec?.projects) ? rec.projects : [];
  const pagination = asRecord(rec?.pagination);
  const next = pagination?.next;

  return {
    projects: list.map(asRecord).filter(Boolean) as Loose[],
    next: typeof next === "string" || typeof next === "number" ? next : null,
  };
}

/**
 * Reads every project on the account. Throws on auth or transport failure so
 * the caller can decide to serve the last good board instead.
 */
export async function discoverVercel(): Promise<Discovered[]> {
  const token = process.env.VERCEL_TOKEN;
  if (!token) throw new Error("VERCEL_TOKEN is not set");

  const teamId = process.env.VERCEL_TEAM_ID;
  const found: Discovered[] = [];
  let cursor: string | number | null = null;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const params = new URLSearchParams({ limit: String(PAGE_LIMIT) });
    if (teamId) params.set("teamId", teamId);
    if (cursor != null) params.set("from", String(cursor));

    const res = await fetch(`${API}?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 600, tags: ["projects"] },
    });

    if (!res.ok) {
      const hint =
        res.status === 401 || res.status === 403
          ? " - check VERCEL_TOKEN, and VERCEL_TEAM_ID if these live under a team"
          : "";
      throw new Error(`Vercel API returned ${res.status}${hint}`);
    }

    const { projects, next } = unwrap(await res.json());
    for (const raw of projects) {
      const project = normalise(raw);
      if (project) found.push(project);
    }

    if (!next || projects.length < PAGE_LIMIT) break;
    cursor = next;
  }

  return found;
}
