<div align="center">

<br />

<img src="./public/favicon.svg" alt="Sankalp Logo" width="76" height="76" />

# SANKALP

### **Your Personal Life OS — Execution, Second Brain, Habits & Five-Pillar Clarity**

*A local-first Progressive Web App uniting task execution, knowledge management, journaling, focus workflows, and personal growth in one workspace.*

[![Live App](https://img.shields.io/badge/Live_App-aisankalp.vercel.app-2E7D5B?style=for-the-badge&logo=vercel&logoColor=white)](https://aisankalp.vercel.app/)
[![React](https://img.shields.io/badge/React-19.2-191919?style=for-the-badge&logo=react&logoColor=72C68B)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-191919?style=for-the-badge&logo=typescript&logoColor=72C68B)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-191919?style=for-the-badge&logo=vite&logoColor=72C68B)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-191919?style=for-the-badge&logo=tailwindcss&logoColor=72C68B)](https://tailwindcss.com/)
[![IndexedDB](https://img.shields.io/badge/Local_DB-Dexie_4.4-191919?style=for-the-badge&logo=databricks&logoColor=72C68B)](https://dexie.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-4EAA78?style=for-the-badge)](LICENSE)

<br />

[Live App](https://aisankalp.vercel.app/) · [Architecture](docs/ARCHITECTURE.md) · [Engineering Guide](docs/ENGINEERING.md) · [Contributing](CONTRIBUTING.md)

</div>

---

## Table of Contents

- [What Is Sankalp?](#what-is-sankalp)
- [Core Features](#core-features)
- [The Five Life Pillars](#the-five-life-pillars)
- [Second Brain & Knowledge Management](#second-brain--knowledge-management)
- [AI & PromptWise](#ai--promptwise)
- [Product Preview](#product-preview)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Data, Privacy & Security](#data-privacy--security)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## What Is Sankalp?

Most people scatter their daily responsibilities across separate to-do lists, note apps, habit trackers, countdown timers, spreadsheets, and finance logs. Constant context switching increases decision fatigue and widens the gap between long-term goals and daily execution.

**Sankalp** brings planning, focused execution, knowledge capture, and personal development into one browser-native workspace built around three principles:

- **Local-First by Default:** Boots directly into browser IndexedDB (`Dexie.js`) with no mandatory account or external backend required.
- **Execution Over Clutter:** Surfaces the highest-leverage next action, 2-minute micro-starters, and distraction parking rather than passive lists.
- **Balanced Across Five Pillars:** Organizes goals, tasks, and habits across **Body, Mind, Social, Money, and Spiritual**.

---

## Core Features

| Area | Routes | Implemented Capabilities |
| :--- | :--- | :--- |
| **Execution Dashboard** | `/` · `/dashboard` · `/today` | `#1 Next Best Action` hero, 2-minute micro-starter, distraction parking, 10-second completion **Undo**, Bento KPI cards, `5-Pillar Pulse` strip, and collapsible Action Scoreboard & Data Sheet. |
| **Tasks & Eisenhower Matrix** | `/matrix` · `/tasks` · `/list` · `/sheet` | Drag-and-drop **Do / Decide / Delegate / Delete** quadrants (`dnd-kit`), parent → child → subtask hierarchy, quick-capture (`Q` / `C`), deadlines, and pillar filters. |
| **Second Brain** | `/notes` · `/canvas` · `/journal` | Independent long-form Markdown notes with `[[Wiki Links]]`, date-indexed Daily Journal, interactive D3 Mind Maps, and embeddable productivity utilities. |
| **Deep Work & Calendar** | `/focus` · `/calendar` | Flow Cockpit with Pomodoro sprints, distraction-shield guardrails, Web Audio feedback, and Day / Week / Month circadian time blocking. |
| **Personal Growth** | `/habits` · `/study` · `/fitness` | Habit streak tracking, Skills Practice Arena, SM-2 spaced-repetition flashcards, body vitality metrics, career tracker, and a local 50/30/20 Cash-Flow Engine. |
| **Connect & FitConnect** | `/connect` · `/fitconnect` | Proof-of-work and biometric summary cards with peer output state comparisons. |
| **Themes & Navigation** | Global | **Green Dark**, **Full Dark Charcoal**, and **Full Light** themes; desktop hover-expandable `72px` icon rail; mobile Liquid Glass TopBar and floating bottom dock. |

---

## The Five Life Pillars

Sankalp organizes personal development across **five canonical life pillars**:

| Pillar | Internal Key | Focus Area |
| :--- | :--- | :--- |
| **Body** | `physical` | Physical health, fitness, energy, sleep, and body vitality tracking. |
| **Mind** | `mental` | Learning, intellectual growth, skills practice, study, and knowledge capture. |
| **Social** | `relational` | Relationships, communication, community, and social commitments. |
| **Money** | `financial` | Financial literacy, budgeting, cash-flow tracking, and career execution. |
| **Spiritual** | `spiritual` | Inner development, mindfulness, values, purpose, and personal reflection. |

---

## Second Brain & Knowledge Management

Sankalp keeps its knowledge tools distinct rather than merging them into one storage format:

- **Notes (`/notes`):** Long-form Markdown documents with `[[Wiki Links]]`, independent of mandatory pillar classification.
- **Journal (`/journal`):** Date-indexed daily reflection entries.
- **Mind Maps (`/mindmap`, `/canvas`):** Interactive D3 force/tree visualizations, including dedicated per-note mind maps.
- **Universal Jump (`Ctrl + K` / `Cmd + K`):** Command palette for jumping across views, tasks, and notes.

---

## AI & PromptWise

- **PromptWise & Task Decomposition:** Optional AI-assisted breakdown of goals and complex tasks into actionable steps.
- **Bring Your Own Key (BYOK):** AI features require a user-provided API key configured in the browser. Keys are stored in active-tab `sessionStorage` (`src/utils/aiKeyStorage.ts`) and cleared on sign-out.
- **No Built-In Hosted AI:** Without a user-supplied key, all core local productivity features continue to operate normally.

---

## Product Preview

<div align="center">
  <img src="./public/og-preview.png" alt="Sankalp Execution Command Center Preview" width="820" />
</div>

---

## Technology Stack

| Layer | Technology | Source |
| :--- | :--- | :--- |
| **Frontend** | React `19.2` + TypeScript `6.0` | `react`, `react-dom`, `typescript` |
| **Build & PWA** | Vite `8.3` + `vite-plugin-pwa` | `vite`, Workbox service worker |
| **Styling** | Tailwind CSS `4.3` + CSS Custom Tokens | `tailwindcss`, `@radix-ui/*` |
| **State Management** | Zustand `5.0` | `zustand` (`src/store/index.ts`) |
| **Local Persistence** | Dexie `4.4` (IndexedDB) | `dexie` (`src/db/index.ts`) |
| **Optional Cloud** | Supabase PostgreSQL (RLS + PKCE) | `@supabase/supabase-js`, `supabase/` |
| **Visualization & DnD** | D3.js `7.9`, `dnd-kit`, Framer Motion `14.1` | `d3`, `@dnd-kit/core`, `framer-motion` |
| **Testing & Linting** | Vitest `5.0` + Oxlint `1.81` + `tsc -b` | `vitest`, `oxlint` |

---

## Architecture Overview

```mermaid
flowchart TD
    UI["React 19 + Tailwind CSS v4 UI"]
    Store["Zustand 5 Store (src/store/)"]
    Dexie["Dexie 4.4 IndexedDB (src/db/index.ts)"]
    Outbox["Transactional Outbox Queue"]
    Sync["Cursor-Paginated Sync Engine (src/utils/syncEngine.ts)"]
    Supabase["Optional Supabase PostgreSQL + RLS (supabase/)"]
    Visuals["D3.js Mind Maps & dnd-kit Drag-and-Drop"]

    UI <--> Store
    UI --> Visuals
    Store <--> Dexie
    Dexie --> Outbox
    Outbox --> Sync
    Sync -.->|"Optional TLS / PKCE"| Supabase
```

For deeper internals, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/ENGINEERING.md](docs/ENGINEERING.md).

---

## Project Structure

```text
Sankalp/
├── .github/                  # Issue templates, PR template, and CI/Pages workflows
├── docs/                     # PRODUCT.md, UI_UX.md, ARCHITECTURE.md, ENGINEERING.md
├── public/                   # PWA icons, favicon.svg, og-preview.png, 404.html, robots.txt
├── scripts/
│   └── check-safe.cjs        # Secret, JWT, and tracked-file hygiene check
├── src/
│   ├── components/           # Feature UI (dashboard, focus, matrix, notes, growth, connect, ui)
│   ├── contexts/             # Floating focus timer context provider
│   ├── data/                 # Productivity frameworks & domain catalogs
│   ├── db/                   # Dexie IndexedDB schema, migrations & seed data
│   ├── store/                # Zustand store, backup import/export & outbox mutations
│   ├── theme/                # Theme persistence & semantic palette tokens
│   ├── types/                # Shared TypeScript interfaces
│   └── utils/                # Sync engine, prioritization, SM-2, wiki-links, safety helpers
├── supabase/                 # PostgreSQL schema, migrations & RLS verification queries
├── .env.example              # Optional Supabase & base-path environment template
├── package.json              # Scripts and dependencies
├── vercel.json               # Security headers & SPA rewrites
└── vite.config.ts            # Chunk splitting, PWA config & build settings
```

---

## Getting Started

### Prerequisites

- **Node.js** `v18+` (`v22` used in CI)
- **npm** `v9+`

### Installation & Local Development

```bash
git clone https://github.com/PrasadSangale18/Sankalp.git
cd Sankalp
npm install
npm run dev
```

Open `http://localhost:5173/Sankalp/` (or `http://localhost:5173/` if `VITE_BASE_PATH=/` is set). Sankalp boots into local-first mode with no `.env` file required.

### Code Quality & Verification

```bash
npm run check:safe   # Verify no secrets or restricted files are tracked
npm run lint         # Run Oxlint static analysis
npm test             # Run Vitest unit & integration test suite
npm run build        # Run tsc -b and build production bundle to dist/
npm run verify       # Run check:safe, lint --quiet, test, and build sequentially
npm run preview      # Preview production dist/ bundle locally
```

---

## Environment Configuration

Copy `.env.example` to `.env` **only** if enabling optional Supabase authentication and cloud sync:

```bash
cp .env.example .env
```

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `VITE_SUPABASE_URL` | No | Supabase project URL for optional PKCE auth and cloud sync |
| `VITE_SUPABASE_ANON_KEY` | No | Supabase public anon key (enforced by Row-Level Security) |
| `VITE_BASE_PATH` | No | Override router/asset base path (`/` on Vercel, `/Sankalp/` on GitHub Pages) |

Never commit `.env` files or personal API keys.

---

## Data, Privacy & Security

- **Local IndexedDB (`Dexie.js`):** Tasks, goals, projects, habits, notes, journal entries, mind maps, and the sync outbox are stored locally in `LifeOSDatabase`.
- **Browser `localStorage`:** UI preferences, theme selection, and certain module states (such as Cash Flow, Skills, Focus History, and Canvas) are stored in `localStorage` and remain device-local.
- **Session-Only AI Keys:** BYOK API keys are stored in `sessionStorage` and cleared on sign-out or tab close. Requests to external AI providers only occur when you explicitly invoke an AI feature with your own key.
- **Optional Cloud Sync:** When Supabase is configured, core Dexie entities synchronize via an outbox queue protected by Row-Level Security (`supabase/schema.sql`). Device-local `localStorage` modules do not automatically sync across devices.
- **Backups:** Full JSON workspace snapshots can be exported and restored via **Settings → Backup & Restore**. Users are responsible for maintaining periodic backups.
- **Security Headers & Reporting:** Production Vercel deployments configure `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy` in `vercel.json`. See [SECURITY.md](SECURITY.md) for vulnerability reporting.

---

## Keyboard Shortcuts

| Shortcut | Action | Scope |
| :--- | :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Command Palette & Universal Jump | Global |
| `Q` / `C` | Open Quick Capture Modal | Global |
| `Ctrl + Shift + S` | Toggle / Pin Sidebar | Global |
| `Escape` | Close active dialog, drawer, or popover | Global |
| `1` – `5` | Filter matrix by Life Pillar | Tasks & Matrix |
| `[[` | Insert wiki link between notes | Notes Editor |
| `Tab` / `Enter` | Add child / sibling branch node | Mind Map |

---

## Deployment

### Vercel (Primary)

1. Import the repository into Vercel with the **Vite** preset (`npm run build`, output directory `dist`).
2. `vite.config.ts` detects `VERCEL=1` and sets `base: '/'`.
3. `vercel.json` serves static assets, rewrites SPA routes to `/index.html`, and returns `public/404.html` for unknown paths.

### GitHub Pages

- `.github/workflows/deploy.yml` builds and publishes `./dist` with base path `/Sankalp/` on `main` pushes or `workflow_dispatch`.

---

## Roadmap

Planned engineering directions (not yet implemented):

- Interactive multi-device conflict resolution UI for concurrent offline edits.
- Automated Playwright end-to-end regression coverage in CI across desktop and mobile viewports.
- Cross-device sync coverage for remaining `localStorage`-backed modules.

---

## Contributing

Contributions focused on code clarity, offline reliability, and clean UX are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

---

## License

Released under the **[MIT License](LICENSE)** · Maintained by **[Prasad Sangale](https://github.com/PrasadSangale18)**.
