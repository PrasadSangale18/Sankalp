<div align="center">

<br />

<img src="./public/favicon.svg" alt="Sankalp Logo" width="84" height="84" />

# SANKALP

### **An Offline-First Personal Operating System for Execution, Knowledge, Time, Habits & Cash-Flow**

*Unifying Life OS, Human OS, Second Brain, and Productivity OS principles in a local-first Progressive Web App.*

[![Live App](https://img.shields.io/badge/Live_App-aisankalp.vercel.app-2E7D5B?style=for-the-badge&logo=vercel&logoColor=white)](https://aisankalp.vercel.app/)
[![React](https://img.shields.io/badge/React-19.2-191919?style=for-the-badge&logo=react&logoColor=72C68B)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-191919?style=for-the-badge&logo=typescript&logoColor=72C68B)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-191919?style=for-the-badge&logo=vite&logoColor=72C68B)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-191919?style=for-the-badge&logo=tailwindcss&logoColor=72C68B)](https://tailwindcss.com/)
[![IndexedDB](https://img.shields.io/badge/Local_DB-Dexie_4.4-191919?style=for-the-badge&logo=databricks&logoColor=72C68B)](https://dexie.org/)
[![Tests](https://img.shields.io/badge/Vitest-324_Passed_(62_Suites)-2E7D5B?style=for-the-badge&logo=vitest&logoColor=white)](./src)
[![License: MIT](https://img.shields.io/badge/License-MIT-4EAA78?style=for-the-badge)](LICENSE)

<br />

[Live Prototype](https://aisankalp.vercel.app/) · [Capabilities](#core-capabilities) · [Architecture](#architecture) · [Quick Start](#quick-start) · [Engineering Guide](docs/ENGINEERING.md) · [Contributing](CONTRIBUTING.md)

<br />

<img src="./public/og-preview.png" alt="Sankalp Execution Command Center Preview" width="820" />

</div>

---

## Why Sankalp Exists

Most knowledge workers scatter daily responsibilities across separate task lists, note apps, habit trackers, countdown timers, spreadsheets, and personal finance logs. Constant context switching increases decision fatigue and disconnects daily work from long-term goals.

**Sankalp** consolidates planning, focused execution, and personal reflection into a single browser-native workspace that prioritizes **clarity, speed, and data ownership**:

- **Zero Mandatory Account or Cloud Lock-In:** Runs immediately in browser IndexedDB (`Dexie.js`) with full offline PWA support.
- **Calm, Distraction-Free Interface:** No advertising scripts, third-party analytics trackers, or noisy notification spam.
- **Built Around Action:** Converts unstructured thoughts directly into hierarchical tasks, time blocks, and focus sprints across five balanced pillars (**Body, Mind, Social, Money, Spiritual**).

---

## Core Capabilities

Sankalp separates **what is implemented today**, **optional BYOK/cloud integrations**, and **future roadmap items** clearly:

### Implemented Modules

| Module | Routes | What It Does |
| :--- | :--- | :--- |
| **Executive Command Center** | `/` · `/dashboard` · `/today` | Surfaces the deterministic `#1 Next Best Action`, inline 2-minute micro-starter timer, distraction parking lot, 10-second completion **Undo**, progressive-disclosure Action Scoreboard, and CSV/XLSX Data Sheet. |
| **Tasks & Eisenhower Matrix** | `/matrix` · `/tasks` · `/list` · `/sheet` | Drag-and-drop prioritization (**Do, Decide, Delegate, Delete**) with parent → child → nested subtask hierarchy, quick-capture (`Q` / `C`), deadlines, and pillar filters. |
| **Notes, Mind Maps & Journal** | `/notes` · `/canvas` · `/journal` | Independent long-form Markdown notes with `[[Wiki Links]]` (free from mandatory categorization), dedicated per-note interactive D3 force/tree Mind Maps, date-indexed Journal Calendar, and 19 embeddable productivity tools. |
| **Deep Work & Circadian Calendar** | `/focus` · `/calendar` | Single-task Focus Cockpit with Pomodoro timers, distraction-shield guardrails, urge parking, Web Audio acoustic feedback, and Day / Week / Month time blocking. |
| **Growth Hub & Cash-Flow Engine** | `/habits` · `/study` · `/fitness` | Atomic habit streaks, LeetCode-style Skills Practice Arena, SM-2 Spaced Repetition flashcards, body vitality metrics, career tracker, and a local 50/30/20 **Personal Cash-Flow Engine** with 1-click Matrix queueing. |
| **Connect & FitConnect** | `/connect` · `/fitconnect` | Proof-of-work and biometric summary cards alongside peer output state comparisons with delta benchmarks. |
| **Theme & Accessibility System** | Global | Switch cleanly between **Green Dark** (`#0D120F`), **Full Dark Charcoal** (`#191919`–`#2D2D2D`), and **Full Light** (`#F6F8FB`) with WCAG AA verified contrast (`>= 4.5:1`), high-contrast dual focus rings, semantic link/button landmarks, and a 5-slot mobile navigation bar. |

### Optional Integrations (BYOK / Self-Configured)

- **Supabase PostgreSQL Cloud Sync:** Optional PKCE authentication and multi-device synchronization via an outbox queue (`supabase/schema.sql`) protected by Row-Level Security (`RLS`).
- **Bring-Your-Own-Key (BYOK) AI Assistance:** Optional task/goal decomposition helper stored strictly in active-tab `sessionStorage` (`src/utils/aiKeyStorage.ts`) and cleared automatically on sign-out.

### Roadmap

- Interactive multi-device conflict resolution UI for offline edits across concurrent sessions.
- Automated Playwright end-to-end regression coverage in CI across desktop (`1280px`) and mobile (`375px`) viewports.
- Dedicated Python/FastAPI microservice for background scheduling and heavy AI workflows (opt-in companion).

---

## Architecture

```mermaid
flowchart TD
    UI["React 19 + Tailwind CSS v4 UI"]
    Store["Zustand 5 State Store (src/store/)"]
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

For deeper technical internals (Dexie tables, chunk loading resilience, Workbox PWA precaching, and route resolution), see **[Architecture](docs/ARCHITECTURE.md)** and the **[Engineering Guide](docs/ENGINEERING.md)**.

---

## Technology Stack

| Layer | Choice | Package / Source |
| :--- | :--- | :--- |
| **Frontend Framework** | React `19.2` + TypeScript `6.0` | `react`, `react-dom`, `typescript` |
| **Build & PWA** | Vite `8.3` + `vite-plugin-pwa` | `vite`, Workbox SW generation |
| **Styling & Design System** | Tailwind CSS `4.3` + CSS Custom Tokens | `tailwindcss`, `@radix-ui/*` primitives |
| **State Management** | Zustand `5.0` | `zustand` (`src/store/index.ts`) |
| **Offline Persistence** | Dexie `4.4` (IndexedDB) | `dexie` (`src/db/index.ts`) |
| **Optional Cloud DB & Auth** | Supabase PostgreSQL (RLS + PKCE) | `@supabase/supabase-js`, `supabase/` |
| **Visualization & Drag-Drop** | D3.js `7.9`, dnd-kit, Framer Motion | `d3`, `@dnd-kit/core`, `framer-motion` |
| **Testing & Static Analysis** | Vitest `5.0` + Oxlint `1.81` + `tsc -b` | `vitest`, `oxlint` |

---

## Project Structure

```text
Sankalp/
├── .github/
│   ├── ISSUE_TEMPLATE/          # Bug report, feature request, and security contact config
│   ├── pull_request_template.md # Standardized PR verification checklist
│   └── workflows/               # CI quality gate (ci.yml) & GitHub Pages deploy (deploy.yml)
├── docs/
│   ├── PRODUCT.md               # Product vision, 5 life pillars, capabilities & roadmap
│   ├── UI_UX.md                 # Theme tokens, WCAG AA contrast, focus & layout standards
│   ├── ARCHITECTURE.md          # 5-layer local-first system, Dexie schema & sync lifecycle
│   └── ENGINEERING.md           # Tech stack, developer workflow, tests & code standards
├── public/                      # PWA icons, favicon.svg, og-preview.png, 404.html, robots.txt
├── scripts/
│   └── check-safe.cjs           # Automated repository secret & hygiene guard
├── src/
│   ├── components/              # Feature UI (dashboard, focus, matrix, notes, growth, connect, ui)
│   ├── contexts/                # Floating focus timer context provider
│   ├── data/                    # Productivity frameworks registry & domain catalogs
│   ├── db/                      # Dexie IndexedDB schema, migrations & demo seed data
│   ├── store/                   # Zustand store, backup import/export & outbox mutations
│   ├── theme/                   # Theme persistence & semantic palette tokens
│   ├── types/                   # Shared TypeScript interfaces (Item, User, ThemeMode)
│   └── utils/                   # Sync engine, prioritization, SM-2 study, wiki-links, security audit
├── supabase/
│   ├── schema.sql               # Core RLS-isolated PostgreSQL schema
│   ├── migrations/              # Parity schema migrations (002_item_parity.sql)
│   └── rls-test.sql             # Row-Level Security verification queries
├── .env.example                 # Optional Supabase & base-path environment template
├── CHANGELOG.md                 # Chronological release and engineering log
├── CODE_OF_CONDUCT.md           # Contributor Covenant v2.1
├── CONTRIBUTING.md              # Local workflow, guidelines, and PR verification rules
├── LICENSE                      # MIT License
├── SECURITY.md                  # Security architecture, controls & vulnerability reporting
├── package.json                 # Dependencies and workspace scripts
├── vercel.json                  # Security headers (CSP, HSTS, XFO) & explicit SPA rewrites
└── vite.config.ts               # Build splitting, PWA config & CSS fallback sanitization
```

---

## Quick Start

### Prerequisites
- **Node.js** `v18+` (Node `22` used in CI)
- **npm** `v9+`

### 1. Clone and Install

```bash
git clone https://github.com/PrasadSangale18/Sankalp.git
cd Sankalp
npm install
```

### 2. Run Locally

```bash
npm run dev
```

Open `http://localhost:5173`. Sankalp boots immediately into **Local-First Mode** with no `.env` file or login account needed.

### 3. Optional Environment Variables

Copy `.env.example` to `.env` **only** if enabling multi-device Supabase authentication and PostgreSQL sync:

```bash
cp .env.example .env
```

| Variable | Required? | Purpose |
| :--- | :---: | :--- |
| `VITE_SUPABASE_URL` | No | Supabase project URL for optional cloud sync & PKCE auth |
| `VITE_SUPABASE_ANON_KEY` | No | Supabase public anon key (protected by Row-Level Security) |
| `VITE_BASE_PATH` | No | Override base path (`/` on Vercel, `/Sankalp/` on GitHub Pages) |

Never commit `.env` files or personal API keys. Run `npm run check:safe` before pushing to verify clean repository hygiene.

---

## Available Scripts

```bash
npm run dev          # Start Vite development server (--host)
npm run check:safe   # Run secret, JWT, service-role, and tracked-file safety checks
npm run lint         # Run Oxlint static analysis across src/
npm test             # Run all 62 Vitest suites (324 unit & integration tests)
npm run build        # Run strict TypeScript check (tsc -b) and build production bundle
npm run preview      # Preview production dist/ bundle locally on port 4173
```

---

## Data Sovereignty, Authentication & Security

- **Local-First Persistence:** Tasks, notes, mind maps, focus sessions, and cash-flow records live inside IndexedDB (`LifeOSDatabase`) on your device. Full JSON workspace snapshots can be exported or restored via **Settings → Backup & Restore**.
- **Authentication:** Unconfigured deployments use instant device-local workspace entry with zero external calls. When Supabase env vars are provided, sign-in uses OAuth/email **PKCE** (`supabaseClient.ts`).
- **Hardened Response Headers:** Deployed builds enforce `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy` via `vercel.json`.
- **Vulnerability Disclosure:** Please report security concerns privately following [`SECURITY.md`](SECURITY.md).

---

## Deployment

### Vercel (Primary)
1. Import the repository into Vercel with the default **Vite** preset (`npm run build`, output directory `dist`).
2. `vite.config.ts` detects `VERCEL=1` automatically and sets `base: '/'`.
3. `vercel.json` serves static assets, rewrites valid SPA routes to `/index.html`, and returns HTTP `404` (`public/404.html`) for unknown URLs.

### GitHub Pages
- `.github/workflows/deploy.yml` builds and publishes `./dist` using repository base path `/Sankalp/` when triggered on `main` pushes or `workflow_dispatch`. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as GitHub repository secrets only if you want cloud sync enabled on Pages.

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

## Contributing & License

Contributions focused on code clarity, offline reliability, accessibility, and clean UX are welcome. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** and our **[Code of Conduct](CODE_OF_CONDUCT.md)** before opening a pull request.

Released under the **[MIT License](LICENSE)** · Maintained by **[Prasad Sangale](https://github.com/PrasadSangale18)**.
