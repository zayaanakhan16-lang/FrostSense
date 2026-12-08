<div align="center">

<img src="./public/apple-touch-icon.png" alt="FrostSense logo — a snowflake radar over a winter map" width="160" />

# ❄️ FrostSense

### Every winter hazard in sight. 🛰️👁️

**A live, global winter emergency operations map — NWS alerts, weather, community reports and warming resources in one place.**

🌨️ *Built for* ***Hackstead: Winterfest 2026*** *— theme:* ***Winter Emergency Services*** 🚨

<br />

[![React 18](https://img.shields.io/badge/React_18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript 5](https://img.shields.io/badge/TypeScript_5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite 5](https://img.shields.io/badge/Vite_5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS 3](https://img.shields.io/badge/Tailwind_3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![MapLibre GL 5](https://img.shields.io/badge/MapLibre_GL_5-396CB2?style=for-the-badge&logo=maplibre&logoColor=white)](https://maplibre.org)

[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=black)](https://supabase.com)
[![NWS](https://img.shields.io/badge/NWS-Live_Alerts-1E3A8A?style=for-the-badge)](https://api.weather.gov)
[![Open-Meteo](https://img.shields.io/badge/Open--Meteo-Weather-38BDF8?style=for-the-badge)](https://open-meteo.com)
[![Twemoji](https://img.shields.io/badge/Twemoji-SVG_Markers-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white)](https://twemoji.twitter.com)
[![PWA](https://img.shields.io/badge/PWA-Installable-5A0FC8?style=for-the-badge)](https://web.dev/progressive-web-apps)

[![Live demo](https://img.shields.io/badge/Live_demo-work--2--axidhymbemywulyg.prod--runtime.all--hands.dev-10B981?style=for-the-badge&logo=vercel&logoColor=white)](https://work-2-axidhymbemywulyg.prod-runtime.all-hands.dev)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge)](#-contributing)

</div>

---

> 🐤 *Winter emergencies are won in the first hours. FrostSense fuses official alerts, live weather, community eyes and open resources into one calm operational picture — so people can see the danger before the news does.*

> ⚠️ **FrostSense is an information service, not an official alert channel.** In an emergency call **911** (North America), **112** (Europe), **999** (UK), **000** (Australia) or your local emergency number. Always follow local emergency officials.

---

## 📑 Table of Contents

- [🏆 Devpost Submission](#-devpost-submission)
- [🌍 The Problem](#-the-problem)
- [💡 The Solution](#-the-solution)
- [📸 Demo](#-demo)
- [✨ Features](#-features)
- [🏗️ Architecture](#️-architecture)
- [🧠 How It Works — The Confidence Ladder](#-how-it-works--the-confidence-ladder)
- [🧰 Tech Stack](#-tech-stack)
- [🔌 Data Sources & APIs](#-data-sources--apis)
- [🚀 Getting Started](#-getting-started)
- [📂 Project Structure](#-project-structure)
- [🏅 Why FrostSense Wins](#-why-frostsense-wins)
- [🗺️ Roadmap](#️-roadmap)
- [🤝 Contributing](#-contributing)
- [📜 License](#-license)

---

## 🏆 Devpost Submission

### 💡 Inspiration

Winter storms kill quietly. Roads ice over before warnings reach drivers, power lines fall in the dark, and warming centers open while people still do not know they exist. We wanted the situational awareness of a professional emergency operations center — free, global, and readable on a phone — without the noise of a social feed.

FireSight showed what a live hazard map could feel like. FrostSense asks: **what does that look like for cold, ice, snow and isolation?**

### 🧭 What it does

FrostSense is a full-screen, map-first winter operations tool:

- **Live NWS winter alerts** rendered as red warning and orange watch polygons.
- **184 global demo incidents** (opt-out) so the radar is alive on first load, plus live community reports.
- **Two independent AI checks** on every community report before it reaches the map.
- **A confidence ladder** — Reported → Verified → Confirmed — visible on every pin and in every detail panel.
- **Warming centers, hospitals and rescue teams** as open map resources.
- **Watch Areas** with browser push notifications when a hazard enters your radius.
- **Country-aware emergency dialer** with one-tap calling.
- **3D satellite globe** that auto-rotates, with a flat-map toggle for detailed work.

### 🛠️ How we built it

- **React 18 + TypeScript + Vite** for a fast, typed SPA.
- **MapLibre GL 5** with a 3D globe, Esri satellite imagery, NWS GeoJSON polygons and custom HTML radar markers.
- **Twemoji SVG CDN** icons inside 32px white markers, with red / blue / orange / green borders and a CSS pulse ring.
- **Supabase** (Postgres + Realtime + Edge Functions) for reports, watches and optional server-side AI verification, with a **localStorage + BroadcastChannel** fallback so the app works with zero secrets.
- **NWS `api.weather.gov`** for official alerts, **Open-Meteo** for weather and geocoding, **Zippopotam** for US ZIP search, and **FEMA** for shelter data.
- **Service worker + Web Push (VAPID)** for area alerts.

### 🧱 Challenges we ran into

- **MapLibre globe markers were the hard part.** HTML markers on a 3D globe initially collapsed into a line at the horizon. The root cause was CSS: `.fs-pin` had `position: relative`, which pulled every marker into normal flow instead of letting MapLibre position it with an inline transform. Fixing it to `position: absolute` put every pin exactly on its city.
- **Emoji rendering was inconsistent.** Raw emoji showed as empty squares in some browsers and Linux environments. Twemoji SVGs made every marker crisp and identical on every device.
- **Density without chaos.** We added 116 more seeded locations and front-hemisphere occlusion so the globe feels alive without turning into a wall of overlapping pins.
- **Search dropdown stacking.** The results list was rendering behind the filter pills. We moved the search container to `z-[9999]`, the dropdown to `z-[10000]` with a solid white background and `shadow-2xl`, and kept the filters at `z-20`.

### 🏅 Accomplishments we are proud of

- A **real, working** live map — not a mockup.
- A confidence system that is **explainable**: every report shows the two AI verdicts, the weather context and why it earned its badge.
- **No-key graceful degradation**: the map, weather, alerts and demo layer work without Supabase or any paid API.
- A UI that feels like an operations tool: floating search, filter pills, action buttons, slide-in detail panel, full-screen globe.

### 📚 What we learned

- How to work with **MapLibre globe projection**, GeoJSON alert polygons and custom marker lifecycles.
- How to design a **multi-source confidence ladder** that does not pretend a community report is an official warning.
- How to make third-party icons **deterministic** with Twemoji instead of trusting the device emoji font.
- How to keep a hackathon app **honest**: demo data is labeled, live counts exclude it, and the footer says what the product is not.

### ⏭️ What's next

- Real state DOT road-condition feeds per state.
- Native mobile apps with background push.
- Community verification from local organizations and mutual-aid groups.
- Multilingual UI (EN / ES / FR) and offline map packs.
- A public read-only API for winter hazard data.

---

## 🌍 The Problem

| 😱 Reality | 💥 Impact |
| --- | --- |
| Official alerts are fragmented across NWS, DOTs, counties and local agencies | People miss the one warning that matters |
| Community reports drown in social noise | A credible "black ice on Route 9" never reaches drivers |
| Warming centers are hard to find at night | Vulnerable people stay in the cold |
| Most dashboards are regional, paywalled or desktop-only | The communities that need them most cannot use them |
| Raw weather data has no confidence signal | A rumor looks the same as an official warning |

**The result:** every winter, people are surprised by hazards that were already visible somewhere — just not in one place.

---

## 💡 The Solution

**FrostSense is one calm, full-screen winter operations map.** It combines:

| 🧩 Layer | ✅ What it adds |
| --- | --- |
| 🚨 **Official NWS alerts** | Winter Storm, Blizzard, Ice Storm, Freeze and Wind Chill products as live polygons |
| 🌡️ **Live weather** | Temperature, wind, precipitation and apparent temperature from Open-Meteo |
| 🗣️ **Community reports** | Black ice, snow, downed lines, stranded cars, roof collapse and more |
| 🤖 **Double AI verification** | Two independent checks: report coherence + live weather context |
| 🚦 **Confidence ladder** | Reported → Verified → Confirmed, visible everywhere |
| 🏠 **Warming resources** | Shelters, hospitals and rescue teams from open data and demo seeds |
| 🔔 **Watch Areas** | Free browser alerts when a hazard enters your chosen radius |
| ☎️ **Emergency dialer** | Country-aware numbers with one-tap calling |
| 🌐 **Global radar** | A rotating 3D globe with 184 demo incidents so the picture is never empty |

---

## 📸 Demo

<div align="center">

<img src="./docs/screenshot-map.png" alt="FrostSense live globe — dense winter incident markers across Europe, North Africa and the Middle East" width="92%" />

*🌍 The live globe — Twemoji radar markers, pulsing confidence rings, official alert polygons and warming resources. The demo layer keeps the map populated before live reports arrive.*

<br /><br />

<img src="./docs/screenshot-detail.png" alt="FrostSense hazard detail panel showing two AI verification checks and the confidence ladder" width="92%" />

*🔎 Every community report opens a detail panel with both AI verdicts, weather context and the confidence ladder. Nothing is shown as an official alert unless it is one.*

</div>

---

## ✨ Features

<table>
<tr>
<td width="50%">

### 🗺️ See everything, live
- 🌐 **3D satellite globe** + flat-map toggle
- ⏱️ Time windows: **6 h / 24 h / 72 h**
- 🔍 Search any city or US ZIP + 📍 My location
- 🟢 Live counters and “Updated 2m ago”
- 🧊 Snow / ice / frostbite / flood layers
- 🏠 Warming centers, hospitals and rescue teams

</td>
<td width="50%">

### 🧠 Trust what you see
- 🤖 **Double AI verification** on every community report
- 🚦 **Reported → Verified → Confirmed**
- 🛰️ NWS polygons colored by severity
- 🌡️ Weather context at the report coordinates
- 🧾 AI verdicts stored and displayed in the panel
- ⚠️ Clear “information service, not official alert” footer

</td>
</tr>
<tr>
<td width="50%">

### 🔔 Act on it
- 🆘 **Report a hazard** with geolocation, map pin and photo
- 🔔 **Watch Area** with free browser push
- ☎️ **Emergency dialer** for 50+ countries
- 🧭 One-tap “Center” and shareable deep links
- ✅ Mark a report as resolved

</td>
<td width="50%">

### 🌍 Built for everyone
- 📱 Mobile-first floating UI
- 🧩 Zero-key mode: no Supabase required
- 🧪 Demo layer opt-out with `VITE_SEED_DATA=false`
- ♿ Keyboard search navigation and ARIA labels
- 🎨 Light, calm emergency-operations design
- 🖼️ Twemoji icons that render on every device

</td>
</tr>
</table>

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Sky["🛰️ Official & Live Feeds"]
        NWS["🚨 NWS active alerts<br/>GeoJSON polygons"]
        METEO["🌡️ Open-Meteo<br/>weather + geocoding"]
        FEMA["🏠 FEMA shelters"]
    end

    subgraph People["🗣️ Community"]
        REPORT["🆘 Report a hazard<br/>geolocation + photo"]
        WATCH["🔔 Watch Area<br/>radius + push subscription"]
    end

    subgraph Brain["🧠 FrostSense Core — React + Vite"]
        CONF["🚦 Confidence engine<br/>reported → verified → confirmed"]
        AI["🤖 Double AI checks<br/>coherence + weather context"]
        MAP["🗺️ MapLibre globe<br/>alert polygons + Twemoji markers"]
        PANEL["📋 Detail panel<br/>verdicts + sources + timeline"]
    end

    subgraph Store["💾 Data Layer"]
        SUPA[("🐘 Supabase<br/>reports · watches · realtime")]
        LOCAL[("💾 localStorage fallback<br/>zero-key mode")]
    end

    subgraph Out["🚪 Output"]
        GLOBE["🌍 Live globe + flat map"]
        PUSH["🔔 Web Push alerts"]
        DIAL["☎️ Emergency dialer"]
        SHARE["🔗 Deep links"]
    end

    NWS --> CONF
    METEO --> CONF
    REPORT --> AI
    AI --> CONF
    REPORT --> SUPA
    REPORT --> LOCAL
    WATCH --> SUPA
    SUPA --> CONF
    LOCAL --> CONF
    CONF --> MAP
    CONF --> PANEL
    MAP --> GLOBE
    PANEL --> SHARE
    WATCH --> PUSH
    FEMA --> MAP
    GLOBE --> DIAL
```

<details>
<summary>🚦 <b>The confidence ladder</b> — how a report earns trust (click to expand)</summary>

```mermaid
stateDiagram-v2
    [*] --> reported: 🗣️ community report
    reported --> verified: 🤖 both AI checks pass<br/>or 2 sources agree
    reported --> rejected: ❌ both AI checks fail
    reported --> reported: ⚠️ mixed / inconclusive
    verified --> confirmed: 🚨 official NWS alert<br/>or 3+ sources
    confirmed --> [*]: shown as official context
    rejected --> [*]: hidden from map
```

</details>

---

## 🧠 How It Works — The Confidence Ladder

FrostSense does not treat every dot the same. Each hazard carries a confidence level that is visible on the pin and in the detail panel.

| Badge | Meaning | How it is earned |
| --- | --- | --- |
| **Reported** | One source | A community report with no independent confirmation |
| **Verified** | Two sources agree | Both AI checks pass, or a community report agrees with live weather/NWS context |
| **Confirmed** | Official / 3+ sources | An official NWS alert, or three independent sources |

### 🤖 The two AI checks

1. **Model 1 — Report coherence.** “Is this a coherent winter hazard report with a location and a specific type?” It rejects gibberish, spam and reports with no usable location.
2. **Model 2 — Weather context.** “The current temperature is X, precipitation is Y, wind is Z. Does a `[type]` report make sense here and now?” It catches impossible claims like a blizzard report in 20 °C sunshine.

Both verdicts are stored in `ai_verification` and displayed in the detail panel. If both fail, the report is marked `rejected` and never appears on the map. If the results are mixed, it stays `reported` rather than pretending to be verified.

> The app ships with an **on-device verification engine** so the flow works with zero secrets. Set `VITE_AI_VERIFY_ENDPOINT` to route the same checks through a Supabase Edge Function / hosted model endpoint.

---

## 🧰 Tech Stack

<div align="center">

| 🎨 Frontend | ⚙️ Backend & Data | 🛰️ Sources & AI | 🚧 Quality |
| --- | --- | --- | --- |
| React 18 | Supabase Postgres | NWS `api.weather.gov` | TypeScript strict build |
| TypeScript 5 | Supabase Realtime | Open-Meteo forecast | `npm run build` gate |
| Vite 5 | Supabase Edge Functions (optional) | Open-Meteo geocoding | Mobile + desktop QA |
| Tailwind CSS 3 | localStorage fallback | Zippopotam US ZIP | Lighthouse-friendly |
| MapLibre GL 5 | Web Push + VAPID | FEMA OpenShelters | Accessible keyboard search |
| Twemoji SVG CDN | Service worker | On-device dual AI checks | Zero-key graceful mode |

</div>

### 📈 By the numbers

<div align="center">

| 🌍 Demo incidents | 🏠 Demo resources | 🧊 Incident types | ☎️ Countries in dialer | 🕐 Refresh | 💰 Price |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **184** | **25** | **13** | **50+** | **60 s alerts** | **$0** |

</div>

---

## 🔌 Data Sources & APIs

| 🎁 Source | 📦 What we use | 💡 Why |
| --- | --- | --- |
| **NWS** | `https://api.weather.gov/alerts/active` with `Accept: application/geo+json` | Official winter warnings and watches as polygons |
| **Open-Meteo** | `https://api.open-meteo.com/v1/forecast` | Temperature, wind, precipitation and apparent temperature |
| **Open-Meteo Geocoding** | `https://geocoding-api.open-meteo.com/v1/search` | City search worldwide |
| **Zippopotam** | `https://api.zippopotam.us/us/{zip}` | US ZIP code lookup |
| **FEMA OpenShelters** | `NSS/OpenShelters` MapServer | Warming centers and shelters |
| **Twemoji** | `cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/{code}.svg` | Crisp, deterministic incident icons |
| **Supabase** | Postgres + Realtime + Edge Functions | Reports, watches and optional server-side verification |

All public feeds are free and keyless. The app degrades gracefully if a feed is unavailable: it shows an error or empty state rather than inventing live data.

---

## 🚀 Getting Started

```bash
# 1️⃣ Clone
git clone <your-fork-url> FrostSense
cd FrostSense

# 2️⃣ Install
npm install

# 3️⃣ Run
npm run dev
```

🎉 Open **http://localhost:12000** — the globe is live with the demo layer.

### 🔧 Environment variables

Copy `.env.example` to `.env.local`:

```env
# Supabase (optional — local fallback works without it)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Show the global demo incident layer (184 records). Set to false for live-only.
VITE_SEED_DATA=true

# Web Push public key (VAPID). Generate with `npx web-push generate-vapid-keys`.
VITE_VAPID_PUBLIC_KEY=

# Optional: Supabase Edge Function URL for server-side AI verification.
# Leave blank to use the built-in on-device dual checks.
VITE_AI_VERIFY_ENDPOINT=
```

### 🏗️ Production build

```bash
npm run build
npm run preview -- --port 12001
```

### 🧪 Useful routes

| Route | What it shows |
| --- | --- |
| `/` | Full-screen live globe + floating UI |
| `/?static=1` | Freeze the globe rotation (great for screenshots) |
| `/method` | How the data and confidence ladder work |
| `/about` | Product principles and limits |
| `/faq` | Common questions |
| `/explore` | Browse incidents and resources |

---

## 📂 Project Structure

```text
FrostSense/
├── 🗺️ src/components/map/          # MapView, SearchBar, FilterPills, pins, legend
├── 📋 src/components/panels/       # DetailPanel + AI verification display
├── 🪟 src/components/modals/       # Report, Watch Area, Emergency Dialer
├── 🧠 src/lib/                     # NWS, weather, reports, verification, seed data
│   ├── nws.ts                      # official alerts + polygon geometry
│   ├── weather.ts                  # Open-Meteo + frostbite math
│   ├── verification.ts             # dual AI checks + edge endpoint
│   ├── incidentConfig.ts           # Twemoji codes, tones, labels
│   ├── seed.ts                     # 184 global demo incidents + 25 resources
│   └── emergencyNumbers.ts         # country-aware dialer data
├── 🎨 src/index.css                # design tokens + radar pin animation
├── 🐘 supabase/                    # SQL schema + Edge Functions
├── 🖼️ docs/                        # README screenshots
└── ⚙️ public/                      # logo, icons, manifest, service worker
```

---

## 🏅 Why FrostSense Wins

| 🥇 Criterion | ❄️ How FrostSense answers |
| --- | --- |
| **Originality** | A winter-specific operations map that fuses official alerts, weather, community reports, AI verification and warming resources — not another generic weather dashboard. |
| **Adherence to Track** | 100% **Winter Emergency Services**: earlier hazard awareness, verified community eyes, warming resources and a country-aware emergency dialer. |
| **Completion** | Fully working live map, NWS polygons, 184 demo incidents, report flow, dual AI checks, confidence ladder, watch areas, push, emergency dialer, mobile layout and production build. |
| **Learning** | MapLibre globe marker positioning, Twemoji icon determinism, multi-source confidence design, service-worker push and graceful zero-key architecture. |
| **Design** | Calm, professional, full-screen floating UI with light blue primary actions, dark blue secondary actions, color-coded severity and readable typography. |
| **Technology** | React + TypeScript + Vite + Tailwind + MapLibre + Supabase + NWS + Open-Meteo + Twemoji + Web Push — many real integrations, one coherent product. |

---

## 🗺️ Roadmap

- [x] Live NWS winter alerts + polygons
- [x] Full-screen 3D globe + flat map
- [x] Community reports + dual AI verification
- [x] Confidence ladder + detail panel
- [x] Warming centers, hospitals and rescue teams
- [x] Watch Areas + browser push
- [x] Country-aware emergency dialer
- [x] Twemoji radar markers + pulsing rings
- [x] 184-record global demo layer (opt-out)
- [ ] State DOT road-condition feeds
- [ ] Native mobile apps with background push
- [ ] Community verification network with local organizations
- [ ] Multilingual UI (EN / ES / FR)
- [ ] Offline map packs

---

## 🤝 Contributing

Ideas, data sources, bug reports and new winter feeds are welcome.

1. 🍴 Fork the repo.
2. 🌿 Create a branch: `git checkout -b feat/my-idea`.
3. 💾 Commit: `git commit -m "feat: my idea"`.
4. 🚀 Open a PR with a clear description and screenshots.

Please keep the confidence ladder honest: do not label a community report as an official alert, and do not hide the AI verdicts.

---

## 📜 License

[MIT](LICENSE) — free to use, learn from and build on.

Data remains subject to its providers’ terms: NWS / NOAA, Open-Meteo, FEMA and Twemoji (CC-BY 4.0 for the icons).

---

<div align="center">

### ❄️ Winter Emergency Services — because the cold does not wait for the news. 🚨

**Built with ❤️ for Hackstead: Winterfest 2026**

⭐ *If FrostSense helped you see a hazard sooner, star the repo.* ⭐

</div>
