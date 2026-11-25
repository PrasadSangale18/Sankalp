# Architecture page review

## Verdict

The deployed `/architecture` route is visually rich but serves too many jobs: technical documentation, a product manifesto, a research archive, tool promotion, decision-model education, telemetry, and feature launchers. Its information density obscures the actual runtime architecture. The live navigation also publishes mutually inconsistent tool counts and unverified security/performance claims.

## What to retain

- A concise system overview and local-first data-flow diagram.
- Frontend, client state, local persistence, optional cloud sync, and deployment sections—only after their statements are verified in source.
- A short current design-system section that links to the canonical token documentation.
- A clearly marked roadmap/future-state area separate from current behavior.

## What to remove or move

| Live section/content | Recommended destination |
|---|---|
| Anti-Procrastination Lab, AI Reasoning Lab, Systems Thinking Lab | Dedicated product/learning routes |
| A–Z research articles | Research/library route |
| Productivity Hub promotion and its own tab | Productivity Hub route; architecture page may link once |
| Product manifesto, motivational quotations, “razors” | About/landing or documentation introduction |
| “100% operational”, invented-looking processing/validity/latency metrics | Remove unless an observable, sourced telemetry definition exists |

## Recommended structure

1. **System overview** — current, one-screen topology and scope disclaimer.
2. **Client application** — routing, components, state, and key runtime boundaries.
3. **Local persistence** — IndexedDB tables/schema version and migration behavior.
4. **Sync and backend** — optional configuration, auth, outbox, retries, and conflict policy.
5. **Privacy and security** — precise threat model; distinguish local storage, isolation, encryption, and cloud authorization.
6. **AI integrations** — local heuristic versus remote request, credential location, and fallback.
7. **Design system** — three-mode token contract and legacy-migration status.
8. **Deployment and quality** — PWA/deployment facts, tested environments, and links to CI evidence.
9. **Roadmap** — explicitly planned work only.

## Component boundary proposal

```text
src/features/architecture/
  ArchitecturePage.tsx              # route composition only
  data/currentArchitecture.ts       # reviewed factual copy/schema descriptors
  sections/SystemOverview.tsx
  sections/ClientRuntime.tsx
  sections/LocalPersistence.tsx
  sections/CloudSync.tsx
  sections/SecurityPrivacy.tsx
  sections/DesignSystem.tsx
  sections/QualityDeployment.tsx
  sections/Roadmap.tsx
  diagrams/SystemFlowDiagram.tsx
  diagrams/SyncSequenceDiagram.tsx
  components/ArchitectureSection.tsx
```

This is a recommended target, not evidence that the reported `SystemArchitectureView.tsx` currently exists or is 3,829 lines; the repository was not supplied. Split only along independently renderable sections and keep diagrams/data static or lazy-loaded where their weight justifies it.

## UX and accessibility notes

- Responsive horizontal overflow was not reproduced at 320, 768, or 1440 px, but visual usability, tab discoverability, diagram readability, and keyboard behavior still need manual/browser testing.
- The page’s many tabs should be either a short anchored table of contents or section navigation with overflow affordance and visible current section.
- Correct literal escaped apostrophes before any visual polish.
- Give diagrams text alternatives and avoid encoding state solely by color.
