# FrostSense

**Winter hazard intelligence for the people who keep the roads open, the shelters warm and the public informed.**

FrostSense is a full-screen winter operations map built for **Hackstead: Winterfest 2026 — Winter Emergency Services**. It brings official NWS alerts, live weather, community hazard reports, verified confidence levels and open warming resources into one calm, map-first interface. No seeded demo alerts. No mock incidents.

![FrostSense map](docs/screenshot-map.png)

![Hazard detail panel with AI verification](docs/screenshot-detail.png)

## What it does

- **Live NWS alerts** — fetches `api.weather.gov/alerts/active` every 60 seconds and keeps winter-relevant products: winter storm, blizzard, ice storm, freezing rain, winter weather, wind chill, extreme cold, cold weather, freeze, frost, snow squall, lake-effect snow and whiteout.
- **Polygons that actually render** — alerts with their own geometry draw immediately. Zone-based alerts resolve their `affectedZones` geometry from NWS, so the map does not silently drop them.
- **Live conditions** — Open-Meteo supplies temperature, apparent temperature, humidity, dew point, precipitation, snowfall, wind and gusts at the map center and at report coordinates.
- **Community reports** — black ice, snow, downed lines, flooding, freezing rain, whiteout and stranded vehicles. Every report passes two independent checks before it appears.
- **Confidence ladder** — `Reported → Verified → Confirmed`, shown as dotted, dashed or solid rings around community pins and explained on every detail panel.
- **Double AI verification** — on-device checks run instantly and free. An optional Supabase Edge Function runs the same two questions through an LLM provider for server-side verification.
- **Watch areas** — choose a 2, 5 or 10 km radius, save it locally, request browser notifications and get alerted when a new hazard lands inside the circle.
- **Open shelters / warming resources** — live FEMA National Shelter System locations, toggleable from the legend.
- **Search and locate** — city and postal-code search through Open-Meteo geocoding and Zippopotam, plus geolocation with a fly-to animation.
- **A real mobile layout** — the floating UI stacks cleanly, the detail panel becomes a bottom sheet, and zoom, status and attribution stay clear of the bottom action bar.
- **Installable PWA** — manifest, generated app icons and a service worker with an offline navigation fallback.

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 5 |
| Styling | Tailwind CSS 3 with custom design tokens |
| Map | MapLibre GL JS + CARTO Positron |
| Routing | react-router-dom 6 |
| Icons | lucide-react |
| Animation | framer-motion (panel and modal transitions only) |
| Backend (optional) | Supabase Postgres, Realtime, Storage, Edge Functions |
| Fonts | Inter (UI) + JetBrains Mono (data) |

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173`. The map works immediately without Supabase: NWS alerts, weather, geocoding and FEMA shelters are public APIs, and reports/watches fall back to `localStorage` plus `BroadcastChannel` across tabs.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | No | Supabase project URL. Enables shared reports, realtime and photo upload. |
| `VITE_SUPABASE_ANON_KEY` | No | Supabase anon key. |
| `VITE_VAPID_PUBLIC_KEY` | No | Public Web Push key. Without it, watches still save and in-app alerts still work. |
| `VITE_AI_VERIFY_ENDPOINT` | No | URL of the `verify-report` Edge Function. Without it, the on-device checks are used. |

## How confidence works

The ladder is deliberately hard to climb.

| Level | Ring | Meaning |
| --- | --- | --- |
| **Reported** | Dotted | One source. Shown, but not trusted on its own. |
| **Verified** | Dashed | Two independent checks agree: a coherent report and matching local weather. |
| **Confirmed** | Solid | An official NWS alert, or three or more independent sources. Community reports can never award themselves this level. |

### The two checks

1. **Report coherence** — does the text describe a specific winter hazard with a plausible location, without spam signals such as links or repeated characters?
2. **Weather context** — does the live weather at those coordinates support the claim? For example, black ice needs a near-freezing surface plus moisture; a whiteout needs wind and snow; a downed line needs wind, ice load or heavy snow.

Both checks pass → `verified`. Both fail → `rejected` and the report never reaches the map. One passes → `inconclusive`, published as `Reported` for human review. Every verdict, score and reason is stored in `ai_verification` and rendered in the detail panel.

### Optional server-side LLM verification

The repository includes `supabase/functions/verify-report`. It asks the same two questions through an OpenAI-compatible chat-completions endpoint and returns the same verdict shape. If the function is unreachable or not configured, the client silently falls back to the on-device checks, so reporting never breaks.

## Supabase setup

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor. It creates both tables, indexes, RLS policies, the `report-photos` storage bucket and adds `hazard_reports` to the realtime publication.
3. Add the project URL and anon key to `.env.local`.
4. Deploy the optional functions:

```bash
supabase functions deploy verify-report --no-verify-jwt
supabase functions deploy notify-watch --no-verify-jwt
```

5. Set function secrets:

```bash
supabase secrets set AI_API_KEY=sk-... AI_MODEL=gpt-4o-mini
supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:alerts@example.com
```

6. To use server-side verification, set `VITE_AI_VERIFY_ENDPOINT` to:

```text
https://<project-ref>.supabase.co/functions/v1/verify-report
```

7. To send push notifications, create a **Database Webhook** in Supabase on `public.hazard_reports`, event `INSERT`, pointing at the `notify-watch` function. The function also accepts a direct `POST { "report_id": "..." }`.

### Push notifications

```bash
npx web-push generate-vapid-keys
```

Put the public key in `VITE_VAPID_PUBLIC_KEY`, and both keys in the Supabase function secrets. Browsers require HTTPS (or `localhost`) for service workers and push. Without VAPID keys, the watch modal still saves the area and the app shows in-page alerts while it is open.

### Schema notes

`hazard_reports` accepts anonymous inserts only at `reported` or `verified` confidence. `confirmed` is reserved for official sources. Public reads are limited to `status = 'active'`; rejected and resolved rows stay private. `watched_areas` is write-only for the public and read by the push function with the service role. An anonymous user may close an active report but cannot edit its text. For a public deployment with real moderation, put the resolve action behind authentication.

## Data sources

- **NWS** — `https://api.weather.gov/alerts/active` and zone geometry endpoints.
- **Open-Meteo** — current conditions and city geocoding.
- **Zippopotam.us** — US postal-code lookup.
- **FEMA** — National Shelter System open-shelter layer (`NSS/OpenShelters`).
- **CARTO / OpenStreetMap** — Positron basemap tiles and attribution.

