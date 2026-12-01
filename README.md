<div align="center">

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="72" height="72" fill="none">
  <defs>
    <linearGradient id="favBgGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
    <linearGradient id="sankalpApexGrad" x1="4" y1="3" x2="28" y2="15" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#34D399" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>
    <linearGradient id="sankalpBaseGrad" x1="4" y1="16" x2="28" y2="29" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#059669" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
  </defs>
  <rect width="32" height="32" rx="8" fill="url(#favBgGrad)" />
  <rect width="31" height="31" x="0.5" y="0.5" rx="7.5" stroke="rgba(16,185,129,0.3)" stroke-width="1" />
  <path d="M 16 4.5 L 25 11.5 L 20.5 14.8 L 16 11.2 L 11.5 14.8 L 7 11.5 Z" fill="url(#sankalpApexGrad)" />
  <path d="M 11.5 14.8 L 16 11.2 L 20.5 14.8 L 20.5 18.2 L 16 14.6 L 11.5 18.2 Z" fill="#10B981" />
  <path d="M 16 27.5 L 7 20.5 L 11.5 17.2 L 16 20.8 L 20.5 17.2 L 25 20.5 Z" fill="url(#sankalpBaseGrad)" />
</svg>

# Sankalp

### Personal Autonomous Life Operating System & Sovereign Second Brain

