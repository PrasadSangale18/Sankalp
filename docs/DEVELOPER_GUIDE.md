# Sankalp Developer & Architecture Guide

This guide explains how **Sankalp** works internally so contributors can navigate the codebase, verify changes, and ship improvements without breaking local-first reliability.

---

## 1. Architectural Overview

Sankalp follows a **local-first React + IndexedDB architecture** with optional cloud synchronization:

```mermaid
flowchart TD
    UI["React 19 UI (Dashboard, Matrix, Notes, MindMap, Focus, Growth)"]
    Store["Zustand Store (src/store/index.ts)"]
    Dexie["Dexie 4.4 IndexedDB (LifeOSDatabase - src/db/index.ts)"]
    Outbox["Transactional Outbox Queue"]
    Sync["Sync Engine (src/utils/syncEngine.ts)"]
    Supabase["Optional Supabase PostgreSQL + RLS (supabase/schema.sql)"]
    BYOK["Optional Session AI Key (sessionStorage - aiKeyStorage.ts)"]

    UI <--> Store
    Store <--> Dexie
    Dexie --> Outbox
    Outbox --> Sync
    Sync -.->|"Optional PKCE Sync"| Supabase
    UI -.->|"Direct Client Call (If Key Provided)"| BYOK
```

### Runtime Principles
1. **Zero Mandatory Cloud Dependency:** All core workspaces work out of the box with no environment variables or login account.
2. **Code-Splitting & Chunk Resilience:** `src/App.tsx` eagerly loads the shell and primary Dashboard/Matrix path while lazy-loading secondary workspaces (`NotesView`, `MindMap`, `GrowthHubView`, `DataSheetView`, `SettingsView`, `SankalpConnectView`, modals) via `safeLazy()`, which automatically handles stale-hash reloads once per session after deployments.
3. **Protected 3-Theme System:** Themes (`green-dark`, `full-dark`, `light`) are persisted cleanly (`src/theme/themePersistence.ts`) and initialized inline in `index.html` before first paint to prevent theme flash (`FOUC`). Full Dark is locked to neutral charcoal (`#191919`–`#2D2D2D`) per [`DESIGN_RULES.md`](../DESIGN_RULES.md).

---

## 2. Database & Synchronization Model

### Local Storage (`src/db/index.ts`)
IndexedDB database `LifeOSDatabase` (`Dexie`) manages five object stores:
- `items`: Unified records (`task`, `note`, `idea`, `knowledge`, `journal`, `project`, `goal`, `principle`, `habit`) with indexed `id`, `type`, `pillar`, `quadrant`, `status`, `deletedAt`, `createdAt`, `updatedAt`, `importBatchId`, and `*tags`.
- `store`: Key-value metadata store.
- `snapshots`: Workspace backup snapshots.
- `outbox`: Ordered mutation queue (`++id`, `action`, `createdAt`) tracking pending puts/deletes for cloud sync.
- `syncMeta`: Cursor and device synchronization metadata.

Additional browser storage:
- `localStorage`: Non-sensitive UI state (selected theme, sidebar pin state, disclosure panel state, cash-flow transactions ledger, skills drill progress).
- `sessionStorage`: Ephemeral Bring-Your-Own-Key (`lifeos_user_ai_key`) stored strictly for the active tab session (`src/utils/aiKeyStorage.ts`) and cleared on sign-out.

### Optional Cloud Sync (`supabase/`)
When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured in `.env`:
- Authentication uses Supabase **PKCE** flow (`src/utils/supabaseClient.ts`).
- `supabase/schema.sql` enforces PostgreSQL **Row-Level Security (`auth.uid() = user_id`)** across `items`, `tags`, `links`, and `device_sync`, plus a server-clock `updated_at` trigger (`trigger_set_timestamp`) so outbox cursor pagination avoids client clock skew.
- `supabase/migrations/002_item_parity.sql` extends `items` columns for habits, subtasks, mood/energy ratings, and AI review metadata.

---

## 3. Navigation & Routing Architecture

SPA routing definitions live centrally in `src/utils/navigationState.ts`:
- `PATH_TO_SECTION` & `SECTION_TO_PATH` map clean URLs (`/`, `/matrix`, `/list`, `/sheet`, `/notes`, `/canvas`, `/habits`, `/calendar`, `/focus`, `/projects`, `/connect`, `/fitconnect`, `/settings`) cleanly.
- `getSectionHref(section)` generates base-path-aware links (`/` on Vercel, `/Sankalp/` on GitHub Pages) consumed by `Sidebar.tsx`, `PrimaryNav.tsx`, and the mobile bottom navigation bar (`App.tsx`).
- `vercel.json` explicitly rewrites known SPA routes to `/index.html` while allowing unknown routes (e.g., `/non-existent`) to fall through to `public/404.html` with HTTP `404` status (avoiding Soft 404s).

---

## 4. PWA & Build Pipeline

`vite.config.ts` handles:
- Dynamic base path (`/` on Vercel vs `/Sankalp/` on GitHub Pages).
- Rollup manual vendor chunk splitting (`vendor-react`, `vendor-d3`, `vendor-dnd`, `vendor-db`, `vendor-motion`, `vendor-ui`).
- `VitePWA` (`registerType: 'autoUpdate'`, Workbox precaching for offline reliability).
- `sanitizeCssSupportsFallback()` build hook replacing non-standard draft CSS `margin-trim:inline` `@supports` checks emitted by Tailwind v4 with standard CSS Color 5 relative syntax (`color:rgb(from red r g b)`).

---

## 5. Development, Testing & Security Checks

| Command | Tool | What It Validates |
| :--- | :--- | :--- |
| `npm run dev` | Vite (`--host`) | Local dev server (`http://localhost:5173`) |
| `npm run check:safe` | `scripts/check-safe.cjs` | Blocks hardcoded JWTs, sensitive role strings, deprecated Supabase APIs, committed `.env`/`legacy/` |
| `npm run lint` | `oxlint` (Rust) | Fast static lint across `src/` |
| `npm test` | `vitest run` | Unit & integration test suites (`62` files / `324` tests) |
| `npm run build` | `tsc -b && vite build` | Strict TypeScript compilation, CSS sanitization, chunking & PWA SW generation |

### Security Controls
- HTTP security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`) are configured in `vercel.json`.
- See [`SECURITY.md`](../SECURITY.md) for responsible disclosure rules.
