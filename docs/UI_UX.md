# SANKALP — UI/UX & Design System Specification

> Authoritative design contract for **Sankalp** across desktop (`1280px+`), tablet (`768px–1023px`), and mobile (`360px–430px`) viewports.

---

## 1. Brand Identity & Core Visual Philosophy

- **Personality:** Clarity, discipline, calm intelligence, precision, and execution.
- **Color Direction:** Cohesive **Green / Black / White** executive system following the **60-30-10 rule** (60% neutral canvas/surface, 30% elevated secondary surfaces, 10% purposeful emerald accent).
- **Zero Aesthetic Bloat:** No loud SaaS gradients, no decorative badges, no emoji-as-icon clutter (use uniform-stroke `lucide-react` icons exclusively).

---

## 2. Three Protected Themes

Root themes are controlled by a single class invariant on `<html>`: `.theme-green-dark`, `.theme-full-dark`, or `.theme-light` (plus `.dark` for Tailwind dark utilities) and persisted via `src/theme/themePersistence.ts` + inline pre-paint script in `index.html` to eliminate FOUC.

| Theme | Class | Canvas & Surfaces | Rules & Constraints |
|---|---|---|---|
| **Green Dark (Default)** | `.theme-green-dark` | Canvas `#0D120F` / `#101510` · Well `#121A14` · Cards `#18221B` / `#171E18` | Original Sankalp identity with forest emerald accents (`#2E7D5B`, `#39845A`, `#72C68B`). |
| **Full Dark (Charcoal)** | `.theme-full-dark` | Canvas `#191919` · Sidebar `#202020` · Well `#1E1E1E` · Cards `#252525` · Elevated `#2D2D2D` | Google Keep / Notion matte charcoal. **Never use blue-slate (`#0D1015`, `#181D26`, indigo) or harsh `#000000` OLED black.** |
| **Full Light** | `.theme-light` | Canvas `#F6F8FB` / `#F8FAFC` · Well `#EEF2F7` · Cards `#FFFFFF` | High-contrast daylight slate with translucent emerald active sidebar pills (`rgba(31, 110, 74, 0.11)`), never a solid black bar. |

### Logo Invariant
- Never alter `LifeOSLogo` colors when switching to Light UI.
- Center the `SANKALP` wordmark in `TopBar` on mobile as well as desktop.

---

## 3. 3D Depth, Spacing & Typography

### 4-Layer Luminance Depth Architecture
1. **Canvas** (`--bg-app`) with masked 28px architectural grid fading smoothly toward edges (`.prahari-ambient-warmth`).
2. **Recessed Well** (`.ui-well`) for grouped secondary panels.
3. **Floating 3D Card** (`--bg-surface` + top bevel `inset 0 1px 0 var(--surface-specular)` + soft directional shadow `--shadow-sm` / `--shadow-md` at `20px–32px` blur and `16%–25%` alpha).
4. **Interactive Hover Lift** (`-translate-y-0.5`).

### Typography (`Inter` + `JetBrains Mono`)
- **UI & Headings:** `Inter` (`--font-sans`), left-aligned scannable hierarchy (`28px` page title → `21px` section → `16px` card → `15px` body → `13.5px` secondary).
- **Telemetry, Timers & Metrics:** `JetBrains Mono` (`--font-mono`, `font-variant-numeric: tabular-nums`) exclusively for numeric KPIs, timers, and code.

### 8pt Spacing & Optical Balance
- Standardize gaps (`12px–16px`), mobile padding (`16px–24px`), and list row heights (`>= 48px`).
- Slightly reduce trailing padding on icon-trailing buttons (`Label →`) for optical centering.
- Active tabs stay at `100%` opacity with clear highlight; inactive tabs stay at `40%–60%` opacity with single-line `whitespace-nowrap`.

---

## 4. 5 Life Pillars & Semantic Tokens

