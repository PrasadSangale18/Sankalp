# Final technical direction for Sankalp

1. **Do not implement from the Antigravity reports as written.** Their token direction is good, but counts, stack versions, test results, schema/security facts, and `data-theme` premise require source verification.
2. **Fix the three-theme system first.** Use the deployed root-class contract as the migration base, semantic role tokens, one persisted setting, and browser regression tests. Do not use global overrides that attempt to reinterpret arbitrary Tailwind color utilities.
3. **Treat Full Dark and Full Light as neutral interface modes.** Brand green belongs to Green Dark; functional status and deliberate pillar/data colors remain only where their meaning is clear and independently communicated.
4. **Reduce `/architecture` to verified architecture.** It should explain the real application, not host learning hubs, feature marketing, research archive, and performance/security claims. Move or link those elsewhere.
5. **Remove or qualify security claims now.** “Local-first” means the client can work from local storage; it does not prove encryption, zero trust, zero surveillance, or server-side data isolation. “Private” needs a threat model and tested enforcement boundary.
6. **Create one source-of-truth registry for tools and product counts.** The live app currently exposes both 17 and 18; reports add 20/31. Derive labels from inventory metadata rather than manual text.
7. **Establish evidence before refactoring.** The repository is absent from this workspace, so no legitimate build/test/version/color-file count can yet be reported. Start with Phase 0 of the roadmap, then implement in small reviewable batches.

## Release gates

- The production and local commit agree on theme behavior and published technical facts.
- A fresh browser profile can switch among all modes, reload without reverting or flashing, and preserve the expected choice.
- Browser visual/accessibility tests cover core routes at mobile, tablet, and desktop widths.
- RLS, sync, and private-data assertions are tested end-to-end—not inferred from client code.
- The architecture page contains only reviewed current facts and clearly labels planned work.
