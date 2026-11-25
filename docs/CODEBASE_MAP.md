# SANKALP: COMPLETE CODEBASE MAP & REPOSITORY ARCHITECTURE

---

## 1. Directory Tree & Structural Overview

```
Sankalp/
├── index.html                   # Entry HTML with pre-paint theme script to prevent flash
├── package.json                 # Dependency manifest and npm scripts (test, build, dev, lint)
├── tsconfig.json                # TypeScript compiler configuration (strict mode enabled)
├── tsconfig.app.json            # Client-side TypeScript configuration
├── tsconfig.node.json           # Node/build tool TypeScript configuration
├── vite.config.ts               # Vite bundler, PWA Workbox precache, chunking strategy
├── vercel.json                  # Production SPA routing rewrite rules for Vercel
├── public/                      # Static assets, SVG favicons, PWA web manifest
│   ├── favicon.svg              # Geometric monogram logo
│   └── manifest.webmanifest     # Offline PWA installation manifest
├── scripts/
│   └── check-safe.cjs           # Pre-commit secret and PII interceptor
├── docs/                        # Architectural blueprints, handoffs, and specifications
│   ├── CODEX_HANDOFF.md         # Master document for OpenAI Codex
│   ├── PROJECT_OVERVIEW.md      # Product vision, problem manifesto, life pillars
│   ├── TECH_STACK.md            # Verified libraries, versions, and technology choices
│   ├── CODEBASE_MAP.md          # This file — repository structure and entry points
│   ├── SYSTEM_ARCHITECTURE.md   # Architectural layers, state lifecycle, outbox sync
│   ├── FEATURE_INVENTORY.md     # Feature-by-feature verified status and dependencies
│   ├── DESIGN_SYSTEM.md         # 3-mode theme system, tokens, typography, radii, icons
│   └── AUDIT_REPORT.md          # Technical debt, known issues, and roadmap priorities
├── src/                         # Application source code
│   ├── main.tsx                 # React 19 root bootstrap and StrictMode mount
│   ├── App.tsx                  # Core application shell, routing, state, layout
│   ├── App.css                  # Global utility classes (.btn-primary, .glass-panel, etc.)
│   ├── index.css                # Tailwind v4 import and theme CSS variable definitions
│   ├── assets/                  # Brand SVG graphics, illustrations, and logos
│   ├── components/              # React UI components and workspaces
│   │   ├── canvas/              # Mind map, force graph, and systems thinking labs
│   │   ├── cogniguide/          # Cognitive learning guides and study engines
│   │   ├── common/              # Shared metric cards, error boundaries, toast system
│   │   ├── focus/               # Flow Cockpit, binaural audio, and timer modals
│   │   ├── habits/              # Habits view with elastic tiers and streak grids
│   │   ├── notes/               # Notion Studio, Keep Board, WikiLinks, DrawCanvas
│   │   ├── productivity/        # Productivity Hub & 31 offline decision utilities
│   │   │   └── utils/           # Individual utility components (Pomodoro, RICE, etc.)
│   │   └── ui/                  # Radix UI primitives & design-token components
│   ├── data/                    # Static datasets and prompts
│   │   ├── productivityPromptsData.ts # 236 curated prompts across 16 categories
│   │   └── researchArticlesData.ts    # 29 research papers with extracted frameworks
│   ├── db/                      # Local-first persistence layer
│   │   ├── index.ts             # Dexie.js database instance (LifeOSDatabase v5)
│   │   └── seedData.ts          # Default life dataset auto-seeded on first run
│   ├── lib/                     # Low-level utilities
│   │   └── utils.ts             # cn() classnames helper (clsx + tailwind-merge)
│   ├── store/                   # Reactive state management
│   │   └── index.ts             # Zustand store (useStore) with asynchronous Dexie bridge
│   ├── theme/                   # Theme tokens and pillar definitions
│   │   └── tokens.ts            # Pillar colors, Eisenhower colors, typography scale
│   ├── types/                   # Central TypeScript interface contracts
│   │   ├── index.ts             # Item, User, TaskStatus, QuadrantId, PillarId
│   │   └── theme.ts             # ThemeMode ('green-dark' | 'full-dark' | 'light')
│   └── utils/                   # Pure business logic and algorithms
│       ├── aiIntake.ts          # NLP extraction for pillars, quadrants, and priorities
│       ├── cogniGuideEngine.ts  # Flashcard & concept map generation logic
│       ├── exportPrompt.ts      # Structured prompt generator for ChatGPT/Claude/Gemini
│       ├── filterSort.ts        # Filtering, searching, and sorting algorithms
│       ├── importLogic.ts       # CSV/JSON parser and PII sanitizer
│       ├── mindMapLogic.ts      # Hierarchical tree positioning and node traversal
│       ├── noteUtils.ts         # Note word counts, reading time, and snippet generators
│       ├── productivity.ts      # RICE scoring, 7-day velocity, and XP progression
│       ├── selectors.ts         # Memoized store selectors for quadrants and pillars
│       ├── smartOrganizerLogic.ts # Bulk cognitive dump organizer engine
│       ├── supabaseClient.ts    # Optional Supabase client initialization
│       ├── syncEngine.ts        # Transactional outbox sync engine and conflict resolver
│       └── wikiLinks.ts         # [[WikiLink]] parser and bidirectional link extractor
└── supabase/                    # Remote database schema migrations
    └── schema.sql               # Supabase PostgreSQL table definitions and RLS policies
```