[![Live Production](https://img.shields.io/badge/Production-aisankalp.vercel.app-2E7D5B?style=for-the-badge&logo=vercel&logoColor=white)](https://aisankalp.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19.2-205C43?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-39845A?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-4CAF50?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Tests-264%20Passed-72C68B?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Local-First Dexie](https://img.shields.io/badge/Database-IndexedDB%20Dexie-A3B89B?style=for-the-badge&logoColor=white)](https://dexie.org/)
[![PWA Ready](https://img.shields.io/badge/PWA-100%25%20Offline-059669?style=for-the-badge&logo=pwa&logoColor=white)](https://aisankalp.vercel.app/)

<p align="center">
  <strong>Sankalp</strong> (संकल्प) is an offline-first, high-performance <strong>Personal Autonomous Life Operating System</strong> engineered to eliminate digital friction, cognitive overload, and task paralysis.<br/>
  Designed to the ergonomic precision of <strong>Linear and Raycast</strong>, Sankalp unifies Eisenhower matrix execution, networked knowledge mapping, friction-reducing behavioral protocols, 31 offline decision calculators, and verified progression telemetry into a single flight deck.
</p>

[**Launch Live**](https://aisankalp.vercel.app/) • [**Master Blueprint**](docs/ARCHITECTURAL_BLUEPRINT.md) • [**5 Life Pillars**](#-the-5-sovereign-life-pillars) • [**Second Brain**](#-second-brain-knowledge-graph--mind-mapping) • [**Decision Hub**](#-decision-science-hub-31-offline-tools--1-click-bridges) • [**Shortcuts**](#️-keyboard-shortcuts) • [**Quick Start**](#-quick-start)

</div>

---

## Executive Overview: What is Sankalp?

Most personal software separates human functioning into disconnected silos:
* **Task Managers:** Present flat lists that induce anxiety and fatigue.
* **Knowledge Vaults:** Accumulate unorganized notes that fail to translate into concrete action.
* **Habit Trackers:** Operate in isolation from daily schedules and strategic priorities.

### The Closed-Loop Flywheel

Sankalp unites these domains into a continuous self-reinforcing flywheel:

```mermaid
flowchart LR
    A["1. INTAKE<br/>(Quick Capture / Smart Organizer)"] --> B["2. SYNTHESIS<br/>(Second Brain / Mind Map)"]
    B --> C["3. PRIORITIZE<br/>(Eisenhower Matrix / Keystone MIT)"]
    C --> D["4. EXECUTE<br/>(Deep Flow Timer / 5m Sprint)"]
    D --> E["5. REFLECT<br/>(Productivity Analytics / XP Ledger)"]
    E --> A
```

### Intention-to-Action Execution & Telemetry Graphs

```mermaid
xychart-beta
    title "Sankalp Execution Latency vs Focus Retention (Weekly Protocol)"
    x-axis ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    y-axis "Deep Focus Score (%)" 0 --> 100
    bar [62, 74, 79, 85, 88, 91, 94]
    line [58, 70, 76, 82, 86, 89, 93]
```

```mermaid
sequenceDiagram
    participant U as User (Mobile / Desktop)
    participant P as Pre-Paint & Theme Engine
    participant Z as Zustand Store + Dexie DB
    participant S as Sync Outbox (Optional Supabase)

    U->>P: Opens Sankalp (sankalp_theme_mode_v1)
    P-->>U: Zero-flash skeleton (#101510 / #000000 / #F8FAFC)
    U->>Z: Quick Capture -> Top 3 MIT -> Launch Deep Flow
    Z->>Z: Instant local IndexedDB write (0ms lag)
    Z--)S: Background outbox delta sync (when online)
```

---

## The 7 Core Operational Questions Sankalp Answers

```
┌────────────────────────────────────────────────────────────────────────┐
│                        THE 7 SANKALP QUESTIONS                         │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Where do I stand right now?     → Life Cockpit & Pillar Balance     │
│ 2. What matters most today?        → Keystone MIT (Priority Focus)     │
│ 3. What should I execute next?     → Eisenhower Matrix (Q1 Do / Q2 Plan)│
│ 4. How do I break procrastination? → 2-Min Micro-Start & Flow Timer    │
│ 5. Where is my knowledge stored?   → Second Brain Wiki & Mind Maps     │
│ 6. Am I actually progressing?      → 7-Day Velocity & Life Leveling    │
│ 7. What needs systemic adjustment? → Weekly Operating Review & Hub     │
└────────────────────────────────────────────────────────────────────────┘
```

---

## The 5 Sovereign Life Pillars

Every commitment, note, and habit in Sankalp maps to one of **5 Sovereign Life Pillars**:

| Pillar | Domain | What Lives Here | Purpose |
| :--- | :--- | :--- | :--- |
| **Mind** | *Second Brain & Cognition* | Notes, wikis, mental models, books, mind maps, ideas | Eliminates cognitive overload; builds permanent knowledge retention |
| **Body** | *Fitness & Biology* | Workouts, mobility protocols, sleep habits, routines | Establishes physical stamina and biological energy to execute |
| **Wealth** | *Business & Capital* | Deliverables, revenue goals, career milestones, finances | Drives economic leverage, runway, and enterprise growth |
| **People** | *Relationships & Network* | Family, key contacts, partnerships, social commitments | Maintains high-trust connections and mutual accountability |
| **Spirit** | *Alignment & Clarity* | Core convictions, daily reflections, evening chronicles | Prevents burnout; aligns daily actions with long-term vision |

---

## 8 Core Integrated Workspaces

### 1. Executive Flight Deck & Eisenhower Matrix (`/`)
* **Above-the-Fold Priority View:** Immediate visibility into all four quadrants (Q1 Do First, Q2 Decide, Q3 Delegate, Q4 Delete).
* **Burnout Ceiling:** Automatically alerts when active Q1 tasks exceed recommended capacity limits (5–7 items).
* **Drag-and-Drop Execution:** Symmetrical quadrants with smooth `@dnd-kit` drag sorting across priorities and pillars.

### 2. Focus State Cockpit & Anti-Procrastination Engine (`/focus`)
* **Keystone MIT Focus:** Anchors the single most critical task above the fold.
* **Rapid Activation Protocols:**
  * **2-Minute Micro-Start:** Deconstructs daunting tasks into trivial starter gestures.
  * **5-Minute Sprint:** Low-friction 300-second timer to establish activation momentum.
  * **Raymond Chandler "Do Nothing" Chamber:** Binary choice between executing the MIT or resting in silence.
  * **Ambient Audio Generator:** Built-in binaural beats, white noise, and rain generators.

### 3. Atomic Habits & Routines (`/habits`)
* **Time-of-Day Categorization:** Morning Priming, Midday Focus, Evening Wind-Down, and Anytime Rituals.
* **Elastic Tiers:** Configure Mini, Plus, and Elite habit targets so momentum survives high-stress days.
* **Habit Stacking Anchors:** Connect new habits to existing context anchors to establish automatic behavioral loops.

### 4. Second Brain & Notion Studio (`/notes`)
* **Multi-View Notes Engine:** Switch between Zettelkasten Board, compact List, and the full Notion Studio.
* **Bidirectional `[[WikiLink]]` Peek Popovers:** Hovering over any wiki link surfaces an inline preview card without navigating away.
* **1-Click Auto-Creation:** Clicking an unresolved wiki reference creates the corresponding document instantly.

### 5. HyperMindMap & Force Graph (`/mindmap`)
* **Dual Visualization Engines:** Interactive bezier radial tree map and D3.js force-directed knowledge network.
* **Notion & Figma Keyboard Navigation:** Standard key bindings (`Tab` for child, `Enter` for sibling, `F2` for rename, arrow keys for tree traversal).
* **1-Click Export:** Instant export to Markdown outlines (`.md`), vector canvas (`.svg`), or raw JSON data.

### 6. Smart Organizer & Bulk Intake (`/organizer`)
* **Intelligent Intake:** Paste unstructured notes, meeting transcripts, or task dumps for automatic extraction of priority, pillar, and deadlines.
* **Local Privacy Guard:** Built-in regex filters intercept sensitive data (card numbers, passwords, OTPs, IDs) before storage.
* **Fuzzy Duplicate Detection:** Identifies near-duplicate entries using Levenshtein distance metrics.

### 7. Productivity Hub: 31 Offline Decision Tools (`/utils`)
* Complete suite of decision frameworks, including RICE/ICE scorers, Action Priority Matrix, Backward Deadline Planners, and Meeting Cost Calculators.
* **1-Click Action Bridges:** Direct bridge buttons export calculated decisions straight into Q1 Do or Q2 Plan quadrants.

### 8. Life Scoreboard & Telemetry (`/analytics`)
* **Verified Dexie Telemetry:** Real-time XP, level progression, and 7-day completion velocity derived directly from local database records.
* **Pillar Balance Radar:** Real-time percentage share preventing over-indexing in one domain at the expense of health or relationships.

---

## Decision Science Hub: 31 Offline Tools & 1-Click Bridges

| Tool | Core Methodology | 1-Click Action Bridge |
| :--- | :--- | :--- |
| **RICE & ICE Scorer** | $\text{RICE} = \frac{\text{Reach} \times \text{Impact} \times \text{Confidence}}{\text{Effort}}$ | `[+ Q1 Do]` / `[+ Q2 Plan]` |
| **Action Priority Matrix** | 2x2 Impact vs Effort coordinate plot | `[+ Q1 Quick Win]` / `[+ Q2 Major Project]` |
| **Backward Deadline Buffer** | 20–30% unplanned delay buffer | `[+ Matrix]` with calculated safety milestones |
| **Eisenhower Analyzer** | 4D / 5D Strategy triage | `[+ Matrix]` triaging directly to Q1–Q4 |
| **Parkinson's Law Planner** | Artificial deadline compression | Auto-schedules aggressive focus sprints |
| **Pareto 80/20 Analyzer** | Vital few vs trivial many analysis | Highlights the top 20% needle-moving tasks |
| **Meeting Cost Calculator** | Monetary burn calculation per meeting minute | Exposes focus drain to cancel unnecessary sessions |
| **PERT Task Estimator** | 3-point estimation: $(O + 4M + P) / 6$ | Generates realistic task estimates |

---

## Modern Executive Interface (Linear / Raycast Standard)

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ [Matrix | List | Projects | Inbox]            Sankalp               [Q] [Search] [Moon] [PS]│
├───────────────┬────────────────────────────────────────────────────────────────────────┤
│ EXECUTION     │ Hello, Prasad.   [Level 5 · Disciplined Strategist | 3,850 XP]        │
│ • Dashboard   ├────────────────────────────────────────────────────────────────────────┤
│ • Focus Timer │ Priority Focus: [Active Keystone Task]                                 │
│ • Habits      │ [ Deep Flow ]   [ Micro-Start (2m) ]   [ 5m Sprint ]   [ Do Nothing ]  │
│               ├────────────────────────────────────────────────────────────────────────┤
│ SECOND BRAIN  │ [Active Queue: 12]   [Q1 Urgent: 3]   [7D Velocity: +8]   [Pillars]    │
│ • Notes & Wiki├────────────────────────────────────────────────────────────────────────┤
│ • Mind Map    │ [All] [Mind] [Body] [Wealth] [People] [Spirit]      [Directory] [Add Task]│
│ • Organizer   ├───────────────────────────────────┬────────────────────────────────────┤
│               │ QUADRANT 1: DO FIRST (Urgent)     │ QUADRANT 2: DECIDE (Compounding)   │
│ SYSTEM        │ • High-leverage priority tasks    │ • Strategic long-term projects     │
│ • Hub (31)    ├───────────────────────────────────┼────────────────────────────────────┤
│ • Scoreboard  │ QUADRANT 3: DELEGATE (Ops)        │ QUADRANT 4: DELETE (Friction)      │
│ • Architecture│ • Operational hand-offs           │ • Time sinks & noise               │
└───────────────┴───────────────────────────────────┴────────────────────────────────────┘
```

---

## Architecture & Technology Stack

```mermaid
flowchart TD
    UI["Frontend (React 19.2 + Tailwind CSS v4)"]
    Zustand["Global State Store (Zustand 5.0)"]
    Dexie["Local-First IndexedDB (Dexie 4.4)"]
    Outbox["Sync Engine & Outbox Change Queue"]
    Supabase["Optional Cloud Backend (Supabase Postgres)"]
    D3["D3.js Force & Canvas Graph"]
    DndKit["@dnd-kit Drag & Drop Engine"]

    UI --> Zustand
    Zustand --> Dexie
    Dexie --> Outbox
    Outbox -.->|Optimistic Realtime Sync| Supabase
    UI --> D3
    UI --> DndKit
```

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | [React](https://react.dev/) | `19.2` | Modern concurrent components, transition hooks, responsive layouts |
| **Build Tool** | [Vite](https://vitejs.dev/) | `8.3` | Instant HMR and sub-second production bundle compilation |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | `v4.0` | Nature-emerald design tokens (`#2E7D5B` / `#10B981`) & dark slate themes |
| **State Engine** | [Zustand](https://zustand.docs.pmnd.rs/) | `5.0` | Reactive global state with local persistence middleware |
| **Local Database** | [Dexie.js](https://dexie.org/) | `4.4` | IndexedDB client wrapper providing **100% offline-first execution** |
| **Cloud Sync** | [Supabase](https://supabase.com/) | *(Optional)* | PostgreSQL, Realtime WebSocket sync, and Magic Link auth |
| **Visualizations** | [D3.js](https://d3js.org/) | `7.9` | Force-directed knowledge graph and hierarchical tree engine |
| **Drag & Drop** | [@dnd-kit](https://dndkit.com/) | `v6` | Smooth drag and drop across Eisenhower quadrants |
| **Testing** | [Vitest](https://vitest.dev/) | `5.0` | **264 unit & integration tests across 45 test suites** |
| **Linter** | [oxlint](https://oxc.rs/) | `1.8` | Ultra-fast Rust-based static analysis |
| **Icons** | [Lucide React](https://lucide.dev/) | Latest | Minimalist, consistent vector iconography |
| **Hosting** | [Vercel](https://vercel.com/) | Production | Edge deployment with global CDN caching |

---

## Repository Structure

```
Sankalp/
├── public/                 # Static assets, PWA manifest, and vector icons
│   ├── favicon.svg         # Geometric resolve-knot monogram
│   └── manifest.webmanifest# Offline PWA configuration
├── docs/                   # Architectural blueprints & design specifications
│   ├── ARCHITECTURAL_BLUEPRINT.md
│   └── DESIGN_SYSTEM.md
├── scripts/                # CI verification and security audit scripts
│   └── check-safe.cjs      # Secret, PII, and API validation guard
├── src/
│   ├── assets/             # Brand logos and illustration assets
│   ├── components/         # Modular UI workspaces and components
│   │   ├── canvas/         # Mind map, force graph, and systems thinking labs
│   │   ├── common/         # Metric cards, toast system, and error boundaries
│   │   ├── focus/          # Flow cockpit and timer modals
│   │   ├── habits/         # Atomic habit tracker and routines
│   │   ├── notes/          # Second brain wiki and peek popover
│   │   ├── productivity/   # 31 offline decision utilities and calculators
│   │   ├── ui/             # Radix primitives and Tailwind design system
│   │   ├── Dashboard.tsx   # Eisenhower matrix flight deck
│   │   ├── Sidebar.tsx     # 3-tier grouped navigation drawer
│   │   └── TopBar.tsx      # Command bar with search and view switcher
│   ├── db/                 # Dexie.js schema, versioning, and seed datasets
│   ├── store/              # Zustand state store, outbox queue, and actions
│   ├── theme/              # Design tokens and color palettes
│   ├── types/              # Comprehensive TypeScript interfaces
│   ├── utils/              # Calculation engines, export tools, and sync logic
│   ├── App.tsx             # Root workspace layout and keyboard listeners
│   └── main.tsx            # Application entry point
├── package.json            # Scripts, dependencies, and metadata
├── vite.config.ts          # Vite configuration, code splitting, and PWA setup
└── README.md               # Project documentation
```

---

## Keyboard Shortcuts

<details open>
<summary><strong>Universal Navigation & Capture</strong></summary>

| Shortcut | Action | Scope |
| :--- | :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Universal Command Palette & Search | Global |
| `Q` / `C` | Open Quick Capture Modal | Global |
| `Ctrl + Shift + S` | Toggle / Pin Navigation Sidebar | Global |
| `Escape` | Dismiss modal, drawer, or clear selection | Global |
| `1` – `5` | Filter active matrix by Life Pillar | Dashboard |
| `Tab` / `Shift + Tab` | Navigate focus through Eisenhower Matrix tasks | Dashboard |

</details>

<details open>
<summary><strong>Mind Map & Knowledge Navigation</strong></summary>

| Shortcut | Action | Scope |
| :--- | :--- | :--- |
| `Tab` | Add child subtopic | Mind Map Canvas |
| `Enter` | Add sibling topic | Mind Map Canvas |
| `Delete` / `Backspace` | Delete selected node | Mind Map Canvas |
| `Space` | Toggle expand/collapse (or edit leaf node) | Mind Map Canvas |
| `F2` | Rename node text inline | Mind Map Canvas |
| `Arrow Right` | Select first child branch | Mind Map Canvas |
| `Arrow Left` | Return to parent branch | Mind Map Canvas |
| `Arrow Down` / `Arrow Up` | Navigate between sibling branches | Mind Map Canvas |
| `[[` | Autocomplete / link wiki note | Notes Editor |

</details>

---

## Data Sovereignty & Privacy Guard

* **100% Offline Resilience:** Operates completely offline with zero network connectivity. All tasks, wikis, and mental maps reside in local IndexedDB storage.
* **Zero Telemetry Leaks:** No third-party trackers, ad scripts, or behavioral telemetry.
* **Local Privacy Guard:** Built-in regex validation intercepts sensitive credentials, card numbers, and personal IDs before import.
* **Complete Workspace Portability:** Export your entire workspace to a clean JSON backup file at any time from `Settings > Backup & Restore`.

---

## Quick Start

### Prerequisites
* **Node.js**: `v18.0.0` or higher
* **npm**, **pnpm**, or **yarn**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/PrasadSangale18/Sankalp.git
   cd Sankalp
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173). Sankalp operates in full local-first mode with zero external setup required.

4. **Execute automated test suite:**
   ```bash
   npm run test
   ```
   All 191 Vitest unit and integration tests run across 30 test suites in under 3 seconds.

5. **Run static analysis & linting:**
   ```bash
   npm run lint
   ```

6. **Run security & credential check:**
   ```bash
   npm run check:safe
   ```

7. **Compile production build:**
   ```bash
   npm run build
   ```

---

## Attribution & Project Credits

Built with architectural discipline by **Prasad Sangale** • **Sankalp Sovereign Life OS**.
Distributed under the open-source MIT License terms.