Pillar data colors (`src/theme/tokens.ts`) are reserved for semantic classification only:
- **Body (`physical`):** `#00D97E`
- **Mind (`mental`):** `#4D9EFF`
- **Social (`relational`):** `#FF4D7E`
- **Money (`financial`):** `#06B6D4`
- **Spiritual (`spiritual`):** `#B57BFF`

Eisenhower Quadrants: **DO** (`#39845A`), **DECIDE** (`#2E7D5B`), **DELEGATE** (`#6B9080`), **DELETE** (`#E07A5F`).

---

## 5. Accessibility (WCAG AA) & Layout Standards

1. **Single `<h1>` Rule:** Only the active page header uses `<h1>` (`TopBar` brand uses `<span>`; embedded analytics sections inside `Dashboard` use `headingLevel="h2"`).
2. **High-Contrast Unclipped Dual Focus Rings:** Interactive controls (`button`, `a`, `input`, `[role="tab"]`, `[role="switch"]`, `[tabindex]`, `summary`) expose `:focus-visible` outlines (`#86EFAC` in dark modes, `#15803D` in light mode) with an inset contrast ring so focus is never clipped by overflow containers.
3. **WCAG AA Text & Chip Contrast (`>= 4.5:1`):** Small status labels (`Q1 URGENT`, priority chips, muted metadata) always pair translucent backgrounds with high-contrast inks (`>= 4.5:1`), e.g., `#AEC0AC` / `#8CE0A4` in Green Dark and `#A6A6A6` in Full Dark.
4. **Semantic HTML Roles:** Route navigation in `Sidebar`, `PrimaryNav`, and `MobileBottomNav` uses `<a href={getSectionHref(id)}>` with SPA `preventDefault()`. In-page actions, modals, and clickable metric cards use `<button type="button">`.
5. **Accessible Tooltips & Disabled Guidance:** Icon-only `TopBar` controls expose `role="tooltip"` on both hover and `:focus-visible`. Disabled buttons (such as empty-input `Park`) include inline `aria-describedby` helper text explaining how to enable them.
6. **Progressive Disclosure on Desktop:** Charts, Action Scoreboard, and CSV Data Sheet collapse behind `aria-expanded` toggles inside `max-w-7xl` so the Execution Command Center remains scannable.

---

## 6. Mobile & Interaction Standards

- **5-Slot Bottom Navigation:** `Home`, `Tasks`, centered `48x48px` `+` Quick Capture, `Notes`, and `More` with `>= 48px` touch targets and `env(safe-area-inset-bottom)` safe-area padding.
- **Mobile TopBar:** Keep the Focus Timer / clock button desktop-only (`hidden sm:flex`); keep mobile header minimal with centered logo.
- **No Auto-Zoom on Mobile:** Form controls (`input`, `select`, `textarea`) enforce `16px` font size under `@media (max-width: 768px)`.
- **Minimal Typing:** Prefer quick-select chips (`Today`, `Tomorrow`, `+7d`, `2min/20min/2hr/2day`, `A`–`E`) and segmented controls over free-text entry.
- **Non-Blocking Feedback:** Use toast notifications (`useToast`) and inline confirmation instead of native `alert()` dialogs or noisy auto-triggered popups.

---

## 7. Key Design Decisions & Evolution Log

- **Notes vs Mind Maps Separation:** Standalone notes (`StandaloneNoteModal`, `NotesView`) never force Body/Mind/Social/Money/Spiritual classification. Per-note Mind Maps (`noteMindMapStore`) link by `noteId` without overwriting note bodies.
- **Hierarchy in Both Mind Map & Task Matrix:** Mind maps use depth-styled nodes and tapered Bezier connectors; `QuadrantCard` renders expandable parent → child task trees and subtasks.
- **LeetCode-Inspired Skills Arena:** `SkillsPracticeArena` uses difficulty tiers (`Easy/Medium/Hard`), track filters, status cycling, and XP logging.
- **Rejected Anti-Patterns:** Rejected dense 6×6 spreadsheet grids on the default dashboard, global Tailwind utility CSS interception hacks, and redundant duplicate `Launch Deep Flow` primary CTAs in the header.
