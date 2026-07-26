import type { Discovered } from "../types";
import type { HubJson } from "../hubJson";

/**
 * Stand-in for the Vercel account so the board can be built, reviewed and
 * styled before a token exists. Each entry carries the hub.json its real
 * counterpart would serve; `null` means the project hasn't opted in and
 * belongs in the lab.
 */
export type MockEntry = Discovered & { hubJson: HubJson | null };

export const MOCK_PROJECTS: MockEntry[] = [
  {
    slug: "trader",
    url: "https://cdy-trader.vercel.app",
    host: "vercel",
    framework: "Next.js",
    state: "READY",
    updatedAt: Date.parse("2026-07-24T11:20:00+09:00"),
    hubJson: {
      hub: 1,
      name: { ko: "트레이더 대시보드", en: "Trader Dashboard" },
      tagline: {
        ko: "국내 주식 신호를 모아서 보여주는 대시보드. 백엔드는 Render, 데이터는 Supabase.",
        en: "A dashboard that collects KR equity signals. Render for the API, Supabase for data.",
      },
      tags: ["Next.js", "FastAPI", "Supabase", "Render"],
      status: "beta",
      order: 10,
      featured: true,
    },
  },
  {
    slug: "blog",
    url: "https://cyden-blog.vercel.app",
    host: "vercel",
    framework: "Next.js",
    state: "READY",
    updatedAt: Date.parse("2026-07-22T09:05:00+09:00"),
    hubJson: {
      hub: 1,
      name: { ko: "블로그", en: "Blog" },
      tagline: {
        ko: "만들면서 알게 된 것들을 적어둡니다.",
        en: "Notes on things I figure out while building.",
      },
      tags: ["Next.js", "MDX", "Tailwind"],
      status: "live",
      order: 20,
    },
  },
  {
    slug: "marketing",
    url: "https://cyden-marketing.vercel.app",
    host: "vercel",
    framework: "Vite",
    state: "BUILDING",
    updatedAt: Date.parse("2026-07-25T18:40:00+09:00"),
    hubJson: {
      hub: 1,
      name: { ko: "마케팅 사이트", en: "Marketing Site" },
      tagline: {
        ko: "제품 하나를 설명하는 원페이저.",
        en: "A one-pager that explains a single product.",
      },
      tags: ["Vite", "React"],
      status: "live",
      order: 30,
    },
  },
  {
    slug: "fps",
    url: "https://cyden-fps.vercel.app",
    host: "vercel",
    framework: "static",
    state: "READY",
    updatedAt: Date.parse("2026-07-19T22:10:00+09:00"),
    hubJson: {
      hub: 1,
      name: { ko: "FPS 플레이그라운드", en: "FPS Playground" },
      tagline: {
        ko: "브라우저에서 바로 도는 1인칭 실험.",
        en: "A first-person experiment that runs in the tab.",
      },
      tags: ["Three.js", "Vanilla JS"],
      status: "live",
      order: 40,
    },
  },
  {
    slug: "saas-landing-1",
    url: "https://saas-landing-1.vercel.app",
    host: "vercel",
    framework: "Next.js",
    state: "READY",
    updatedAt: Date.parse("2026-07-23T14:00:00+09:00"),
    hubJson: null,
  },
  {
    slug: "yaaa-finder-web",
    url: "https://yaaa-finder-web.vercel.app",
    host: "vercel",
    framework: "Vite",
    state: "READY",
    updatedAt: Date.parse("2026-07-04T14:00:00+09:00"),
    hubJson: null,
  },
  {
    slug: "book-claude-code",
    url: "https://book-claude-code.vercel.app",
    host: "vercel",
    framework: "Next.js",
    state: "READY",
    updatedAt: Date.parse("2026-06-25T14:00:00+09:00"),
    hubJson: null,
  },
];

export function discoverMock(): Discovered[] {
  return MOCK_PROJECTS.map((entry) => ({
    slug: entry.slug,
    url: entry.url,
    host: entry.host,
    framework: entry.framework,
    state: entry.state,
    updatedAt: entry.updatedAt,
  }));
}

/** Serves the fixture's hub.json in place of a network round trip. */
export function mockHubJson(slug: string): HubJson | null {
  return MOCK_PROJECTS.find((entry) => entry.slug === slug)?.hubJson ?? null;
}
