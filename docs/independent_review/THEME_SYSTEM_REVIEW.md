# Three-theme system review

## Verdict

The live app demonstrates three selectable modes but not a reliable three-theme design system. Full Dark and Full Light retain explicitly green and indigo component classes, while Green Dark and Full Dark share Tailwind’s `dark:` condition. The right fix is semantic tokens plus a single selector contract—not a mass CSS override of legacy utilities.

## Ground truth observed in production

| Mode | `<html>` classes | Result |
|---|---|---|
| Green Dark | `dark theme-green-dark` | Selectable |
| Full Dark | `dark theme-full-dark` | Selectable, but still contains green/indigo utility classes |
| Full Light | `light` | Selectable, but still contains green/indigo utility classes |

After selecting Full Light, a reload returned the page to Green Dark in this audit. Treat persistence and no-flash initialization as failed/unverified until reproduced with automated browser tests in a clean profile.

## Recommended token model

```css
/* One selector contract. Keep theme names independent of Tailwind's dark variant. */
:root.theme-green-dark {
  --surface-canvas: #101510;
  --surface-panel: #181f19;
  --text-primary: #f1f5ef;
  --text-secondary: #a5b0a3;
  --border-default: #303b30;
  --action-primary-bg: #2e7d5b;
  --action-primary-fg: #fff;
  --nav-selected-bg: #2e7d5b;
}
:root.theme-full-dark {
  --surface-canvas: #0a0a0a;
  --surface-panel: #171717;
  --text-primary: #fafafa;
  --text-secondary: #a3a3a3;
  --border-default: #404040;
  --action-primary-bg: #f5f5f5;
  --action-primary-fg: #171717;
  --nav-selected-bg: #262626;
}
:root.theme-light {
  --surface-canvas: #fafafa;
  --surface-panel: #fff;
  --text-primary: #171717;
  --text-secondary: #525252;
  --border-default: #e5e5e5;
  --action-primary-bg: #171717;
  --action-primary-fg: #fff;
  --nav-selected-bg: #171717;
}
```

Component code should use role classes such as `ui-button-primary`, `ui-nav-item--selected`, `ui-surface`, `ui-input`, and `ui-focus-ring`, defined once against those tokens. Do not put `bg-[#2E7D5B]`, `text-emerald-*`, or `dark:bg-*` in application components for general interface roles.

## Token boundaries

1. **Brand tokens:** Green Dark-only identity colors; never a generic success color.
2. **Semantic interface tokens:** surfaces, text, border, action, selection, focus, disabled.
3. **Functional tokens:** success, warning, danger, info; permitted in all themes only when the state is meaningful.
4. **Domain/data tokens:** five life pillars and charts; use documented palettes and non-color cues. They are not theme accents.
5. **Interaction tokens:** hover, pressed, focus, selected, drag target, overlay.

## Migration rules

- Replace primary UI colors first: navigation, CTA, header, dialogs, inputs, cards, table/list selection, and architecture diagrams.
- Do not replace red/amber/green status or pillar colors blindly. Verify the role and provide text/icon/shape redundancy.
- Do not rely on Tailwind `dark:` to distinguish the two dark modes. It can express dark versus light only.
- Avoid a global selector that rewrites arbitrary generated utilities. If a temporary shim is unavoidable, scope it to a named legacy container, time-box it, and delete it after migration.
- Apply the saved theme before React hydration/first paint from one versioned local-storage key; make fallback Green Dark explicit.

## Acceptance tests

- Every primary/selected interface control resolves only through semantic tokens.
- Full Dark and Full Light contain no brand-green or indigo **interface** token values.
- Theme survives reload in a clean and returning browser profile, and no first-paint flash occurs.
- Contrast passes WCAG 2.2 AA for normal text, controls, and focus indicators.
- Screenshots at 320, 768, and 1440 px are reviewed for each theme.
