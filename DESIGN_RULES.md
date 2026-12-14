# Sankalp UI & Theme Design Rules

Permanent reference so every change preserves Sankalp's visual identity.

1. **Three Protected Themes**:
   - **Full Dark (`.theme-full-dark`)**: **Google Keep / Notion neutral charcoal** (`#191919` canvas, `#202020` sidebar, `#1E1E1E` recessed well, `#252525` cards, `#2D2D2D` elevated). **Never use blue-slate (`#0D1015`, `#181D26`, indigo) or pure OLED `#000000`**.
   - **Green Dark (`.theme-green-dark`)**: Deep forest slate (`#0D120F` canvas, `#121A14` well, `#18221B` cards) with emerald accents.
   - **Full Light (`.theme-light`)**: Crisp alabaster (`#F6F8FB` canvas, `#EEF2F7` well, `#FFFFFF` cards) with translucent emerald active sidebar pills (`rgba(31, 110, 74, 0.11)`), never a solid black bar.
2. **3D Depth Architecture**:
   - 4-layer luminance separation: Canvas -> Recessed Well (`.ui-well`) -> Floating 3D Card (`--bg-surface` + `inset 0 1px 0 var(--surface-specular)` + directional `--shadow-sm/md`) -> Hover Lift (`-translate-y-0.5`).
   - Masked 28px architectural grid fading smoothly toward page edges (`.prahari-ambient-warmth`).
3. **Layout & Hierarchy**:
   - Centered `max-w-7xl` main workspace, unboxed `PageHeader` titles, clean underline tabs, and no stacked border-on-border clutter.
4. **Logo & Branding**:
   - Never alter logo colors when switching to Light UI.
   - Center the `SANKALP` wordmark in `TopBar` on mobile (`Dashboard`) as well as desktop.
5. **Mobile TopBar & Mobile UX**:
   - Hide the Focus Timer / clock button on mobile (`hidden sm:flex`); keep it desktop-only.
   - Minimum `44x44px` touch targets for mobile buttons/controls.
   - Use `16px` font-size on mobile inputs/selects/textareas (`@media (max-width: 768px)`) to prevent browser auto-zoom.
   - Keep primary actions in thumb reach (bottom sheets & Center FAB bottom navigation).