There is no seeded alert or incident data. If an upstream feed is unavailable, the UI says so rather than inventing content.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on `0.0.0.0`. |
| `npm run build` | Type-check and build to `dist/`. |
| `npm run preview` | Preview the production build. |
| `npm run typecheck` | `tsc -b`. |
| `npm run logo` | Regenerate `logo.png`, favicons and PWA icons from `public/logo.svg`. |

## Deploy to Vercel

1. Import the repository into Vercel.
2. Framework preset: **Vite**. Build command: `npm run build`. Output: `dist`.
3. Add the `VITE_*` environment variables from `.env.example`.
4. Deploy. [`vercel.json`](vercel.json) adds SPA rewrites for `/method`, `/about` and `/resources`, disables caching for `sw.js`, and sets long-lived caching for hashed assets.

## Project structure

```text
src/
  components/
    layout/      TopNav, PageShell
    map/         MapView, pins, search, filters, weather, status, zoom
    modals/      ReportModal, WatchModal
    panels/      DetailPanel
    ui/          Logo, toast, confidence ladder, verdict rows
  hooks/         NWS, weather, shelters, reports, watches, geolocation
  lib/           nws, weather, geocoding, verification, reports, watches,
                 shelters, notifications, Supabase client, types
  pages/         MapPage, MethodPage, AboutPage, ResourcesPage
public/          logo, icons, manifest, service worker
supabase/        schema.sql and Edge Functions
scripts/         logo/icon generation
```

## Limitations and safety

- FrostSense is an **information service, not an official alert channel**. Always follow local emergency officials. Call 911 in an emergency.
- Community reports are anonymous and moderated only by automated checks. They can be wrong, stale or malicious.
- The on-device checks are heuristics, not a substitute for a trained forecaster or a real LLM. The optional Edge Function is the stronger path.
- Push delivery depends on browser permission, HTTPS, VAPID configuration and a deployed `notify-watch` function.
- Road-condition and snow-depth layers are represented by NWS products, weather data and community reports; no state DOT feed is bundled in this build.

## Hackathon

Built for **Hackstead: Winterfest 2026**, theme **Winter Emergency Services**.

The design goal was simple: a calm, highly professional winter operations map that feels like a real emergency service tool, not a dashboard. White chrome, floating controls, one map, and uncertainty made visible instead of hidden.
