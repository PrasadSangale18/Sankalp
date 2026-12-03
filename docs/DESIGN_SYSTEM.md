# SANKALP — Design System

## 1. Semantic Theme Architecture
- Root theme is controlled by a **single class invariant** on `<html>`: `theme-green-dark`, `theme-full-dark`, or `theme-light` (plus `.dark` for Tailwind dark utilities).
- All surfaces, text, and borders read from CSS custom properties (`--bg-app`, `--bg-surface`, `--bg-surface-elevated`, `--text-primary`, `--text-secondary`, `--border-subtle`, `--border-default`, `--accent-primary`).

## 2. Typography & Hierarchy
- **Display / Headings:** Clean sans-serif (`font-bold` / `font-black`) with tight tracking.
- **Telemetry / Timers / Dates:** Monospace (`font-mono tabular-nums`) for alignment stability.
- **Action Labels:** Single-line `whitespace-nowrap` on pills, tabs, and mobile dock buttons to prevent awkward wrapping on `360px` viewports.

## 3. Layout & Responsive Grid
- **Desktop (`>=1024px`):** Collapsible `228px` sidebar + sticky `TopBar` + `max-w-[1540px] mx-auto px-1 sm:px-4 lg:px-6` workspace container.
- **Mobile (`<768px`):** Compact `TopBar` + bottom navigation dock (`Home`, `Tasks`, `+`, `Focus`, `Brain`, `More`) with `env(safe-area-inset-bottom)` padding.
- **Touch Targets:** Minimum `44px` height on primary mobile actions and segmented tabs with `overflow-x-auto no-scrollbar`.
