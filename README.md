# hub

A landing page that builds its own project list by reading the Vercel account
it belongs to. Deploy a new project and it appears here without this repo being
touched — which is the point, because the projects get built on whichever
machine happens to be in front of me.

```bash
npm install && npm run dev
```

Runs on fixtures out of the box, so there is nothing to configure to see the
real thing. Open http://localhost:3000.

## How a project gets on the board

Two tiers, and a project promotes itself between them:

| Tier         | Requirement                | Treatment                                  |
| ------------ | -------------------------- | ------------------------------------------ |
| **Projects** | serves `/hub.json`         | full panel: name, tagline, stack, state     |
| **Lab**      | deployed, no `/hub.json`   | one row in a collapsed table, name only     |

Drop a `public/hub.json` into any project, deploy, and the next sync moves it
up. See [HUB_GUIDE.md](./HUB_GUIDE.md) for the file itself — that's the doc to
open on another machine.

Nothing else is a manual step. There is no list of projects in this repo.

## The pipeline

```
lib/sources/vercel.ts    GET /v10/projects            who exists, and where
        ↓
lib/board.ts             exclusion rules              drop paused, private, HUB_EXCLUDE
        ↓
lib/hubJson.ts           GET <project>/hub.json       what each one says about itself
        ↓                (parallel, 2s timeout, zod)
lib/board.ts             split + sort                 Projects / Lab
        ↓
app/[locale]/page.tsx    ISR, 10 minutes              + last-good fallback
```

Design decisions worth knowing before changing things:

- **A failed hub.json is not an error.** No file, a timeout, malformed JSON — the
  project just lands in the Lab instead. One bad file can't take the page down.
- **The last board that resolved is kept in memory.** If the Vercel API is down
  or the token expired, the page serves that with a notice rather than going
  blank. A stale board beats an empty one.
- **`alias` and `targets` are read defensively.** The REST docs type them as bare
  `array`/`object` and the shape shifts with token scope, so `lib/sources/vercel.ts`
  tries each place a production hostname can hide and gives up quietly.
- **Custom domains win over `*.vercel.app`,** and among equals the shortest
  hostname wins — that's the bare `<name>.vercel.app` rather than the
  `<name>-<hash>-<scope>` variants.

## Going live against the real account

1. Create a token: Vercel → Account Settings → Tokens. **Set an expiry.**
2. Put it in `.env.local`:

   ```
   HUB_SOURCE=vercel
   VERCEL_TOKEN=...
   ```

3. Restart. The instrument panel should switch from `fixtures` to `/v10/projects`.

`VERCEL_TOKEN` is server-only — it is read inside a server component and never
prefixed with `NEXT_PUBLIC_`, so it never reaches the browser. Keep it that way.

Set `HUB_SOURCE=mock+vercel` to show fixtures alongside real projects while
things are still landing; a real project wins any slug collision.

## Environment

| Variable               | Default | Purpose                                            |
| ---------------------- | ------- | -------------------------------------------------- |
| `HUB_SOURCE`           | `mock`  | `mock` · `vercel` · `mock+vercel`                  |
| `VERCEL_TOKEN`         | —       | required for `vercel`                              |
| `VERCEL_TEAM_ID`       | —       | only if the projects live under a team             |
| `HUB_EXCLUDE`          | —       | comma-separated slugs to hide, no redeploy needed  |
| `NEXT_PUBLIC_SITE_URL` | —       | canonical origin for sitemap/robots/OG             |

Projects are also dropped automatically when they are paused, have no
production deployment, or are named like scratch work (`_foo`, `tmp-foo`,
`test-foo`). Every exclusion is logged, so nothing disappears silently.

## Routes

| Route            | What it does                                            |
| ---------------- | ------------------------------------------------------- |
| `/`              | redirects to `/ko` or `/en` from `Accept-Language`       |
| `/ko`, `/en`     | the board                                               |
| `/go/<slug>`     | 302 to that project's current URL — for QR and sharing   |
| `/sitemap.xml`   | both locales with `hreflang`                             |
| `/robots.txt`    | allows everything except `/go/`                          |

## Layout notes

- The root layout lives in `app/[locale]/layout.tsx` so `<html lang>` is real
  rather than patched on the client. That is why `/` is handled by `proxy.ts`
  instead of a page.
- Type is `Bahnschrift` (Windows, DIN-style signage) for display, with Hangul
  falling through to `Pretendard`/`Malgun Gothic` per glyph. No webfonts are
  loaded, so nothing blocks paint and nothing is fetched from a CDN.
- Both themes are defined as token sets: `:root`, the `prefers-color-scheme`
  media query, then `[data-theme]` overriding both. Style through the tokens,
  never inside the media query.

## Deploy

```bash
git init && git add -A && git commit -m "feat: project hub landing page"
```

Push to a new GitHub repo, import it on Vercel, then add `HUB_SOURCE` and
`VERCEL_TOKEN` in the project's environment variables. A custom domain can be
attached later with no code change.
