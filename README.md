<p align="center">
  <img src="assets/hero-banner.svg" alt="Cricket Oracle AI — Match Analytics &amp; Win Probability Studio" width="100%" />
</p>

# Cricket Oracle AI — Match Analytics & Win Probability Studio

**Type:** Full-Stack Web App (Demo Telemetry) · Next.js 16 / React 19 / Recharts / TypeScript

An interactive cricket analytics dashboard with four focused workspaces: **Match Center** (Worm Graph, Manhattan Chart, and synchronized Win Probability Curve), **Toss Decision Engine**, **Live T20 Win & Score Simulator**, and **Venue Explorer** covering 12 international and domestic stadiums.

> [!NOTE]
> All fixtures, ball-by-ball overs, and historical split figures run on **clearly labeled offline demo telemetry** — no API keys, paid feeds, or external backend are required to run or explore this project. Server-side integration slots are stubbed in [`.env.example`](.env.example).

## Screenshots

| Match Center (1440px) | Toss Engine (1440px) |
| :---: | :---: |
| ![Match Center](screenshots/match-center-1440.png) | ![Toss Engine](screenshots/toss-engine-1440.png) |

| Win & Score Simulator (1440px) | Venue Explorer (1440px) |
| :---: | :---: |
| ![Win & Score Sim](screenshots/win-sim-1440.png) | ![Venue Explorer](screenshots/venues-1440.png) |

<p align="center">
  <img src="screenshots/match-center-375.png" alt="Mobile Match Center at 375px" width="260" />
</p>

## Architecture

```mermaid
flowchart LR
    UI["CricketStudio.tsx\n(Match Center · Toss · Sim · Venues)"] --> Engines["lib/engines.ts\n(predictToss · projectScore · computeWinProbability)"]
    UI --> Data["lib/cricketData.ts\n(12 Demo Venues · 3 Fixtures · Over Timelines)"]
    Data --> Engines
    Engines --> Charts["Recharts Responsive SVGs\n(Worm · Manhattan · Win Prob)"]
```

## Features

- **Match Center:** Switch across 3 demo fixtures (Men's International T20, Franchise League T20, and Women's WPL). Displays exact chase requirements, required run rate, pressure label, dual win-probability bar, **Worm Graph**, **Manhattan Chart**, and **Defending Team Win Probability Curve** — all derived from the same `computeWinProbability()` equation so banner percentages and curve endpoints match exactly.
- **Toss Decision Engine:** Deterministic heuristic combining venue pitch profile, dew factor, format weighting (`T20`, `ODI`, `WPL`), historical bat-first split, and home-condition edge.
- **Win & Score Simulator:** Live sliders for Target Score, Current Runs, Overs Completed, Wickets Lost, and Venue Par Context with projected range, required run rate, and logistic win probability.
- **Venue Explorer:** Search and filter 12 stadiums (`Batting`, `Balanced`, `Spin`, `Pace`) with T20/ODI averages, bat-first %, and Spin/Pace/Dew ratings.

## Analytical Equations (`lib/engines.ts`)

- **Score Projection:** Scales remaining overs by `currentRunRate × wicketFactor × phaseBoost × venueMult` (`wicketFactor = 0.55 + (wicketsInHand / 10) × 0.58`).
- **Chase Win Probability:** Logistic curve over normalized required run rate, wickets in hand, and overs remaining (`1 / (1 + e^-logit)`), clamped to `[2%, 98%]` during live chases.

## Tech Stack

- Next.js `16.2.6` (App Router, Turbopack), React `19.2.4`, TypeScript `5`
- Tailwind CSS v4, Recharts `3.8.1`, Lucide React icons
- Custom SVG favicon (`app/icon.svg`), accessible contrast, `prefers-reduced-motion` support

## Project Structure

```text
CRIC/
├── app/
│   ├── layout.tsx          # Page metadata & fonts
│   ├── globals.css         # Obsidian / pitch emerald / amber design tokens
│   ├── icon.svg            # Custom cricket seam favicon
│   └── page.tsx            # Entry page rendering CricketStudio
├── components/
│   └── CricketStudio.tsx   # Four-tab interactive analytics studio
├── lib/
│   ├── cricketData.ts      # 12 venue profiles & 3 demo match timelines
│   └── engines.ts          # Deterministic toss, score & win-prob engines
├── screenshots/            # Real browser QA captures (1440px & 375px)
├── .env.example            # Optional future API configuration template
└── Cricket_Oracle_AI_Free_Plan.md  # Original architecture planning doc
```

## Run Locally

```bash
npm install
npm run lint
npm run build
npm start
```

Open `http://localhost:3000`.

## What Was Improved

- Replaced the default Create Next App starter page with the full 4-tab **Cricket Oracle AI** studio.
- Fixed Recharts SSR sizing warnings using `useSyncExternalStore` + `minWidth={0}` so `npm run build` exits cleanly with zero chart warnings.
- Synchronized the timeline win-probability curve directly with `computeWinProbability()` so the chart matches the scoreboard banner.
- Expanded Venue Explorer to 12 stadiums for a balanced 4×3 grid at desktop widths.

## Known Limitations

- Uses deterministic demo fixtures and heuristic equations rather than a live CricAPI / cricketdata feed or trained ML model.
- Venue cards are informational display cards without a drill-down modal yet.
