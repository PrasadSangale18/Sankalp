<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="Sankalp Logo" />

# Sankalp

**Turn intentions into action. Turn action into progress.**

A local-first Personal Productivity & Life Operating System that unifies task execution, focus workflows, habit tracking, networked notes, and goal telemetry in one distraction-free workspace.

[![Live App](https://img.shields.io/badge/Live-aisankalp.vercel.app-2E7D5B?style=flat-square&logo=vercel&logoColor=white)](https://aisankalp.vercel.app/)
[![React](https://img.shields.io/badge/React-19.2-205C43?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-39845A?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-4CAF50?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-264_Passed-72C68B?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![IndexedDB](https://img.shields.io/badge/Storage-Dexie_IndexedDB-059669?style=flat-square)](https://dexie.org/)
[![PWA](https://img.shields.io/badge/PWA-Offline_Ready-10B981?style=flat-square)](https://aisankalp.vercel.app/)

[Live Demo](https://aisankalp.vercel.app/) · [Architecture Blueprint](docs/ARCHITECTURAL_BLUEPRINT.md) · [Design System](docs/DESIGN_SYSTEM.md) · [Report an Issue](https://github.com/PrasadSangale18/Sankalp/issues)

</div>

---

## Table of Contents

- [What Is Sankalp?](#what-is-sankalp)
- [Why Sankalp?](#why-sankalp)
- [Core Features](#core-features)
- [Screenshots & Product Preview](#screenshots--product-preview)
- [Technology Stack](#technology-stack)
- [Architecture & Project Structure](#architecture--project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Usage Guide](#usage-guide)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)
- [Contact & Links](#contact--links)

---

## What Is Sankalp?

**Sankalp** (संकल्प, *meaning resolve or firm intention*) is an offline-first web application and Progressive Web App (PWA) designed to connect long-term goals with daily execution.

It is built around three core objectives:
1. **Increase focus** by removing algorithmic feeds, notification noise, and visual clutter.
2. **Reduce the time between intention, action, and goals** through structured prioritization and instant task-initiation tools.
3. **Reduce confusion and cognitive overhead** by keeping tasks, notes, habits, and progress telemetry in a single unified system.

---

## Why Sankalp?

Most personal productivity setups fail because responsibilities are scattered across disconnected apps:

| Common Problem | How Sankalp Addresses It |
| :--- | :--- |
| **Too many disconnected tools** | Combines tasks, projects, habits, notes, mind maps, and analytics in one local database. |
| **Difficulty deciding what to do next** | Surfaces a single **#1 Next Best Action** cockpit backed by an Eisenhower 4-quadrant triage engine. |
| **Unorganized tasks & information** | Maps every commitment across **5 Life Pillars** (*Mind, Body, Wealth, People, Spirit*) with `[[WikiLink]]` notes. |
| **Procrastination & start friction** | Provides a **2-Minute Micro-Start**, **5-Minute Sprint**, and **Zen Focus** mode with ambient audio synthesis. |
| **Goals without actionable plans** | Connects long-term projects and milestones directly to daily priorities and 7-day completion velocity. |
| **Slow, cloud-dependent workflows** | Runs 100% locally in browser IndexedDB (`Dexie.js`) with sub-millisecond reads and full offline PWA support. |

---

## Core Features

### 1. Productivity & Task Execution
- **Intention-to-Action Cockpit:** Highlights the #1 Next Best Action with "Why It Matters", a built-in 2-minute micro-start timer, time block, and distraction parking lot.
- **Eisenhower Matrix & Multi-View Workspace:** Switch between **Matrix** (Q1 Do, Q2 Decide, Q3 Delegate, Q4 Eliminate with `@dnd-kit` drag-and-drop), **List**, **Projects**, **Inbox**, and **Data Sheet (XLSX/CSV)**.
- **5 Life Pillars:** Categorize and filter work across **Mind** (Mental), **Body** (Physical), **Wealth** (Financial), **People** (Relational), and **Spirit** (Spiritual).

### 2. Focus & Anti-Procrastination
- **Flow Cockpit & Zen Focus Mode:** Distraction-free sprint timer (`2m`, `5m`, `25m`, or custom task duration) with subtask checklists.
- **Web Audio Soundscape:** Synthesizes brown/white noise, rain, and binaural beats locally via the Web Audio API, plus subtle tactile UI click feedback.

### 3. Habits, Routines & Daily Journal
- **Atomic Habits Tracker:** Tracks daily streaks, time-of-day blocks, habit stacking anchors, and **Elastic Minimums** (low-energy fallback goals to preserve streaks).
- **Daily Journal & Weekly Review:** Dedicated journaling workspace and structured weekly retrospective workflow.

### 4. Second Brain & Knowledge Mapping
- **Notes & Knowledge Studio:** Multi-view Markdown notes with `[[WikiLink]]` autocomplete, hover peek popovers, and instant creation of linked notes.
- **HyperMindMap & Force Graph:** Dual-engine knowledge visualizer featuring a keyboard-navigable hierarchical tree (`Tab`, `Enter`, `F2`, arrow keys) and a `D3.js` force-directed graph, with `.md`, `.svg`, and `.json` export.

### 5. Productivity Hub & Decision Frameworks
- **19 Interactive Utilities & 95 Decision Frameworks:** Built-in offline tools including RICE/ICE Scorer, Action Priority Matrix, Kanban Board, Daily Planner, Time Tracker, PERT Estimator, Pomodoro Timer, Goal Tracker, Infinite Whiteboard, and Typing Speed Benchmark.
- **1-Click Matrix Bridges:** Send outputs from decision tools directly into Q1 or Q2 task queues.

### 6. Analytics & Progress Tracking
- **Life Scoreboard:** Tracks 7-day completion velocity, pillar balance distribution, overdue/stalled task alerts, and earned XP/levels derived directly from IndexedDB records.

### 7. Smart Intake & Optional Integrations
- **Smart Organizer:** Parses pasted text/bullet lists into categorized tasks or notes with Levenshtein near-duplicate detection and a local regex guard for sensitive patterns.
- **Task Breakdown AI *(Optional / BYOK)*:** Supports user-supplied OpenAI API keys for decomposing complex tasks into subtasks, with deterministic local heuristic decomposition when offline or unconfigured.
- **Cloud Sync *(Optional)*:** Works out of the box in local-first mode; supports optional Supabase authentication and outbox-backed PostgreSQL sync when `VITE_SUPABASE_*` variables are configured.

---

## Screenshots & Product Preview

| Light Mode — Intention-to-Action Cockpit | Green Dark Mode — Focus Workspace |
| :---: | :---: |
| ![Sankalp Dashboard Light Mode](docs/screenshots/dashboard-light.png) | ![Sankalp Dashboard Green Dark Mode](docs/screenshots/dashboard-dark.png) |
| *Clean executive header, #1 Next Best Action cockpit, and Top 3 priorities.* | *Distraction-free Green Dark theme with high-contrast action controls.* |

<div align="center">

![Sankalp System Architecture Overview](docs/screenshots/system-architecture.png)

*System Overview displaying the 5-stage operational pipeline and cross-cutting architecture matrix.*

</div>

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React `19.2`, TypeScript `6.0`, Vite `8.3`, Framer Motion `14.1` |
| **State & Local Persistence** | Zustand `5.0`, Dexie.js `4.4` (IndexedDB), Transactional Outbox Queue |
| **UI & Styling** | Tailwind CSS `v4.3`, Radix UI Primitives, Lucide React `1.55` |
| **Visualizations & Interaction** | D3.js `7.9` (`d3-force`, `d3-drag`, `d3-zoom`), `@dnd-kit` (`core`, `sortable`) |
| **Backend & Auth *(Optional)*** | Supabase (`@supabase/supabase-js` `2.117`) with PostgreSQL RLS ([`supabase/`](supabase/)) |
| **Testing & Code Quality** | Vitest `5.0`, `fake-indexeddb`, `oxlint` `1.81` |
| **PWA & Deployment** | `vite-plugin-pwa` `2.0` (Workbox), Vercel (`vercel.json`) |

---

## Architecture & Project Structure

Sankalp uses a **local-first reactive architecture**: UI components read and write optimistically via Zustand directly to IndexedDB (`Dexie.js`), ensuring zero-latency interactions offline. When optional Supabase credentials are present, mutations are queued in a persistent outbox and synchronized asynchronously.

```mermaid
flowchart TD
    UI["React 19 UI Workspaces<br/>(Dashboard, Focus, Habits, Notes, Mind Map)"]
    Store["Zustand Store (src/store/)"]
    Dexie["Dexie.js / IndexedDB (src/db/)"]
    Outbox["Outbox Queue & Sync Engine (src/utils/syncEngine.ts)"]
    Supabase["Optional Supabase Cloud<br/>(Auth + PostgreSQL RLS)"]

    UI <-->|"Optimistic Reads & Writes"| Store
    Store <-->|"Sub-ms Persistence"| Dexie
    Dexie -->|"Pending Mutations"| Outbox
    Outbox -.->|"When VITE_SUPABASE_* Configured"| Supabase
```

### Directory Structure

```text
Sankalp/
├── docs/                       # Architectural blueprints, design system & screenshots
│   ├── screenshots/            # Verified UI preview screenshots
│   ├── ARCHITECTURAL_BLUEPRINT.md
│   └── DESIGN_SYSTEM.md
├── public/                     # Static PWA assets, icons, robots.txt & sitemap.xml
├── scripts/                    # Safety & verification scripts (check-safe.cjs)
├── src/
│   ├── components/
│   │   ├── architecture/       # Visual architecture & flow diagrams
│   │   ├── canvas/             # HyperMindMap, D3 ForceGraph & cognitive labs
│   │   ├── common/             # MetricCard, ErrorBoundary & Toast system
│   │   ├── dashboard/          # Mobile executive dashboard & analytics charts
│   │   ├── focus/              # NextBestActionCockpit & FlowCockpitModal
│   │   ├── habits/             # HabitsView & elastic streak tracker
│   │   ├── notes/              # NotesWorkspace & WikiLink peek popover
│   │   ├── productivity/       # Productivity Hub (19 utilities & 95 frameworks)
│   │   ├── ui/                 # Radix-backed UI primitives
│   │   └── views/              # JournalView & auxiliary views
│   ├── data/                   # Prompts, research articles & stats registry
│   ├── db/                     # Dexie schema, upgrades & seed data
│   ├── hooks/                  # Sound & utility hooks
│   ├── store/                  # Zustand state, outbox & backup/import tests
│   ├── theme/                  # 3-mode theme persistence (Green Dark, Full Dark, Light)
│   ├── types/                  # TypeScript domain models
│   ├── utils/                  # Sync engine, Web Audio synth, AI intake & calculators
│   ├── App.tsx                 # Root router, layout shell & global shortcuts
│   └── main.tsx                # Application entry point
├── supabase/                   # SQL schema & RLS policy definitions
├── .env.example                # Optional Supabase environment variable template
├── package.json                # Dependencies & npm scripts
└── vite.config.ts              # Vite build, manual chunks & PWA configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** `v18.0.0` or higher
- **npm** (included with Node.js)

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/PrasadSangale18/Sankalp.git
   cd Sankalp
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables *(optional)*:**
   Sankalp runs out of the box in **Local-First Mode** with zero configuration. To enable optional Supabase cloud sync:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase project credentials in `.env.local`.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173/Sankalp/](http://localhost:5173/Sankalp/) (or the local URL printed by Vite).

5. **Run verification checks & production build:**
   ```bash
   npm run lint         # Run oxlint static analysis
   npm test             # Run Vitest unit & integration suite (264 tests)
   npm run check:safe   # Run secret & safety guard script
   npm run build        # Type-check (tsc -b) and build dist/
   npm run preview      # Preview production bundle locally
   ```

---

## Environment Variables

Defined in [`.env.example`](.env.example). Neither variable is required for local-first usage.

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `VITE_SUPABASE_URL` | No | `undefined` | Supabase project URL for optional cloud auth and PostgreSQL sync. |
| `VITE_SUPABASE_ANON_KEY` | No | `undefined` | Supabase anonymous public key for client-side RLS-protected queries. |

> **Security Note:** Never commit `.env.local`, API keys, or personal tokens. Optional AI breakdown keys entered in the UI are stored locally on the client and never checked into source control.

---

## Usage Guide

1. **Enter Workspace:** Click **Enter as Prasad Sangale** (or enter a custom local profile name) on the login screen to initialize your local IndexedDB workspace.
2. **Focus on Today's Priority:** Use the **#1 Next Best Action** cockpit at the top of the Dashboard to start a **2-Minute Micro-Start** or launch **Zen Focus**.
3. **Capture & Triage:** Press `Q` or `C` anywhere to quick-capture a task, assign a Life Pillar, and place it into an Eisenhower quadrant (`Q1 Do`–`Q4 Eliminate`).
4. **Build Knowledge:** Open **Notes & Knowledge** to write Markdown notes linked with `[[Note Title]]`, or switch to **Mind Map** to visualize and edit branches with keyboard shortcuts.
5. **Back Up Data:** Export or restore your entire workspace as JSON anytime from **Settings** (`Export & Data Backup`).

### Essential Keyboard Shortcuts

| Shortcut | Action | Scope |
| :--- | :--- | :--- |
| `Ctrl/Cmd + K` | Open Command Palette | Global |
| `Q` or `C` | Quick Capture Task Modal | Global |
| `Ctrl/Cmd + Shift + S` | Toggle / Pin Sidebar | Global |
| `Tab` / `Enter` / `F2` | Add Child / Sibling / Rename Node | Mind Map |
| `[[` | Insert / Auto-create WikiLink | Notes Editor |

---

## Roadmap

### Completed
- [x] Offline-first Dexie IndexedDB storage, transactional outbox queue & JSON backup/restore
- [x] Intention-to-Action Cockpit, Zen Focus Mode & Web Audio soundscape synthesizer
- [x] Eisenhower 4-Quadrant Matrix with drag-and-drop, List, Projects, Inbox & Data Sheet views
- [x] Atomic Habits tracker with Elastic Minimums & Daily Journal
- [x] Second Brain `[[WikiLink]]` workspace, HyperMindMap & D3.js Force Graph
- [x] Productivity Hub (`19` interactive utilities & `95` decision frameworks) with Matrix bridges
- [x] 3-mode theming (Green Dark, Full Dark OLED, Light) & mobile-responsive bottom dock

### Work in Progress & Planned
- [ ] Conflict-resolution UI for multi-device Supabase sync
- [ ] Expanded automated E2E browser test suite in CI
- [ ] Additional import/export adapters (Notion / Obsidian vault import)
- [ ] Dedicated open-source `LICENSE` file finalization

---

## Contributing

Contributions, bug reports, and documentation improvements are welcome.

1. Fork the repository and create a feature branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Keep changes focused and preserve existing local-first functionality.
3. Verify your changes pass TypeScript, lint, and tests before opening a Pull Request:
   ```bash
   npm run lint
   npm test
   npm run check:safe
   npm run build
   ```
4. Open a Pull Request describing the problem solved and how it was tested.

---

## License

No `LICENSE` file is currently present in the root of this repository. All rights remain with the author until an explicit open-source license file is added.

---

## Acknowledgements

- [React](https://react.dev/), [Vite](https://vitejs.dev/), [TypeScript](https://www.typescriptlang.org/), and [Tailwind CSS](https://tailwindcss.com/)
- [Dexie.js](https://dexie.org/) and [Zustand](https://zustand.docs.pmnd.rs/) for local-first state and IndexedDB persistence
- [D3.js](https://d3js.org/), [Radix UI](https://www.radix-ui.com/), [Lucide Icons](https://lucide.dev/), and [@dnd-kit](https://dndkit.com/)
- Productivity methodologies including the Eisenhower Matrix, Ivy Lee Method, and Atomic Habits

---

## Contact & Links

- **Live Application:** [https://aisankalp.vercel.app/](https://aisankalp.vercel.app/)
- **GitHub Repository:** [https://github.com/PrasadSangale18/Sankalp](https://github.com/PrasadSangale18/Sankalp)
- **Author:** Prasad Sangale
