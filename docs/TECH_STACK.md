# SANKALP: VERIFIED TECHNOLOGY STACK & TOOLING

---

## 1. Core Framework & Runtime

| Technology | Verified Version | Purpose in Codebase | Key Files |
| :--- | :--- | :--- | :--- |
| **React** | `19.2.8` | Core UI engine, Concurrent Rendering, Transition Hooks, Suspense code-splitting | `src/main.tsx`, `src/App.tsx` |
| **React DOM** | `19.2.8` | Client-side DOM mounting and concurrent portal management | `src/main.tsx` |
| **TypeScript** | `~6.0.2` | Strict static typing, entity model definitions, interface contracts | `tsconfig.json`, `src/types/index.ts` |
| **Vite** | `8.3.0` | Ultra-fast ESM bundler, HMR engine, multi-chunk build optimization | `vite.config.ts` |
| **Node.js** | `>=18.0.0` | Development and CI runtime environment | `package.json` |

---

## 2. Styling, Component Primitives & Animation

| Technology | Verified Version | Purpose in Codebase | Key Files |
| :--- | :--- | :--- | :--- |
| **Tailwind CSS** | `4.3.3` | Utility-first styling engine via new Tailwind v4 `@import "tailwindcss";` | `src/index.css`, `src/App.css` |
| **@tailwindcss/vite**| `4.3.3` | Direct Vite compiler integration replacing PostCSS configuration | `vite.config.ts` |
| **CSS Variables** | Native W3C | Central design token architecture (`--bg-base`, `--accent-primary`, etc.) | `src/index.css`, `src/theme/tokens.ts` |
| **Radix UI** | `^1.2`–`^2.4` | Accessible, unstyled primitives (Dialog, Popover, Dropdown, Tabs, Slider, Tooltip, Accordion) | `src/components/ui/*.tsx` |
| **Framer Motion** | `14.1.0` | Smooth modal enter/exit animations, gesture controls, layout transitions | `src/App.tsx`, `src/components/TopBar.tsx` |
| **Lucide React** | `1.55.0` | Minimalist, consistent SVG vector iconography (tree-shaken) | Entire component library |
| **Class Variance Authority** | `0.7.1` | Component variant logic for design system buttons, badges, and cards | `src/components/ui/button.tsx` |

---

## 3. State Management & Local-First Database

| Technology | Verified Version | Purpose in Codebase | Key Files |
| :--- | :--- | :--- | :--- |
| **Zustand** | `5.0.15` | Minimalist reactive global state store with asynchronous Dexie middleware | `src/store/index.ts` |
| **Dexie.js** | `4.4.6` | High-performance IndexedDB wrapper powering 100% offline-first execution | `src/db/index.ts` |
| **UUID** | `14.0.3` | Cryptographically secure UUIDv4 generation for offline item creation | `src/store/index.ts`, `src/utils/aiIntake.ts` |
| **Fake IndexedDB** | `6.2.5` | In-memory IndexedDB mock for isolated Node.js Vitest unit test suites | `src/db/dexie-upgrade.test.ts` |

### IndexedDB Schema (Dexie 4.4 / LifeOSDatabase v5)
* `items`: `id, type, pillar, quadrant, status, deletedAt, createdAt, updatedAt, importBatchId, *tags`
* `store`: Key-value configuration and profile store (`key`)
* `snapshots`: Pre-sync local state snapshots for safe undo (`id`)
* `outbox`: Transactional change queue for optimistic cloud synchronization (`++id, action, createdAt`)
* `syncMeta`: Sync cursors and device telemetry (`key`)

---

## 4. Optional Cloud Backend & Synchronization

| Technology | Verified Version | Purpose in Codebase | Key Files |
| :--- | :--- | :--- | :--- |
| **@supabase/supabase-js** | `2.117.3` | Client library for optional PostgreSQL cloud sync and Magic Link authentication | `src/utils/supabaseClient.ts`, `src/utils/syncEngine.ts` |
| **PostgreSQL** | Cloud Managed | Remote database with Row Level Security (RLS) mirroring local schema | `supabase/schema.sql` |
| **Transactional Outbox** | Custom Engine | Offline mutations are queued locally; when online, drained with conflict resolution | `src/utils/syncEngine.ts` |

*Note: If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are unset, the app operates autonomously in 100% sovereign local-first mode without network calls.*

---

## 5. Visualizations, Drag & Drop, and Audio Synthesis

| Technology | Verified Version | Purpose in Codebase | Key Files |
| :--- | :--- | :--- | :--- |
| **D3.js** | `7.9.0` | Force-directed knowledge graph simulation (`d3-force`, `d3-zoom`, `d3-drag`, `d3-selection`) | `src/components/canvas/ForceGraphView.tsx` |
| **HTML5 Canvas / SVG** | Native | Organic cubic-bezier tree map with collapsible branches (Xiaomi HyperOS style) | `src/components/canvas/ThoughtFlowMindMap.tsx` |
| **@dnd-kit/core** | `6.3.1` | Touch- and pointer-accessible drag and drop across Eisenhower quadrants | `src/components/views/EisenhowerMatrixView.tsx` |
| **@dnd-kit/sortable**| `10.0.0` | Reordering algorithms within quadrant cards and task lists | `src/components/views/EisenhowerMatrixView.tsx` |
| **Web Audio API** | Native Browser | Pure client-side binaural beat synthesis (40Hz Gamma & 10Hz Alpha frequencies) | `src/components/focus/FlowCockpitModal.tsx` |

---

## 6. AI, Natural Language Processing & Prompt Engineering

| Technology | Implementation | Purpose in Codebase | Key Files |
| :--- | :--- | :--- | :--- |
| **Local Heuristic NLP** | Pure TypeScript / Regex | Automatic extraction of Pillar, Quadrant, Priority, and Deadlines from raw text | `src/utils/aiIntake.ts`, `src/utils/smartOrganizerLogic.ts` |
| **PromptWise AI OS** | Custom React Engine | Interactive 236-prompt library, Variable fill-in playground, and Promptenza 7-factor optimizer | `src/components/PromptWiseModal.tsx`, `src/data/productivityPromptsData.ts` |
| **External AI Prompt Engine**| Markdown Generator | Formats Sankalp tasks into engineered prompts ready for ChatGPT, Claude, and Gemini | `src/utils/exportPrompt.ts` |
| **Optional LLM Fallback**| `gpt-4o-mini` fetch | Direct fetch to OpenAI endpoint if user configures a personal API key in settings | `src/utils/aiIntake.ts` |

---

## 7. Testing, Quality Assurance & Build Tooling

| Technology | Verified Version | Purpose in Codebase | Key Files |
| :--- | :--- | :--- | :--- |
| **Vitest** | `5.0.3` | Blazing-fast unit & integration test runner (192 passing tests across 30 suites) | `vitest.config.ts`, `src/**/*.test.ts*` |
| **Oxlint** | `1.81.0` | High-speed Rust-based linter ensuring clean code syntax and import cleanliness | `package.json` |
| **Vite Plugin PWA** | `2.0.0` | Service Worker generation (`dist/sw.js`) and Workbox asset precaching for offline PWA | `vite.config.ts`, `public/manifest.webmanifest` |
| **Security Pre-commit Guard**| `scripts/check-safe.cjs` | AST & regex scan intercepting accidental check-in of API keys, PII, or internal tokens | `scripts/check-safe.cjs` |
| **Vercel** | Production Edge | Production deployment with global CDN caching and edge asset distribution | `vercel.json` |
