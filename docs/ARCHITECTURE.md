# SANKALP — System Architecture

> Technical architecture of **Sankalp**, reflecting the verified implementation in `src/`, `supabase/`, `vite.config.ts`, and `vercel.json`.

---

## 1. Architectural Tiers

Sankalp is a **single-entry React 19 + TypeScript Vite SPA** built around a **local-first IndexedDB storage engine** with optional **Supabase PostgreSQL** cloud synchronization.

```mermaid
flowchart TD
    UI["Layer 1: React 19 + Tailwind CSS v4 + Radix UI + D3 + dnd-kit + Web Audio"]
    Store["Layer 2: Zustand 5 Store (src/store/index.ts) + Memoized Selectors"]
    Dexie["Layer 3: Dexie 4.4 IndexedDB (LifeOSDatabase - src/db/index.ts)"]
    Outbox["Layer 4: Transactional Outbox Queue & Composite Cursor Sync (src/utils/syncEngine.ts)"]
    Supabase["Layer 5: Optional Supabase PostgreSQL + PKCE Auth + RLS (supabase/)"]

    UI <--> Store
    Store <--> Dexie
    Dexie --> Outbox
    Outbox -.->|"Optional TLS / Composite Cursor"| Supabase
```

---

## 2. Layer-by-Layer Breakdown

### Layer 1: Presentation, Routing & Resilience
- **Routing (`src/utils/navigationState.ts` & `src/App.tsx`):** Single-page History API routing via `PATH_TO_SECTION` and `SECTION_TO_PATH` across `/`, `/dashboard`, `/matrix`, `/list`, `/sheet`, `/focus`, `/calendar`, `/habits`, `/study`, `/fitness`, `/challenges`, `/notes`, `/canvas`, `/journal`, `/projects`, `/connect`, `/fitconnect`, `/import`, `/review`, `/settings`, `/trash`, and `/architecture`.
- **Base-Path Awareness:** `getSectionHref(section)` handles `/` (Vercel) and `/Sankalp/` (GitHub Pages).
- **Safe Lazy Loading (`safeLazy` in `src/App.tsx`):** Secondary views (`NotesView`, `MindMap`, `GrowthHubView`, `DataSheetView`, `SankalpConnectView`, `SettingsView`, modals) are code-split and wrapped in a one-time session reload fallback if deployment chunk hashes change.
- **Web Audio Synth & Focus Context (`FlowCockpitModal`, `FocusTimerContext`):** Client-side `AudioContext` generates 40Hz Gamma binaural beats, rain, and white noise; `FocusTimerContext` persists active countdowns (`sankalp_active_focus_timer_v1`) and session history (`sankalp_focus_sessions_v1`) across refreshes.

### Layer 2: State Management (`src/store/index.ts`)
- **Optimistic CRUD:** `addItem`, `updateItem`, `trashItem`, `restoreItem`, `hardDeleteItem`, `toggleTaskStatus`, `archiveItem`, `commitImport`, `commitSubtasks`, `mergeItems`, and `splitItem` update Zustand in memory and write to Dexie + Outbox.
- **30-Day Soft-Delete Purge:** On `init()`, trashed items older than 30 days are permanently purged locally and queued for remote deletion.
- **Unified Backup & Restore (`exportData` / `importData`):** Exports `db.items`, `db.snapshots`, and `sankalp_*` `localStorage` module state (`collectSankalpLocalStorage` from `src/utils/backup.ts`) into one JSON backup and supports `replace` or `merge` restoration.

### Layer 3: Local Persistence (`src/db/index.ts`)
- **IndexedDB (`LifeOSDatabase`, Schema v5):**
  - `items`: Primary records (`task`, `note`, `idea`, `knowledge`, `journal`, `project`, `goal`, `principle`, `habit`) indexed by `id, type, pillar, quadrant, status, deletedAt, createdAt, updatedAt, importBatchId, *tags`.
  - `store`: Key-value metadata store (`user`, seeding flag).
  - `snapshots`: Pre-restore and bulk-import rollback snapshots.
  - `outbox`: Ordered mutation queue (`++id, action, createdAt`).
  - `syncMeta`: Server-clock sync cursor (`lastSyncTime`, `lastSyncId`).
- **Supplemental `localStorage` Modules:** Theme (`sankalp_theme_mode_v1`), Focus timer/history, Cash-Flow ledger (`sankalp_cashflow_v1`), Skills Practice (`sankalp_skills_practice_v1`), Flashcards (`sankalp_flashcards_v1`), Career (`sankalp_career_*`), Fitness/Workouts, 21-Day Challenges, Canvas/MindMap boards, and Connect profiles.
- **Ephemeral `sessionStorage`:** Optional BYOK AI key (`lifeos_user_ai_key` via `src/utils/aiKeyStorage.ts`), cleared on sign-out.

### Layer 4: Synchronization Engine (`src/utils/syncEngine.ts`)
- **Coalesced Outbox (`coalesceOutbox`):** Deduplicates multiple pending mutations per item ID before batching Supabase upserts/deletes.
- **Composite Cursor Pagination:** Pulls remote pages of 500 items ordered by `(updated_at ASC, id ASC)` using server-generated timestamps (`trigger_set_timestamp`) so client clock skew never drops records or loops on equal timestamps.
- **Conflict & Schema Parity Protection:** Pending outbox items are never overwritten by pulls; first-time sign-in with both local and cloud items triggers explicit conflict resolution (`merge`, `upload`, `use_cloud` with local snapshot safety); `PGRST204` schema mismatches halt cleanly without clearing the outbox.
- **Privacy Boundary:** Respects `syncPrivate` (`lifeos_sync_private`) to keep private items local when disabled.

### Layer 5: Optional Cloud Backend & Deployment
- **Supabase (`supabase/schema.sql`, `supabase/migrations/002_item_parity.sql`):** Optional PKCE auth and PostgreSQL sync with Row-Level Security (`auth.uid() = user_id`) on `items`, `tags`, `links`, and `devices`. Unconfigured deployments run 100% locally with zero network requests.
- **Vercel & PWA (`vercel.json`, `vite.config.ts`):**
  - `vercel.json` sets strict HTTP security headers and 36 explicit SPA rewrites to `/index.html`, letting unknown URLs return real HTTP `404` via `public/404.html`.
  - `vite-plugin-pwa` generates a Workbox service worker (`registerType: 'autoUpdate'`, `skipWaiting: true`, `clientsClaim: true`, `cleanupOutdatedCaches: true`) and manifest.
  - Rollup `manualChunks` splits `vendor-react`, `vendor-d3`, `vendor-dnd`, `vendor-db`, `vendor-motion`, and `vendor-ui`.
  - `sanitizeCssSupportsFallback()` replaces Tailwind v4's `not (margin-trim: inline)` `@supports` syntax with standard CSS Color 5 relative syntax for WebStandards/Safari compatibility.
