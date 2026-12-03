# SANKALP — Changelog

## Unreleased (Local Prototype @ `http://localhost:5173/Sankalp/`)
### Added
- **PromptWise `Improve Website` Tab (`src/components/PromptWiseModal.tsx`):** Auto-prepends `[YYYY-MM-DD HH:mm] [Area]` to both a saved improvement note/message and an actionable Q1 task, with a live filterable improvement log.
- **Growth Hub (`src/components/growth/`):** Study & Flashcards, Fitness & Looksmaxxing, 21-Day Discipline Challenges, and Career & Money.
- **3-in-1 Notes & Journal Calendar (`src/components/notes/NotesWorkspace.tsx`, `JournalCalendarModal.tsx`):** Switchable Keep / Xiaomi / Notion note layouts and date-wise Journal Calendar modal.
- **Permanent Product & Engineering Docs (`docs/`):** Added `PRODUCT_VISION.md`, `PRODUCT_AUDIT.md`, `COMPETITOR_ANALYSIS.md`, `BRAND_IDENTITY.md`, `PAGE_BY_PAGE_REVIEW.md`, `TECHNICAL_AUDIT.md`, `IMPLEMENTATION_ROADMAP.md`, and updated `DESIGN_SYSTEM.md`.

### Fixed
- **System Architecture (`src/components/SystemArchitectureView.tsx`, `src/components/architecture/SankalpVisualArchitecture.tsx`):** Added `shrink-0 whitespace-nowrap` to mobile tabs to prevent wrapping/clipping and updated `5-Pillar` copy to `4-Pillar`.
- **Habits (`src/components/habits/HabitsView.tsx`):** Remapped deprecated `'spiritual'` starter habit to `'mental'` and updated `5-Pillar` labels to `4-Pillar`.
- **Notes (`src/components/notes/NotesAppView.tsx`):** Prevented React 19 StrictMode duplicate showcase note seeding.
- **Smart Organizer (`src/components/SmartOrganizer.tsx`):** Prevented button label wrapping on `CSV Template` and `Parse & Atomize Bulk Input`.
- **Analytics, Dashboard, Today (`ProductivityAnalyticsView.tsx`, `Dashboard.tsx`, `TodayView.tsx`):** Updated remaining `5 Life Pillars` labels to `4 Life Pillars`.
