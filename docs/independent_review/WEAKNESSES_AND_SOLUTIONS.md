# Weaknesses and solutions matrix

**Evidence labels:** **Confirmed-live** = observed in production; **Source-required** = plausible but cannot be confirmed without the repository; **Report-only** = appears only in supplied reports.

| ID | Weakness | Evidence / file | Root cause | Impact | Priority | Recommended solution | Risk |
|---|---|---|---|---|---|---|---|
| W-01 | Full Dark and Full Light are not neutral | **Confirmed-live:** `/architecture`; 81 green-targeted and 10 indigo-targeted class-bearing elements remained in neutral modes | Component styles encode color roles directly; `dark:` models two dark themes as one | Breaks stated theme contract | P1 | Replace interface color utilities with semantic component tokens; retain only documented semantic/pillar colors | Wide visual regression surface |
| W-02 | Competing/incorrectly reported theme contract | **Confirmed-live:** classes, no `data-theme`; **report-only:** `data-theme` approach | Audit did not verify the deployed implementation | A second mechanism would create precedence bugs | P1 | Choose one contract: `.theme-green-dark`, `.theme-full-dark`, `.theme-light` on `<html>` is the lowest-migration path | Requires disciplined component migration |
| W-03 | Theme choice did not persist after reload in audit | **Confirmed-live:** selected Full Light, reload returned Green Dark | Storage hydration, key mismatch, or isolated-session fallback; exact cause source-required | User setting appears unreliable and may flash | P1 | Single storage key, synchronous bootstrap before paint, unit + browser persistence tests | SSR/PWA boot order must be checked |
| W-04 | Active navigation/quick capture use indigo | **Confirmed-live:** `bg-indigo-600` classes in sidebar and bottom capture control | Brand/interface colors were hardcoded | Brand mismatch in Green Dark and leakage in neutral modes | P1 | Map nav selected and primary action to `--nav-selected-*` / `--action-primary-*` | Must preserve focus contrast |
| W-05 | Architecture page conflates documentation and product content | **Confirmed-live:** 11 tabs mix research, tools, manifesto, labs, architecture, telemetry | No information architecture boundary | High cognitive load, large ownership surface | P1 | Keep architecture sections only; link to tools/learning content from their own routes | Content/routing decisions needed |
| W-06 | Public technical/security claims overreach | **Confirmed-live:** `Encrypted Dexie.js`, `100% Private`, `100% OPERATIONAL`, numerical performance/validity claims | Marketing language presented as measured architecture fact | Trust, legal, and security risk | P1 | Use implementation-qualified text; add “current” vs “planned” labels and evidence links | Requires product-owner copy approval |
| W-07 | User-visible malformed escaping | **Confirmed-live:** `doesn\\'t`, `aren\\'t`, `they\\'re` on `/architecture` | Escaped source strings rendered literally | Quality and credibility defect | P2 | Fix source strings; add a rendered-text regression assertion | Low |
| W-08 | Tool counts contradict each other | **Confirmed-live:** 17 vs 18 across `/architecture`, Dashboard shows 18; reports add 20/31 | Multiple catalogs/copy blocks without one source of truth | Misleading product documentation | P2 | Create a typed tool registry and derive labels/counts; audit status per tool | Inventory may reveal abandoned features |
| W-09 | Architecture truth claims cannot be validated | **Source-required:** package, DB, Supabase, sync source absent | Reports conflate supplied narrative with code evidence | Bad decisions based on false certainty | P2 | Maintain an architecture fact sheet generated/reviewed with each release | Documentation upkeep |
| W-10 | Automated browser quality gates absent/unverified | **Source-required**; live app alone cannot demonstrate test coverage | Unit-test claims were treated as UX proof | Regressions in themes, responsive UI, persistence escape | P2 | Add Playwright browser tests, visual snapshots, axe checks at 320/768/1440 | Snapshot maintenance |
| W-11 | Security terms blur local-first, privacy, isolation, and encryption | **Confirmed-live copy**, source-required implementation | Threat model is not explicit | Users may make unsafe assumptions about sensitive data | P1 | Publish a concise threat model; only claim encryption when client-side encryption and key handling are implemented and reviewed | Product messaging change |
| W-12 | Exact color and component counts are non-reproducible | **Report-only:** 325 vs ~930 green counts, 164 emerald classes | Search scope/pattern/deduplication not specified | Audit cannot be repeated or used as completion metric | P2 | Use the methodology below and commit machine-readable results | Counts will change during refactor |

## Required reproducible source census

Run from the repository root after confirming the canonical source directories. This measures raw textual occurrences, not visual instances:

```powershell
$files = rg --files src tests -g '*.{ts,tsx,css}'
$patterns = @{
  greenHex = '#(?:2E7D5B|39845A|72C68B|10B981|059669|4CAF50|00D97E)\\b'
  indigoHex = '#(?:4F46E5|4338CA|6366F1|3730A3|312E81)\\b'
  emeraldUtilities = '(?:bg|text|border|ring|from|to|fill|stroke)-emerald-(?:[1-9]00|50)'
  indigoUtilities = '(?:bg|text|border|ring|from|to|fill|stroke)-indigo-(?:[1-9]00|50)'
}
foreach ($name in $patterns.Keys) {
  rg -n -i --glob '*.{ts,tsx,css}' $patterns[$name] src tests
}
```

Then classify every result as `interface-token-candidate`, `semantic-status`, `pillar/data-viz`, `brand-only`, `test fixture`, or `dead code`. Count unique `file:line:match` records, not search-command totals. Export the classification CSV with commit SHA and exclude `dist`, `node_modules`, coverage, lockfiles, and minified assets.
