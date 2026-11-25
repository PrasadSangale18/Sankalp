# SANKALP — CODEX MASTER TECHNICAL HANDOFF & REPOSITORY COMPASS

> **DOCUMENT CLASSIFICATION:** MANDATORY SYSTEM SPECIFICATION & ARCHITECTURAL HANDOFF  
> **TARGET AGENT:** OpenAI Codex / LLM Engineering Assistant  
> **APPLICATION:** Sankalp Sovereign Life OS (`aisankalp`)  
> **REPOSITORY ROOT:** `C:\Users\PRASAD\.gemini\antigravity\scratch\Sankalp`  
> **SOURCE BASELINE:** 192 / 192 Passing Vitest Tests (30/30 Suites Green) • Clean Build (809ms)  
> **LIVE PRODUCTION:** [aisankalp.vercel.app](https://aisankalp.vercel.app)  
> **INDEPENDENT AUDIT:** Fully harmonized with [`docs/independent_review/INDEPENDENT_AUDIT.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/independent_review/INDEPENDENT_AUDIT.md)  

---

## 1. Executive Directive: Ground Truth & Non-Negotiable Invariants

Codex, you are taking over development on **Sankalp**, an autonomous, offline-first **Sovereign Life Operating System (Life OS)**.

This handoff unifies internal codebase discovery with the **Independent Production Audit** conducted against the live deployment (`aisankalp.vercel.app`).

### Inviolable Invariants:
1. **DO NOT REWRITE OR REBUILD THE APPLICATION.** Sankalp is a functioning, deployed system with 192 passing tests and mature Dexie v5 IndexedDB schema migrations. Your role is surgical refinement, bug fixing, and structured token/view modularization.
2. **USE THE PRODUCTION ROOT-CLASS THEME CONTRACT.**  
   The application uses root classes on `<html>`:
   - `dark theme-green-dark` (Mode 01: Green Dark)
   - `dark theme-full-dark` (Mode 02: Full Dark)
   - `light` / `theme-light` (Mode 03: Full Light)  
   **DO NOT introduce a competing `data-theme` mechanism.** Define semantic CSS variables scoped directly to these root classes.
3. **TAILWIND `dark:` CANNOT DISTINGUISH GREEN DARK FROM FULL DARK.**  
   Because both Green Dark and Full Dark share the `.dark` class, any component utility using `dark:bg-[#181F19]` or `dark:text-emerald-400` leaks green into Full Dark! **Never use Tailwind's `dark:` variant to apply brand-green styles.** All surfaces, borders, navigation, and text must resolve through semantic role tokens.
4. **DO NOT INTERCEPT ARBITRARY TAILWIND UTILITIES VIA GLOBAL CSS.**  
   Avoid brittle global CSS hacks that attempt to override generated utility strings (e.g., `[data-theme="full-dark"] .bg-[#2E7D5B]`). Migrate shared components directly to semantic tokens.
5. **PRESERVE THE ORIGINAL GREEN BRAND.** In Mode 01 (`theme-green-dark`), the authentic forest green brand identity (`#2E7D5B`, `#39845A`, `#72C68B` over `#101510`) must remain 100% intact.
6. **ENFORCE STRICT MONOCHROMATIC NEUTRALITY.** In Mode 02 (`theme-full-dark`) and Mode 03 (`light`), there must be **ZERO green or indigo interface color leakage**. Full Dark is pure Notion pitch-black (`#000000`/`#0E0E0E` with white buttons); Full Light is pure Notion daylight porcelain (`#F8FAFC`/`#FFFFFF` with obsidian buttons). Functional status colors (red danger, green complete) and life pillar data colors remain only where semantically meaningful.
7. **DO NOT BREAK OFFLINE-FIRST DEXIE GUARANTEES.** All mutations write immediately to local Dexie IndexedDB and enqueue into `db.outbox`. Never make network calls block local UI updates.
8. **REMOVE UNVERIFIED SECURITY & TELEMETRY CLAIMS.** Do not publish claims of "Encrypted Dexie," "Zero Surveillance," or fabricated metrics ("12,846 Processed," "100% Operational"). Be technically accurate: IndexedDB is unencrypted local storage; private-sync is a client-side outbox filter.
9. **VERIFY TESTS AFTER EVERY CHANGE.** Run `npm test` before concluding any turn. All 192 tests must remain green.

---

## 2. Complete Technical Documentation Index

| Document Name | Path | What Codex Learns From It |
| :--- | :--- | :--- |
| **Independent Audit** | [`docs/independent_review/INDEPENDENT_AUDIT.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/independent_review/INDEPENDENT_AUDIT.md) | External production audit of the live deployed app, identifying verified defects and unverified claims. |
| **Weaknesses & Solutions** | [`docs/independent_review/WEAKNESSES_AND_SOLUTIONS.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/independent_review/WEAKNESSES_AND_SOLUTIONS.md) | Detailed weakness matrix (W-01 through W-12) with priority, risk, and reproducible color census. |
| **Theme System Review** | [`docs/independent_review/THEME_SYSTEM_REVIEW.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/independent_review/THEME_SYSTEM_REVIEW.md) | Ground-truth root class token model and component migration rules. |
| **Architecture Page Review**| [`docs/independent_review/ARCHITECTURE_PAGE_REVIEW.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/independent_review/ARCHITECTURE_PAGE_REVIEW.md)| What to keep, what to remove, and the target modular component structure for `/architecture`. |
| **Implementation Roadmap** | [`docs/independent_review/IMPLEMENTATION_ROADMAP.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/independent_review/IMPLEMENTATION_ROADMAP.md) | Phased, low-risk execution plan from Phase 0 (evidence) to Phase 5 (quality gates). |
| **Codex Recommendations** | [`docs/independent_review/CODEX_FINAL_RECOMMENDATIONS.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/independent_review/CODEX_FINAL_RECOMMENDATIONS.md)| Concise release gates and engineering constraints for Codex. |
| **Project Overview** | [`docs/PROJECT_OVERVIEW.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/PROJECT_OVERVIEW.md) | Product mission, 5 Life Pillars, 7 core questions, and the closed-loop execution model. |
| **Tech Stack** | [`docs/TECH_STACK.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/TECH_STACK.md) | Verified library versions (React 19, Tailwind v4, Dexie v5, Supabase, D3, Radix UI), build scripts, and Vite config. |
| **Codebase Map** | [`docs/CODEBASE_MAP.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/CODEBASE_MAP.md) | Directory structure, entry points (`main.tsx`, `App.tsx`), routing, module boundaries, and end-to-end data flow. |
| **System Architecture**| [`docs/SYSTEM_ARCHITECTURE.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/SYSTEM_ARCHITECTURE.md)| In-depth 5-tier architecture, Dexie schema migrations (v2-v5), outbox replication protocol, and `syncPrivate` barrier. |
| **Feature Inventory** | [`docs/FEATURE_INVENTORY.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/FEATURE_INVENTORY.md) | Feature-by-feature verification status across all 20 modules. |
| **Design System** | [`docs/DESIGN_SYSTEM.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/DESIGN_SYSTEM.md) | 3-mode visual system tokens, color palettes, typography scales, spacing, and WCAG AAA contrast tables. |
| **Audit Report** | [`docs/AUDIT_REPORT.md`](file:///C:/Users/PRASAD/.gemini/antigravity/scratch/Sankalp/docs/AUDIT_REPORT.md) | Prioritized defects (P0 to P3), technical debt, hardcoded color instances, and security evaluation. |

---

## 3. Verified Codebase Census (Phase 0 Evidence)

Conducted directly on tracked source files (`src/` excluding tests and minified assets):

| Metric | Source Count | Details |
| :--- | :---: | :--- |
| **Green Hex Occurrences** | **349** | `#(?:2E7D5B\|39845A\|72C68B\|10B981\|059669\|4CAF50\|00D97E)` across `.tsx`, `.ts`, `.css` |
| **Indigo Hex Occurrences** | **28** | `#(?:4F46E5\|4338CA\|6366F1\|3730A3\|312E81)` |
| **Emerald Utility Classes**| **177** | `(?:bg\|text\|border\|ring\|from\|to\|fill\|stroke)-emerald-(?:[1-9]00\|50)` |
| **Indigo Utility Classes** | **32** | `(?:bg\|text\|border\|ring\|from\|to\|fill\|stroke)-indigo-(?:[1-9]00\|50)` |
| **Actual Offline Utilities**| **19** | Exact count in `UTILITIES_REGISTRY` in `src/components/productivity/ProductivityUtilsView.tsx` |
| **Hardcoded Tool Constants**| **18** | `HUB_TOOL_COUNT` in `productivityMethodsData.ts` (conflicts with registry count of 19) |
| **Escaped Apostrophe Defects**| **3** | `doesn\'t` (line 1017), `aren\'t`/`they\'re` (line 1285), `isn\'t`/`â‰ ` (line 1310) in `SystemArchitectureView.tsx` |
| **Fake Encryption Strings**| **4** | `TopBar.tsx:389`, `SystemArchitectureView.tsx:494, 660, 670` ("Encrypted Dexie") |
| **Vitest Passing Baseline** | **192 / 192** | 30 test files green in 2.63s |
| **Production Build Time** | **809ms** | Vite 8.3.4 + TypeScript 6.0.2 clean build into `/dist` |

---

## 4. The Phased Implementation Roadmap

Codex must follow this exact execution sequence:

```
  [Phase 1: Theme Foundations & Single Storage Contract]
  1. Fix index.html pre-paint script and remove inline background-color: #101510 from <body>.
  2. Unify theme storage into single key `sankalp_theme` (with fallback to legacy keys).
  3. Ensure toggleTheme in App.tsx writes to localStorage AND sessionStorage synchronously.
  4. Scope semantic CSS variables to root classes:
     - :root.theme-green-dark
     - :root.theme-full-dark
     - :root.light, :root.theme-light
            │
            ▼
  [Phase 2: Component Migration to Semantic Tokens]
  1. Sidebar.tsx: Replace `bg-indigo-600` on line 208 with `var(--nav-selected-bg)`.
  2. TopBar.tsx: Remove hardcoded emerald pulse dot in Full Dark; use semantic `--status-indicator`.
  3. TopBar.tsx: Replace "Encrypted Dexie DB" with "Local IndexedDB v5".
  4. Dashboard.tsx: Replace `bg-[#2E7D5B]` on "+ Quick Add Task" with `var(--btn-primary-bg)`.
  5. QuadrantCard.tsx: Replace static green top borders with theme-aware classes.
            │
            ▼
  [Phase 3: Architecture Page Modularization & Copy Truth]
  1. Fix escaped apostrophes (`doesn\'t`, `aren\'t`, `isn\'t`, `â‰ `) in SystemArchitectureView.tsx.
  2. Remove duplicated tool modals (ProcrastinationLab, ReasoningLab, SystemsThinking, ProductivityHub)
     and 29 research articles.
  3. Remove unmeasured metrics ("12,846 Processed", "5 STAGES • 100% OPERATIONAL", "100% Private").
  4. Convert inline SVG diagram colors to semantic CSS variables.
            │
            ▼
  [Phase 4: Tool Registry Single Source of Truth]
  1. Export `HUB_TOOL_COUNT = UTILITIES_REGISTRY.length;` in ProductivityUtilsView.tsx.
  2. Replace hardcoded "17" and "18" across Dashboard, Architecture, and Utilities with dynamic constant.
            │
            ▼
  [Phase 5: Verification & Quality Gates]
  1. Run `npm test` (verify 192/192 pass).
  2. Run `npm run build` (verify clean build).
  3. Automated browser check: Verify theme selection persists on reload with zero pre-paint flash.
```

---

## 5. Quick Repository Compass for Codex

```
Where do I find...
├── Application Routing & Global Modals?   ➔ src/App.tsx
├── Pre-Paint Theme Script & Root HTML?    ➔ index.html (lines 29-47, 64)
├── Global Styling & Theme Root Classes?   ➔ src/index.css
├── Design Tokens & Color Constants?       ➔ src/theme/tokens.ts
├── Theme Mode Types & Metadata?           ➔ src/types/theme.ts
├── Zustand Store & Global State Actions?  ➔ src/store/index.ts
├── Dexie IndexedDB Schema & Migrations?   ➔ src/db/index.ts
├── Background Sync & Outbox Queue?        ➔ src/utils/syncEngine.ts
├── Supabase Client Configuration?         ➔ src/utils/supabaseClient.ts
├── Local Heuristic & AI Intake Logic?     ➔ src/utils/aiIntake.ts
├── 236 Productivity Prompts Data?         ➔ src/data/productivityPromptsData.ts
├── Main Eisenhower Matrix Dashboard?      ➔ src/components/Dashboard.tsx
├── Second Brain Notes & Markdown Studio?  ➔ src/components/NotesView.tsx
├── HyperOS Mind Map & D3 Force Graph?     ➔ src/components/MindMap.tsx
├── Deep Work Flow Cockpit & Audio?        ➔ src/components/focus/FlowCockpitModal.tsx
├── 19 Standalone Productivity Utilities?  ➔ src/components/productivity/ProductivityUtilsView.tsx
├── System Architecture Specification View?➔ src/components/SystemArchitectureView.tsx
└── Settings, Sync & Theme Picker?         ➔ src/components/SettingsView.tsx
```

---

## 6. How to Run, Test, and Verify

```bash
# 1. Install dependencies
npm install

# 2. Launch Vite development server
npm run dev

# 3. Run all 192 automated unit/integration tests
npm test

# 4. Execute high-speed linter
npm run lint

# 5. Build for production (TypeScript check + Vite bundle)
npm run build

# 6. Preview production build locally
npm run preview
```
