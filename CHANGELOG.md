# Changelog

All notable engineering, UX, and architectural changes to **Sankalp** are documented in this file.

## [Unreleased]

### Added
- **Accessibility & UX System (`docs/UI_UX.md`, `index.css`, `App.css`):**
  - Enforced WCAG AA (`>= 4.5:1` / `>= 5.5:1` verified) contrast tokens across Light, Green Dark, and Full Dark (Neutral Charcoal) themes.
  - Added unclipped high-contrast dual focus rings (`#86EFAC` dark / `#15803D` light) and accessible hover/keyboard tooltips on TopBar controls.
  - Upgraded route links in `Sidebar`, `PrimaryNav`, and `MobileBottomNav` to semantic `<a href>` navigation links.
  - Streamlined mobile bottom navigation into 5 spacious `>= 48x48px` thumb targets with `env(safe-area-inset-bottom)` padding.
- **Execution Command Center Upgrades:**
  - Added inline 10-second **Undo** confirmation upon task completion (`Dashboard.tsx`).
  - Added progressive disclosure toggles for Visual Analytics / Action Scoreboard and Integrated Data Sheet.
  - Clarified `Distraction Parking` input boundaries and inline helper guidance (`#distraction-parking-help`).
- **Open Graph, Routing & Web Standards:**
  - Added `1200x630` social preview (`public/og-preview.png`) and JSON-LD `SoftwareApplication` metadata in `index.html`.
  - Replaced catch-all Vercel rewrite with explicit SPA route mappings (`vercel.json`) and proper `public/404.html` responses.
  - Added `sanitizeCssSupportsFallback()` in `vite.config.ts` to replace non-standard CSS `margin-trim:inline` feature checks cleanly.
- **Core Product Modules:**
  - Restored full 5-Pillar alignment (**Body, Mind, Social, Money, Spiritual**).
  - Consolidated project documentation into 4 authoritative docs (`docs/PRODUCT.md`, `docs/UI_UX.md`, `docs/ARCHITECTURE.md`, `docs/ENGINEERING.md`) plus root `SECURITY.md`.
  - Added PromptWise `Improve Website` log tab and 3-in-1 Notes + Journal Calendar modal.
  - Decoupled standalone **Notes** (`NotesWorkspace`) from per-note **D3 Mind Maps** (`HyperMindMapView`, `noteMindMapStore`).
  - Added **Personal Cash-Flow Engine**, **Skills Practice Arena**, **SM-2 Spaced Repetition Study**, **Connect**, and **FitConnect** peer output tracking.

### Fixed
- Eliminated duplicate `'Launch Deep Flow'` primary CTA competition between global header and active task card (`Flow Studio` vs `Launch Deep Flow (25m)`).
- Fixed Talos & UXReviewerAI findings across unauthenticated (`LoginScreen`) and authenticated (`Dashboard`, `TopBar`) views.
- Removed deprecated non-standard CSS properties and pre-hydration missing-heading barriers (`WCAG AAA 2.4.10`).
