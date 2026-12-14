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


6. **Shadows, Spacing & Iconography**:
   - **Soft Shadows**: Use wide blur (`20px–32px`) with low opacity (`16%–25%` alpha) rather than harsh dark shadows.
   - **8pt Spacing Grid**: Standardize mobile padding (`16px–24px`), card gaps (`12px–16px`), and list rows (`>= 48px` height).
   - **Consistent Icons**: Use uniform-stroke outline icons and crisp micro-loading states.
7. **Forms, Lists & Optical Balance**:
   - **Minimize Typing**: Prefer steppers (`- / +`), quick-select chips/pills, and segmented controls over manual text fields.
   - **Grouped Lists**: Group settings/profile rows into distinct titled cards with leading icons instead of one flat list.
   - **Optical Button Padding**: Slightly reduce right padding on `Label →` buttons so icon-trailing buttons look visually balanced.
   - **AI Quick Chips**: Provide tap-ready pill options in assistant/copilot flows.
8. **Color Balance & Active Tab States**:
   - **60-30-10 Rule**: Keep 60% neutral canvas/surface, 30% secondary elevated surfaces, and 10% accent color.
   - **Modern Iconography**: Use clean modern icons (e.g., sliders for filter, bookmark for save, paper-plane for send).
   - **Tab Opacity Contrast**: Active tab at `100%` opacity with clear pill/background highlight; inactive tabs at `40%–60%` opacity.
9. **Accessibility & WCAG AA Audit Rules (Talos Fixes)**:
   - **Single `<h1>` Rule**: Only the active page header uses `<h1>` (`TopBar` chrome uses `<span>`; embedded `ProductivityAnalyticsView` in `Dashboard` uses `headingLevel="h2"`), followed logically by `<h2>` and `<h3>`.
   - **High-Contrast Focus Rings**: Always use `outline: 2px solid var(--border-focus)` + subtle outer halo on `:focus-visible` across buttons, links, inputs, and interactive cards.
   - **WCAG AA Text Contrast (`>= 4.5:1`)**: Keep `--text-tertiary`, `--text-muted`, and status chip inks bright enough in `Green Dark` (`#AEC0AC` / `#9BAF99` / `#8CE0A4`) and `Full Dark` (`#A6A6A6` / `#989898`).
   - **Clean Button/Link Semantics**: Use native `<button type="button">` for interactive UI actions & clickable metric cards (never redundant `role="button"` on `<button>`), and `<a>` with `href` for external navigation.

10. **Mistakes Audited & Prevented (Dec 14, 2026 Audit Learnings)**:
    - **Focus Ring Visibility Gap**: Setting `--border-focus` to medium green (`#72C68B` / `#4EAA78`) left keyboard focus too faint on dark green/charcoal surfaces and omitted `[role="tab"]`, `[role="switch"]`, `[tabindex]`, and `summary`. **Rule**: Use high-contrast `#86EFAC` in dark modes and `#15803D` in light mode on all interactive selectors.
    - **Low-Contrast Status & Priority Badges**: Small uppercase labels (`Q1 URGENT`, `Urgent Focus`, `High Leverage`, `+X this wk`) used mid-tone colors (`text-red-500`, `text-emerald-500`, `text-blue-500`, `#ef4444`, `#3b82f6`) against dark surfaces, failing 4.5:1 WCAG AA contrast. **Rule**: Always pair translucent status chips with `*-700 dark:*-300` or `--status-*-ink` tokens (`>= 4.5:1`).
    - **Disabled Actions Without Guidance**: Disabling submit buttons (e.g., Distraction Parking `Park`) without inline helper text leaves users guessing why it is inactive. **Rule**: Always pair conditional disabled states with `aria-describedby` helper copy and descriptive `title`.
    - **Overloaded Initial Desktop Viewport**: Expanding charts, Action Scoreboard, and CSV Data Sheet simultaneously creates visual noise. **Rule**: Use collapsible progressive disclosure panels (`aria-expanded`) so core execution command center and 3 KPIs stay immediately scannable.
    - **Header Icon Buttons Relying Only on `title`**: Native browser `title` attributes fail keyboard focus users. **Rule**: Every icon-only header control must expose an accessible `role="tooltip"` revealed on both `hover` and `:focus-visible`.
11. **Semantic Link vs Button & Unified Typography Rules**:
    - **Route Navigation (`<a href>`) vs Actions (`<button type="button">`)**: All route transitions in `Sidebar`, `PrimaryNav`, and `MobileBottomNav` use semantic `<a href={getSectionHref(id)}>` anchors with SPA `preventDefault()` handlers; in-page drawers, modals, and state toggles use `<button type="button">`.
    - **Typography Consistency (`Inter` + `JetBrains Mono`)**: Headings, body copy, and prose status badges use `Inter` (`--font-sans`). Monospace uses `JetBrains Mono` (`--font-mono`, no mixed `IBM Plex Mono`) exclusively for timers, numeric KPIs (`tabular-nums`), and code.
    - **Unclipped Dual Focus Ring**: Interactive controls inside scrollable or rounded containers include both `outline: 2.5px solid var(--border-focus)` and an inset contrast ring (`inset 0 0 0 1.5px var(--border-focus)`) so focus stays clearly visible across all containers.
    - **Mobile 5-Slot Bottom Navigation**: Keep 5 well-spaced slots (`Home`, `Tasks`, centered `48x48px` `+` Quick Capture, `Notes`, `More`) with `>= 48px` hit targets and `--accent-ink` (`>= 7:1` contrast) active states.
