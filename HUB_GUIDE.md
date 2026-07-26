# Getting a project onto the hub

This is the whole procedure, and it happens in the project's own repo. The hub
repo is never touched, so it does not matter which machine you are on.

## 1. Add one file

`public/hub.json`:

```json
{
  "hub": 1,
  "name": { "ko": "프로젝트 이름", "en": "Project Name" },
  "tagline": {
    "ko": "한 줄 설명.",
    "en": "One line about it."
  },
  "tags": ["Next.js", "Supabase"],
  "status": "live",
  "order": 50
}
```

`public/` is the right folder for Next.js and Vite alike — anything in it is
served from the site root, so the file ends up at `https<:>//your-project.vercel.app/hub.json`.
For other setups, put it wherever static files are served from the root.

## 2. Deploy

Push. Vercel builds as usual.

## 3. It appears

Within 10 minutes, or immediately if you press **다시 읽기 / Re-read** on the hub.
Until then the project sits in the Lab section as a plain row.

---

## Fields

| Field      | Required | Notes                                                        |
| ---------- | -------- | ------------------------------------------------------------ |
| `hub`      | **yes**  | always `1`. This is the opt-in signal.                       |
| `name`     | no       | falls back to the Vercel project name                        |
| `tagline`  | no       | one sentence. Long ones wrap fine; two sentences do not read well. |
| `tags`     | no       | up to 8. Falls back to the framework Vercel detected.        |
| `status`   | no       | `live` · `beta` · `wip`. Default `live`. `beta` gets the accent badge. |
| `accent`   | no       | hex, e.g. `#2a3ae8`. Tints that panel's hover underline.      |
| `order`    | no       | lower sorts first. Default `100`.                            |
| `featured` | no       | `true` makes it the wide lead panel. Use it on one project.   |
| `hidden`   | no       | `true` keeps the project off the board entirely.             |

`name` and `tagline` also accept a plain string when you don't care about both
languages:

```json
{ "hub": 1, "name": "Trader", "tagline": "Signal dashboard." }
```

## Rules that are easy to trip over

- **`"hub": 1` must be exactly that.** Any other value fails validation and the
  project stays in the Lab.
- **A malformed file fails silently by design** — the project drops to the Lab
  rather than breaking the page. Check the hub's server logs for
  `ignoring invalid hub.json` if a project won't promote.
- **Only one project should set `featured`.** The lead panel spans the full row;
  two of them looks like a mistake.
- **The file is public.** Don't put anything in it you wouldn't put on the page.

## Projects the hub will not show at all

- paused on Vercel
- no production deployment yet
- named like scratch work: starts with `_` or `.`, or starts with
  `test` / `tmp` / `temp` / `sandbox` / `scratch`
- listed in the hub's `HUB_EXCLUDE` environment variable
- `"hidden": true` in its own `hub.json`

Note the name rule only fires on a *leading* marker — `fps-test` is fine,
`test-fps` is not.

## Not on Vercel?

Render and other hosts aren't read yet. Until they are, a service can ride
along on the project that fronts it — the trader dashboard lists `Render` and
`Supabase` in its `tags` and links to the frontend, which is where you'd want
to land anyway.
