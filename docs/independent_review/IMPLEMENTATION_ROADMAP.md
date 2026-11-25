# Implementation roadmap

This is an implementation proposal only. It preserves routes, user data, offline-first behavior, integrations, and the Green Dark identity. Do not start code changes until the repository and a clean test environment are available.

## Phase 0 — Establish evidence (dependency for every phase)

- Obtain the canonical repository and commit SHA; inspect existing docs and avoid duplicates.
- Record `package.json`, lockfile, database migrations, environment-variable usage, Supabase migrations/RLS, and test configuration.
- Produce color and tool inventories using the method in `WEAKNESSES_AND_SOLUTIONS.md`.
- Run install, type-check/lint, unit/integration tests, production build, and a local browser smoke test; preserve raw outputs.

**Completion:** every claimed version/count/test result has a command, commit SHA, and output.  
**Risk:** none to application behavior; this phase corrects the audit boundary.

## Phase 1 — Theme foundations

- Select one theme selector contract; recommended: root classes already used by production.
- Define role-based CSS variables for surfaces, text, border, actions, nav, inputs, overlays, focus, charts, and status states.
- Add deterministic pre-paint theme bootstrap and one storage key with validation/fallback.
- Migrate shell, sidebar, top bar, buttons, inputs, cards, dialogs, and navigation before feature-specific views.

**Likely files:** root app/theme provider, global CSS, shared UI components, settings/theme selector.  
**Tests:** unit tests for resolver/storage; Playwright switch/reload/no-flash assertions; contrast review.  
**Completion:** Green Dark looks unchanged in its documented roles; neutral modes have no interface-brand leakage.

## Phase 2 — Complete three-mode migration

- Replace feature-level interface colors by semantic classes in priority order from the color census.
- Preserve and document status/pillar/chart colors; add labels/icons/patterns where needed.
- Remove the temporary compatibility shim, if one was needed.
- Update diagrams and SVGs to consume tokens.

**Risk:** low-contrast or semantic-color regressions.  
**Tests:** snapshots at 320/768/1440 for all modes; keyboard focus and component-state tests.  
**Completion:** zero unclassified interface color exceptions; exception registry contains only approved semantic/data colors.

## Phase 3 — Architecture page

- Correct escaping and misleading or unmeasured claims first.
- Separate current architecture from roadmap content; move unrelated learning/tool content to owned routes.
- Decompose only at page-section boundaries; make content data factual and reviewable.
- Lazy-load heavyweight diagrams/optional content after measuring bundle impact.

**Dependencies:** Phase 0 facts and Phase 1 tokens.  
**Tests:** route smoke test, visual snapshots, keyboard/anchor navigation, diagram alternatives.  
**Completion:** page describes verified current behavior and has no duplicate tool inventory.

## Phase 4 — Security and reliability hardening

- Threat-model local data, optional cloud sync, imported data, AI request paths, authentication, and private-item behavior.
- Verify server RLS with integration tests; do not treat client filtering as protection.
- Add outbox retry/idempotency/conflict/offline-to-online tests; define export/import validation and quota behavior.
- Correct public privacy/security language to match implemented guarantees.

**Risk:** sync changes can cause loss/duplication; use fixtures and backups.  
**Completion:** tested invariants, documented recovery behavior, and reviewed security claims.

## Phase 5 — Quality gates

- CI: type-check, lint, unit/integration, production build, Playwright smoke, axe, and visual regression.
- Browser matrix: fresh/returning profile; three themes; 320/768/1440; reduced motion; offline/online transitions.
- Add bundle-budget measurement and route-chunk reporting before optimization.

**Completion:** baseline artifacts are versioned/reviewed, failures block release, and no claim relies solely on mocked unit tests.
