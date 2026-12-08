# AGENTS.md

Repository-specific notes for future agents.

## Commands

- `npm install` — install dependencies.
- `npm run dev` — Vite dev server on `0.0.0.0:12000`.
- `npm run build` — `tsc -b` then production build to `dist/`.
- `npm run preview` — serve `dist/` (pass `-- --port 12001` if dev already owns 12000).
- `npm run typecheck` — `tsc -b`.
- `npm run logo` — regenerate PNG icons from `public/logo.svg`.

## Architecture

- React 18 + TypeScript + Vite + Tailwind 3. Full-screen MapLibre map with floating UI. No sidebar layout.
- Map tiles: CARTO Positron. Alert polygons come from NWS. Community pins are DOM markers with confidence rings.
- `src/lib/nws.ts` filters winter products and resolves `affectedZones` geometry; zone lookups are cached in memory. Do not drop alerts without geometry silently.
- `src/lib/verification.ts` runs the two on-device checks and optionally calls `VITE_AI_VERIFY_ENDPOINT`. If the endpoint is missing or fails, on-device results are the fallback.
- `src/lib/reports.ts` and `src/lib/watches.ts` use Supabase when `VITE_SUPABASE_*` is set, otherwise `localStorage` + `BroadcastChannel`.
- Supabase SQL is in `supabase/schema.sql`; Edge Functions are in `supabase/functions/`.
- The service worker is registered only in production builds (`import.meta.env.PROD`) and must stay cache-safe.

## Invariants

- No seeded or mock hazard data. If an upstream feed fails, show an error/empty state.
- Community reports can be `reported` or `verified` only. `confirmed` is reserved for official NWS alerts or 3+ independent sources.
- Both AI checks passing means `verified`; both failing means `rejected` and the report is not shown; mixed means `reported`/inconclusive.
- Keep the confidence ladder visible in the detail panel and legend.
- Icons come from `lucide-react`; no emoji.
- Primary action color is yellow (`accent-yellow`), report action orange (`accent-orange`), active states dark blue (`primary`), community accents light blue (`accent-blue`).

## Gotchas

- NWS APIs require a descriptive User-Agent in some environments; browser requests work, server-side fetches should set one.
- Open-Meteo weather is fetched per map center and per report coordinate. Reports are verified against the report's coordinates, not the map center.
- FEMA shelters come from the `NSS/OpenShelters` MapServer query; the feed can be empty or slow. Treat it as optional.
- Vercel needs SPA rewrites for `/method`, `/about` and `/resources` (see `vercel.json`).
- Push requires HTTPS, VAPID keys and the `notify-watch` function. Without them, watches still work locally and show in-page alerts.
