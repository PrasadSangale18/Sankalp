# SANKALP — Technical Audit

## 1. Security
- `npm run check:safe` passes (0 hardcoded JWTs, 0 privileged admin key leaks, 0 deprecated Supabase auth calls, 0 tracked `.env` / `legacy/` / `import-data/`).
- `npm audit --omit=dev` reported **0 vulnerabilities**.
- Zero occurrences of `dangerouslySetInnerHTML`, `.innerHTML`, or `eval(` in `src/`.
- `vercel.json` enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Strict-Transport-Security`, and `Content-Security-Policy`.

## 2. Build, Typecheck, Lint & Tests
- **TypeScript (`tsc -b`):** 0 errors.
- **Linter (`oxlint`):** 0 errors (`127` non-blocking warnings, mostly `react(only-export-components)` Fast Refresh hints).
- **Test Suite (`vitest`):** 45 test files / 264 tests passing.
- **Production Bundle (`vite build`):** ~0.8–1.5s build with code-split lazy route chunks and `vite-plugin-pwa` precaching (`54` entries).

## 3. Root Causes Fixed
- **StrictMode Double-Seeding (`NotesAppView.tsx`):** Async Dexie `addItem` in `useEffect` raced with React 19 StrictMode double-invocation; fixed with `sessionStorage` idempotency guard.
- **Deprecated Pillar ID (`HabitsView.tsx`):** Starter habit referencing `'spiritual'` rendered an empty badge after `'spiritual'` was removed from `PILLARS`; remapped to `'mental'`.
- **Flex Shrinking on Mobile Tabs (`SystemArchitectureView.tsx`):** Added `shrink-0 whitespace-nowrap` to scrollable tab buttons.
