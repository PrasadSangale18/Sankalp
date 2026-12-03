# SANKALP — Local Product Audit

Audited live on `http://127.0.0.1:5173/Sankalp/` across all **21 routes** at `1280px` (desktop), `768px` (tablet), and `390px` (mobile), plus all **3 themes** (`theme-green-dark`, `theme-full-dark`, `theme-light`).

## 1. Architecture & Stack Verified
- **Frontend:** React 19, TypeScript, Vite 8 (`vite-plugin-pwa`), Tailwind CSS v4, Framer Motion, Lucide Icons, D3.js (force graph & mind map).
- **Persistence:** Dexie v4 (`IndexedDB`) + Zustand store + transactional outbox queue (`syncEngine.ts`), with optional Supabase cloud sync.
- **AI Layer:** Optional user-supplied OpenAI/Gemini API key (`src/utils/aiIntake.ts`) with deterministic local fallback (`parseImport`, `generateLocalTaskBreakdown`).

## 2. What Works Well
- Zero horizontal overflow (`desktopOverflow: false`, `tabletOverflow: false`, `mobileOverflow: false`) across all 21 routes.
- Sub-millisecond local Dexie reads/writes and instant 3-theme switching (`green-dark`, `full-dark`, `light`).
- Complete Growth Hub (`Study & Flashcards`, `Fitness & Looksmax`, `21-Day Discipline`, `Career & Money`), 3-in-1 Notes (`Keep Board`, `Xiaomi Notes`, `Notion Studio`), Journal Calendar modal, and PromptWise Auto-Dated Website Improvement log.

## 3. Issues Found & Resolved During Audit
- **Habits Starter Stack (`HabitsView.tsx`):** Starter habit #3 used deprecated `'spiritual'` pillar ID (rendering an empty badge) and copy still referenced `5-Pillar`. Remapped to `'mental'` and updated to **4-Pillar**.
- **Duplicate Seeded Notes (`NotesAppView.tsx`):** React 19 StrictMode double-mount triggered duplicate showcase note seeding (`PINNED (8)` instead of `4`). Guarded with `sessionStorage` flag.
- **System Architecture (`SystemArchitectureView.tsx`):** Mobile tab bar lacked `shrink-0 whitespace-nowrap`, causing 2-line wrapping and clipping at `390px`. Fixed with horizontal scroll + `shrink-0 whitespace-nowrap`, and updated stale `5-Pillar` copy to `4-Pillar`.
- **Smart Organizer (`SmartOrganizer.tsx`):** `CSV Template` and `Parse & Atomize Bulk Input` buttons wrapped onto 2 lines on medium widths; fixed with `whiteSpace: "nowrap"`.
- **Analytics / Dashboard / Today (`ProductivityAnalyticsView.tsx`, `Dashboard.tsx`, `TodayView.tsx`):** Updated remaining `5 Life Pillars` labels to `4 Life Pillars`.
