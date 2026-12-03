# SANKALP — Implementation Roadmap

## P0 — Critical (Completed)
- [x] Eliminate `tsc -b` build errors in `FitnessLooksmaxTab.tsx` and `FlashcardsStudyTab.tsx`.
- [x] Verify `check:safe` security scan and zero-vulnerability production dependencies.

## P1 — High Impact (Completed)
- [x] Fix mobile tab wrapping/clipping in `SystemArchitectureView.tsx` and mobile dock button wrapping in `MobileExecutiveDashboard.tsx`.
- [x] Fix duplicate showcase note seeding in `NotesAppView.tsx`.
- [x] Standardize active UI copy & starter habits to the **4-Pillar** model (**Body, Mind, Social, Money**).
- [x] Add Auto-Dated Website Improvement Prompt tab (`Improve Website`) in `PromptWiseModal.tsx`.

## P2 — Important Improvements (Next)
- [ ] Add live-sync integration tests against a staging Supabase project when credentials are configured.
- [ ] Split remaining `only-export-components` helper constants out of `.tsx` files to reduce `oxlint` warnings from ~127 toward 0.
- [ ] Add Playwright/CDP regression script to CI for automated 3-theme + 21-route screenshot diffing.

## P3 — Optional
- [ ] Keyboard shortcut overlay (`?`) for power users on desktop.
- [ ] Exportable weekly PDF/Markdown Life Scoreboard digest.
