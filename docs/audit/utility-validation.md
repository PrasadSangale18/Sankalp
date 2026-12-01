# Registered Utilities Validation Report

Generated on `2026-12-01` for all **19** utilities in `UTILITIES_REGISTRY`.

- **Automated Unit/SSR Resilience (`src/components/productivity/utilitiesRegistry.test.ts`):** All 19 utilities rendered cleanly (`renderToStaticMarkup`) under both empty `localStorage` and malformed/corrupted JSON values, with interactive controls (`<button>`, `<input>`, `<textarea>`, `<select>`, or `<canvas>`) present.
- **Isolated Browser Mount Verification (`vite preview` + Headless Edge CDP):** All 19 utilities mounted via `?util=<id>#utils` with `0` console errors and `0` uncaught exceptions.
- **Note:** Labels remain `"19 registered interactive utilities"` until full interactive keyboard/save/reload e2e assertions are added per individual utility beyond mount + resilience checks.

| # | Utility ID | Unit/SSR Mount & Corrupt JSON | Live Browser Mount | Interactive Controls | Console Errors | Status |
|---|---|---|---|---|---|---|
| 1 | `todo-list` | Pass | Pass | 41 | 0 | Pass |
| 2 | `impact-effort` | Pass | Pass | 52 | 0 | Pass |
| 3 | `rice-scorer` | Pass | Pass | 46 | 0 | Pass |
| 4 | `daily-planner` | Pass | Pass | 34 | 0 | Pass |
| 5 | `kanban-board` | Pass | Pass | 41 | 0 | Pass |
| 6 | `eisenhower-matrix` | Pass | Pass | 86 | 0 | Pass |
| 7 | `deadline-buffer-planner` | Pass | Pass | 56 | 0 | Pass |
| 8 | `goal-tracker` | Pass (fixed missing `useCallback` import) | Pass | 36 | 0 | Pass |
| 9 | `habit-tracker` | Pass | Pass | 41 | 0 | Pass |
| 10 | `procrastination-breaker` | Pass | Pass | 42 | 0 | Pass |
| 11 | `pomodoro` | Pass | Pass | 44 | 0 | Pass |
| 12 | `focus-timer` | Pass | Pass | 50 | 0 | Pass |
| 13 | `time-tracker` | Pass | Pass | 32 | 0 | Pass |
| 14 | `daily-journal` | Pass | Pass | 34 | 0 | Pass |
| 15 | `sticky-notes` | Pass | Pass | 46 | 0 | Pass |
| 16 | `note-taking-template` | Pass | Pass | 45 | 0 | Pass |
| 17 | `infinite-whiteboard` | Pass | Pass | 56 | 0 | Pass |
| 18 | `signature-pad` | Pass | Pass | 41 | 0 | Pass |
| 19 | `cogniguide-maker` | Pass | Pass | 38 | 0 | Pass |
