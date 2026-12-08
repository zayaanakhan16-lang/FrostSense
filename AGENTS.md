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
- Map tiles: Esri World Imagery satellite with Esri labels, rendered as a 3D globe by default. Alert polygons come from NWS and are colored by severity (cold zones are deep blue). Incident pins are 32px white HTML markers with Twemoji SVG icons, color-coded borders (red / blue / orange / green), confidence rings and a pulsing glow. The globe auto-rotates until the user interacts; add `?static=1` to freeze it for screenshots.
- The demo layer lives in `src/lib/seed.ts` (184 global incidents + resources). `VITE_SEED_DATA=false` hides it. Demo hazards carry `demo: true`.
- `src/lib/nws.ts` filters winter products and resolves `affectedZones` geometry; zone lookups are cached in memory. Do not drop alerts without geometry silently.
- `src/lib/verification.ts` runs the two on-device checks and optionally calls `VITE_AI_VERIFY_ENDPOINT`. If the endpoint is missing or fails, on-device results are the fallback.
- `src/lib/reports.ts` and `src/lib/watches.ts` use Supabase when `VITE_SUPABASE_*` is set, otherwise `localStorage` + `BroadcastChannel`.
- Supabase SQL is in `supabase/schema.sql`; Edge Functions are in `supabase/functions/`.
- The service worker is registered only in production builds (`import.meta.env.PROD`) and must stay cache-safe.

## Invariants

- The demo seed layer is opt-in via `VITE_SEED_DATA` (default on). It is clearly separated from live NWS reports; live counts exclude it. If an upstream feed fails, show an error/empty state rather than inventing live data.
- Community reports can be `reported` or `verified` only. `confirmed` is reserved for official NWS alerts or 3+ independent sources.
- Both AI checks passing means `verified`; both failing means `rejected` and the report is not shown; mixed means `reported`/inconclusive.
- Keep the confidence ladder visible in the detail panel and legend.
- UI icons come from `lucide-react`. Incident glyphs are Twemoji SVGs from the jsDelivr CDN; never rely on the device emoji font for map markers or the legend.
- Primary buttons are light blue (`accent-blue`); secondary and active states are dark blue (`primary`). Severity colors stay red/orange/green for alerts and pin borders. Keep white backgrounds.

## Gotchas

- NWS APIs require a descriptive User-Agent in some environments; browser requests work, server-side fetches should set one.
- Open-Meteo weather is fetched per map center and per report coordinate. Reports are verified against the report's coordinates, not the map center.
- FEMA shelters come from the `NSS/OpenShelters` MapServer query; the feed can be empty or slow. Treat it as optional.
- Vercel needs SPA rewrites for `/method`, `/about` and `/resources` (see `vercel.json`).
- Push requires HTTPS, VAPID keys and the `notify-watch` function. Without them, watches still work locally and show in-page alerts.
- `.fs-pin` must stay `position: absolute; top: 0; left: 0` because MapLibre sets the marker position via an inline transform. Changing it to `relative` puts every marker into normal flow and shifts pins below the map.
- The search bar container uses `z-[9999]` and the dropdown `z-[10000]` with a solid white background and `shadow-2xl`; filter pills stay at `z-20`. Keep this order so results never render behind the filter row.
- Twemoji images have an on-error text fallback, but the CDN is required for the crisp look. If jsDelivr is blocked, the fallback emoji depends on the device font.
