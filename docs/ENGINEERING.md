# SANKALP — Engineering & Developer Guide

> Authoritative workflow, codebase map, quality checks, and maintenance rules for contributors.

---

## 1. Technology Stack

| Layer | Technology | Version / Location |
|---|---|---|
| **UI & Language** | React + TypeScript | `react 19.2`, `typescript ~6.0` |
| **Build & PWA** | Vite + `vite-plugin-pwa` | `vite 8.3`, `vite.config.ts` |
| **Styling** | Tailwind CSS v4 + CSS Tokens + Radix UI | `src/index.css`, `src/App.css`, `src/theme/tokens.ts` |
| **State & Local DB** | Zustand + Dexie (IndexedDB) | `src/store/index.ts`, `src/db/index.ts` |
| **Cloud (Optional)** | Supabase JS (PKCE + Postgres RLS) | `src/utils/supabaseClient.ts`, `supabase/` |
| **Visualizations & DnD** | D3.js + `@dnd-kit` + Framer Motion | `src/components/canvas/`, `src/components/MindMap.tsx` |
| **Testing & Lint** | Vitest + Oxlint + `check:safe` | `vitest 5.0`, `oxlint 1.81`, `scripts/check-safe.cjs` |

---

## 2. Repository Map

```text
Sankalp/
├── .github/workflows/       # ci.yml (lint, tests, build) & deploy.yml (GitHub Pages)
├── docs/                    # Authoritative docs: PRODUCT.md, UI_UX.md, ARCHITECTURE.md, ENGINEERING.md
├── public/                  # PWA icons, favicon.svg, og-preview.png, 404.html, robots.txt, sitemap.xml
├── scripts/check-safe.cjs   # Secret, JWT, service-role & hygiene scanner
├── src/
│   ├── components/          # Feature modules (canvas, common, connect, dashboard, focus, growth, habits, mobile, notes, productivity, ui, views)
│   ├── contexts/            # FocusTimerContext (persisted countdown + session history)
│   ├── data/                # Productivity methods, prompts, research articles, stats
│   ├── db/                  # Dexie LifeOSDatabase schema & seed data
│   ├── hooks/               # Custom hooks (e.g., useDocumentMeta)
│   ├── store/               # Zustand store, outbox integration, unified backup/restore
│   ├── theme/               # Canonical 5-pillar tokens & theme persistence
│   ├── types/               # Item, User, AbcdeGrade, ThemeMode types
│   └── utils/               # Sync engine, AI intake, SM-2 study, skills practice, prioritization, export/import, securityAudit
├── supabase/                # schema.sql, migrations/002_item_parity.sql, rls-test.sql, README.md
├── CHANGELOG.md             # Release & engineering changelog
├── SECURITY.md              # Consolidated security architecture, controls, threat model & disclosure
└── vercel.json              # HTTP security headers + explicit SPA rewrites
```

---

## 3. Local Development & Verification Commands

```bash
npm install                  # Install dependencies (Node 18+, CI uses Node 22)
npm run dev                  # Start Vite dev server at http://localhost:5173
npm run check:safe           # Check for leaked JWTs, admin keys, deprecated Supabase APIs, tracked .env/legacy
npm run lint                 # Run Oxlint static checks across src/
npm test                     # Run all 62 Vitest suites (324 tests)
npm run build                # Run strict tsc -b and Vite production bundle + Workbox SW
npm run preview              # Preview production dist/ locally on port 4173
```

---

## 4. Engineering & Quality Standards

1. **Five-Pillar Consistency:** All active UI, AI prompts (`src/utils/aiIntake.ts`), exports (`src/utils/exportPrompt.ts`), and tokens (`src/theme/tokens.ts`) must support all **5 official pillars**: `Body` (`physical`), `Mind` (`mental`), `Social` (`relational`), `Money` (`financial`), and `Spiritual` (`spiritual`). Never force standalone Notes into mandatory pillar assignment.
2. **Offline-First Persistence Rule:** Mutations on core entities must go through `useStore` → Dexie → `pushToOutbox` so IndexedDB and Supabase stay consistent. Never wipe IndexedDB or `localStorage` automatically on boot.
3. **AI & Prompt Safety (`aiIntake.ts`, `PromptWiseModal.tsx`):** BYOK keys remain session-scoped (`sessionStorage`), and bulk/CSV imports must pass through `importLogic.ts` PII safeguards.
4. **No Native Blocking `alert()` Dialogs:** Use `useToast().addToast(...)` or inline accessible validation messages (`aria-describedby`).
5. **Zero Unreferenced Utility Bloat:** All active utilities in `src/components/productivity/utils/` must be registered in `UTILITIES_REGISTRY` (`ProductivityUtilsView.tsx`) and covered by `utilitiesRegistry.test.ts` (19 registered utilities; `TaskEstimatorUtil.tsx` kept internally for `productivity.test.ts`).
6. **Code Hygiene & Safety:** Zero `dangerouslySetInnerHTML`, `.innerHTML`, or `eval()` in `src/`. All commits must pass `npm run check:safe`, `npm run lint` (0 errors), `npm test`, and `npm run build`.
7. **Deployment Architecture Invariant:** Keep the single Vite SPA entry point (`index.html`), explicit `vercel.json` rewrites, `public/404.html`, and PWA `start_url` unless an architectural change is explicitly approved.
