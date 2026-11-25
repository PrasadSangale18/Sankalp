# Sankalp independent audit

**Audit date:** 2026-11-24  
**Evidence boundary:** This workspace contains no Sankalp repository, package manifest, tests, lockfile, or prior `docs/` directory. The findings below therefore separate (a) direct inspection of the deployed application at `https://aisankalp.vercel.app/` and `/architecture`, (b) the supplied Antigravity reports, and (c) items that require the actual repository. No application code was changed.

## Executive verdict

Antigravity correctly identified the central design-system problem: color utilities and arbitrary values prevent a neutral full-dark/full-light result. Its report is **not technically reliable as a complete audit**, however. Several supposedly verified facts conflict with the live deployment or were asserted without source evidence. In particular, the live app uses class-based themes (`dark theme-green-dark`, `dark theme-full-dark`, and `light`), not the reported `data-theme` mechanism; it shows **18 tools**, while page copy also says 17; and the claimed theme persistence did not survive a browser reload in this audit.

The architecture page is functional as a product-marketing/educational page but is not an accurate, concise architecture portal. It makes security, performance, AI, and operational claims that cannot be substantiated from the deployed UI and in some cases are materially misleading.

## Directly observed live evidence

| Observation | Evidence | Consequence |
|---|---|---|
| Theme implementation is class-based | `html.className` changed among `dark theme-green-dark`, `dark theme-full-dark`, and `light`; `data-theme` was absent. | The report’s proposed `[data-theme]` override design would introduce a second mechanism unless the existing class strategy is replaced deliberately. |
| Neutral themes leak brand and indigo colors | In full dark and light, the architecture DOM retained 81 green-targeting class-bearing elements and 10 indigo class-bearing elements. Examples include `bg-[#2E7D5B]`, `dark:bg-[#39845A]`, `bg-emerald-*`, `bg-indigo-600`, and `dark:bg-[#111827]`. | This confirms the core theme defect. A global interception layer is not a safe primary fix. |
| Theme cycle works without reload | Green Dark → Full Dark → Full Light was observed. | Mode selection UI exists. |
| Theme did not persist after reload | After switching to Full Light and reloading, the page returned to `dark theme-green-dark`. | The persistence claim is unproven and failed in this browser session. It may be a storage-context issue, but must be regression-tested. |
| Tool counts conflict in the deployed app | Dashboard: `Hub (18 tools)`; architecture: `18 Tools`, `17 Decision models`, `17 integrated offline utilities`. | Product claims and IA are inconsistent. The actual tool inventory needs a source-based census. |
| Architecture page is overloaded | It has 11 visible tab categories and mixes product manifesto, research articles, anti-procrastination content, AI lab, systems-thinking material, tools, stack, data flow, and telemetry. | The page has weak information boundaries and is expensive to maintain. |
| Escaped strings are user-visible | Live text includes `doesn\\'t`, `aren\\'t`, `they\\'re`. | Confirmed content-quality defect. |
| Unsupported security/operations language is published | Live strings include `Encrypted Dexie.js`, `100% Private`, `Zero Surveillance`, `99.8% Valid`, `12,846 Processed`, and `5 STAGES • 100% OPERATIONAL`. | These are security/quality assertions, not merely visual copy; they need implementation evidence or removal/qualification. |
| Basic viewport overflow was not reproduced | At 320, 768, and 1440 CSS pixels, document horizontal overflow was false. | This does not prove usability, but it does not support the reported blanket responsive-breakage claim. |

## Antigravity assessment

| Recommendation/claim | Assessment | Independent finding |
|---|---|---|
| Centralize semantic color tokens | Correct, incomplete | Use one class-based theme contract or intentionally migrate to attributes; do not run both indefinitely. |
| Replace hardcoded color values | Correct | Prioritize interface/interaction colors. Preserve semantic status and pillar colors where their meaning is intentional. |
| Add CSS rules to intercept legacy Tailwind classes globally | Risky | This couples implementation to generated utility class strings, breaks specificity assumptions, and can corrupt semantic colors. Use it only as a short-lived, narrowly scoped compatibility shim. |
| Green Dark / Full Dark must differ | Correct | Confirmed by leakage and shared `dark:` variants. `dark:` alone cannot distinguish the two dark themes. |
| `SystemArchitectureView.tsx` is 3,829 lines | Unverified | No repository was supplied. The live page supports the conclusion that it is conceptually over-scoped, not its exact size. |
| 325/930 hardcoded green colors and 164 emerald classes | Unverified and internally inconsistent | No source corpus was available; raw occurrence counts need an exact, deduplicated search protocol. |
| 192 tests / 30 suites pass | Unverified | Neither the test project nor its output was available. Browser behavior contradicts at least the implied persistence coverage. |
| React/Vite/Tailwind/Dexie/Supabase versions | Unverified | A deployed bundle does not establish package or schema versions. Do not repeat these as verified facts. |
| “Encrypted Dexie”, “zero-trust”, or strict private-sync barrier | Unsupported until source and deployment configuration are inspected | IndexedDB is not encryption-at-rest by default; client filters are not a server authorization boundary. |

## What needs source access before acceptance

1. Run `npm ci`, the exact test command, type-check/lint, and production build in a clean checkout.
2. Inspect `package.json`/lockfile and the Dexie `version(n)` migrations separately; package version is not schema version.
3. Inspect Supabase migrations, RLS policies, auth session handling, and server-side sync endpoint behavior.
4. Make a reproducible color census from tracked source, excluding generated assets, lockfiles, and duplicates.
5. Enumerate utility definitions and routes to classify tools as implemented, partial, UI-only, duplicate, or deprecated.
6. Test fresh profile, reload, offline/online, storage quota, import/export, sync conflicts, and private-item flows.

## Bottom line

Keep the semantic-token direction and a modest architecture-page decomposition. Reject unverified quantitative claims, the global “intercept arbitrary Tailwind utilities” proposal, and any security statement that confuses local-first storage with encryption or access control.