---

## 2. Key Entry Points & Bootstrapping Sequence

### 1. `index.html` (Pre-Paint Theme Guard)
Before React loads, an inline synchronous script reads `sessionStorage.getItem('lifeos_user_theme')` or `localStorage.getItem('lifeos_theme_mode')`. It immediately applies `data-theme` and the corresponding class (`light`, `theme-green-dark`, or `theme-full-dark`) to `document.documentElement`. This completely prevents white/dark screen flashing during hydration.

### 2. `src/main.tsx` (React Bootstrap)
Mounts the root React 19 application inside an `ErrorBoundary` and `ToastProvider`.

### 3. `src/App.tsx` (Application Shell & Router)
* **Lightweight Custom Router:** Uses `window.location.pathname` with `pushState` and `popstate` listeners. No bulky external routing library is needed:
  - `/` or `/dashboard` or `/tasks` $\rightarrow$ `tasks` (Eisenhower Flight Deck)
  - `/focus` $\rightarrow$ `focus` (Keystone MIT & Focus Timer)
  - `/habits` $\rightarrow$ `habits` (Atomic Habits & Routines)
  - `/notes` $\rightarrow$ `notes` (Notion Studio & Second Brain)
  - `/canvas` or `/mindmap` $\rightarrow$ `mindmap` (HyperMindMap & D3 Force Graph)
  - `/organizer` $\rightarrow$ `organizer` (Smart Organizer & Bulk Intake)
  - `/productivity` or `/utils` $\rightarrow$ `utils` (Productivity Hub: 31 Tools)
  - `/architecture` $\rightarrow$ `architecture` (System Architecture Blueprint)
  - `/analytics` $\rightarrow$ `analytics` (Life Scoreboard & Velocity Telemetry)
  - `/settings` $\rightarrow$ `settings` (Data Sovereignty & Theme Selector)
  - `/import` $\rightarrow$ `import` (CSV Bulk Import)
  - `/review` $\rightarrow$ `review` (Weekly Operating Review)
  - `/trash` $\rightarrow$ `trash` (Trash & 30-Day Auto-Purge)
* **Code Splitting via `safeLazy`:** Secondary views (`NotesView`, `MindMap`, `ProductivityUtilsView`, `SystemArchitectureView`, etc.) are lazy-loaded on demand to keep initial bundle size under 276kB.

### 4. `src/store/index.ts` (Zustand Initialization)
* On application mount, `App.tsx` calls `init()`.
* `init()` executes a 30-day purge of soft-deleted items, reads records from `db.items`, loads user profile from `db.store`, and if the database is brand new, auto-seeds default life data from `src/db/seedData.ts`.
* Sets `isLoaded: true`, rendering the application interface.

---

## 3. Data Flow Architecture

```
User Action (Keyboard / Click / Quick Capture)
                  │
                  ▼
          Zustand Store (`useStore`)
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
Optimistic React UI     Dexie.js IndexedDB (`db.items`)
                            │
                            ▼
                    Transactional Outbox (`db.outbox`)
                            │
                   (If Online & Supabase Configured)
                            │
                            ▼
              Supabase PostgreSQL Remote Database
```

1. **Optimistic Updates:** UI responds instantly in 0 milliseconds because Zustand updates state immediately.
2. **Local Persistence:** The change is simultaneously written asynchronously to Dexie.js browser IndexedDB.
3. **Outbox Synchronization:** If cloud sync is active, `pushToOutbox(action, payload)` logs the mutation in IndexedDB and triggers `syncEngine.ts` to push changes to Supabase Postgres.
4. **Offline Resilience:** If the network is absent, mutations remain safely queued in `db.outbox` and drain automatically when connectivity is restored.
