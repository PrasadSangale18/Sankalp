# SANKALP — Page-by-Page Review

Every route verified live on `http://127.0.0.1:5173/Sankalp/` at `1280px`, `768px`, and `390px`:

| Route | Purpose | Quality | Decision | What Changed / Notes |
|---|---|---|---|---|
| `/` (`Dashboard`) | Primary command center (Top 3 MITs, Next Best Action, 4Q Matrix, Distraction Parking) | Good | **Improve** | Widened container (`max-w-[1540px]`), updated to 4-Pillar labels, fixed mobile dock single-line labels. |
| `/home` (`HomeView`) | Quick Capture & Top 3 focus view | Good | **Keep** | Fixed render-time `todayKey` purity warning (`useState`). |
| `/projects` (`ProjectsView`) | Pillars -> Goals -> Projects -> Tasks hierarchy | Good | **Keep** | Clean 4-pillar filter and empty-state CTA. |
| `/focus` (`TodayView` + Flow) | 25m Deep Work Flow Cockpit & Circadian Day Timeline | Good | **Improve** | Updated stale `5 Life Pillars` copy to `4 Life Pillars`. |
| `/habits` (`HabitsView`) | Identity-based daily routines & 60D heatmap | Average -> Good | **Improve** | Remapped deprecated `'spiritual'` starter habit to `'mental'`; updated `5-Pillar` copy to `4-Pillar`. |
| `/calendar` | Schedule & routine time blocking | Good | **Keep** | Verified clean responsive render. |
| `/study`, `/fitness`, `/challenges` | Growth Hub (Flashcards, Study Timer, Fitness & Looksmax, 21-Day Discipline, Career & Money) | Good | **Keep** | Verified `tsc -b` clean after removing invalid `durationMinutes` prop. |
| `/notes` (`NotesWorkspace` / `NotesAppView`) | 3-in-1 Notes (`Keep Board`, `Xiaomi Notes`, `Notion Studio`) + Journal Mode + Calendar | Good | **Improve** | Fixed StrictMode duplicate showcase note seeding (`PINNED (8)` -> `4`) via `sessionStorage` guard. |
| `/journal` (`JournalView`) | Dedicated daily reflection & history | Good | **Keep** | Verified clean render and unit tests. |
| `/mindmap` (`MindMap`) | Visual branching mind map & force graph | Good | **Keep** | Full-bleed canvas verified without overflow. |
| `/organizer` (`SmartOrganizer`) | Bulk Input (CSV/Text + AI Auto-Sort), Duplicates, Cleanup, Split | Good | **Improve** | Added `whiteSpace: "nowrap"` on `CSV Template` and `Parse & Atomize Bulk Input` buttons. |
| `/utils` (`ProductivityUtilsView`) | Time/priority calculators & decision tools | Good | **Keep** | 20/20 registry tests passing. |
| `/analytics` (`ProductivityAnalyticsView`) | Life Scoreboard, XP, velocity, bottlenecks | Good | **Improve** | Updated `5 Life Pillars` copy to `4 Life Pillars`. |
| `/architecture` (`SystemArchitectureView`) | System pipeline, AI model, sovereign rules, research | Average -> Good | **Improve** | Fixed mobile tab wrapping/clipping (`shrink-0 whitespace-nowrap`) and updated `5-Pillar` copy to `4-Pillar`. |
| `/settings` (`SettingsView`) | Profile, toggles, local DB & Supabase sync, backups | Good | **Keep** | Clean progressive disclosure (`Quick Settings` vs `Advanced`). |
| `/review`, `/trash`, `/import`, `/design-system` | Weekly Review, Trash & Archive, CSV Import, Affordance Showcase | Good | **Keep** | Verified clean render across viewports. |
