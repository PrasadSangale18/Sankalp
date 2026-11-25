# SANKALP DESIGN SYSTEM SPECIFICATION (v3.0 — Three-Mode Sovereign Architecture)

---

## 1. Design Philosophy & Visual Principles

**Product:** SANKALP (Autonomous AI Life OS, Productivity Matrix & Second Brain)  
**Essence:** Turning intention (*सङ्कल्प*) into disciplined, frictionless execution.  
**Inspirations:**
* **Apple:** Restrained typography, squircle radii, subtle borders, high visual clarity.
* **Linear:** Precision command bar, instant keyboard shortcuts, compact high-density data tables.
* **Notion:** Structured multi-document tabs, toggle lists, clean neutral monochrome dark/light surfaces.
* **Stripe:** Semantic token architecture, accessible contrast ratios, seamless interactive states.

---

## 2. The Three-Mode Visual System

Sankalp provides three distinct, professionally engineered visual modes. Full Dark and Full Light are **not** tinted variations of Green Dark—they are independent, genuinely neutral monochromatic design systems.

```
┌─────────────────────────┬─────────────────────────┬─────────────────────────┐
│   MODE 1: GREEN DARK    │    MODE 2: FULL DARK    │   MODE 3: FULL LIGHT    │
│   (Sankalp Original)    │  (Notion Monochrome)    │   (White with Black)    │
│                         │                         │                         │
│  Canvas:   #101510      │  Canvas:   #191919      │  Canvas:   #FFFFFF      │
│  Sidebar:  #0C100C      │  Sidebar:  #202020      │  Sidebar:  #FBFBFA      │
│  Surface:  #181F19      │  Surface:  #222222      │  Surface:  #FFFFFF      │
│  Elevated: #202A21      │  Elevated: #2A2A2A      │  Elevated: #F4F4F5      │
│  Accent:   #2E7D5B      │  Accent:   #FFFFFF      │  Accent:   #09090B      │
│  Text 1:   #F1F5EF      │  Text 1:   #FFFFFF      │  Text 1:   #09090B      │
│  Text 2:   #A5B0A3      │  Text 2:   #9B9B9B      │  Text 2:   #52525B      │
│  Border:   #303B30      │  Border:   rgba(255,    │  Border:   #E4E4E7      │
│                         │            255,255,0.08)│                         │
│  Identity: Forest Green │  Identity: Pure Neutral │  Identity: Pure Neutral │
│  Buttons:  Green #2E7D5B│  Buttons:  White #FFF   │  Buttons:  Black #09090B│
└─────────────────────────┴─────────────────────────┴─────────────────────────┘
```

### Complete Semantic Tokens Mapping

| Token Name | Mode 1: Green Dark | Mode 2: Full Dark | Mode 3: Full Light | Component Role |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-base` | `#101510` | `#191919` | `#FFFFFF` | Viewport canvas background |
| `--bg-sidebar` | `#0C100C` | `#202020` | `#FBFBFA` | Navigation sidebar background |
| `--bg-surface` | `#181F19` | `#222222` | `#FFFFFF` | Primary cards, panels, and tables |
| `--bg-surface-elevated` | `#202A21` | `#2A2A2A` | `#F4F4F5` | Modals, popovers, and elevated controls |
| `--bg-surface-hover` | `#243528` | `#303030` | `#ECECEE` | Interactive hover background |
| `--text-primary` | `#F1F5EF` | `#FFFFFF` | `#09090B` | High-contrast body & header typography |
| `--text-secondary` | `#A5B0A3` | `#9B9B9B` | `#52525B` | Metadata, helper text, and timestamps |
| `--text-muted` | `#667166` | `#666666` | `#71717A` | Placeholder text, disabled labels |
| `--border-default` | `#303B30` | `rgba(255, 255, 255, 0.08)` | `#E4E4E7` | Card borders, table dividers |
| `--border-strong` | `#425242` | `rgba(255, 255, 255, 0.16)` | `#D4D4D8` | Active borders and inputs |
| `--accent-primary` | `#2E7D5B` | `#FFFFFF` | `#09090B` | Primary call to action, active tabs |
| `--accent-hover` | `#205C43` | `#E4E4E7` | `#27272A` | Primary CTA hover state |
| `--accent-fg` | `#FFFFFF` | `#191919` | `#FFFFFF` | Text color on primary buttons |
| `--accent-subtle` | `rgba(46, 125, 91, 0.12)` | `rgba(255, 255, 255, 0.06)` | `rgba(9, 9, 11, 0.05)` | Active background highlight |
| `--focus-ring` | `#2E7D5B` | `rgba(255, 255, 255, 0.3)` | `rgba(9, 9, 11, 0.3)` | Accessible focus indicator |
| `.btn-primary` Style | `#2E7D5B` (Green) | `#FFFFFF` (White) | `#09090B` (Deep Black) | Primary action button |
| Active Tab Pill | `#2E7D5B` / `#FFF` | `#FFFFFF` / `#191919` | `#09090B` / `#FFFFFF` | Selected navigation pill |
| Brand Color Tinting | Original Sankalp Green | **Strictly ZERO Green** | **Strictly ZERO Green** | Neutral purity guard |

---

## 3. The 5 Sovereign Life Pillars Color Anchor

Pillar colors remain consistent across all 3 themes to preserve immediate spatial recognition:

* **Physical (`#00D97E`):** Biological stamina, sleep architecture, workouts, nutrition.
* **Mental (`#38BDF8`):** Cognitive capital, intellect, second brain, reading, coursework.
* **Relational (`#F472B6`):** Family, partnerships, high-trust network, social accountability.
* **Spiritual (`#C084FC`):** Mindfulness, Stoic journaling, purpose axioms, clarity.
* **Financial (`#FBBF24`):** Cashflow systems, investment allocation, wealth velocity.

---

## 4. Typography Scale & Font Hierarchy

* **Primary Interface Sans:** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
* **Editorial & Reflective Serif:** `'DM Serif Display', Georgia, serif` (used for Morning Briefings and Evening Chronicle)
* **Code & Numeric Monospace:** `'JetBrains Mono', 'IBM Plex Mono', 'Geist Mono', ui-monospace, monospace` (used for timers, `⌘K`, metrics, and formulas)

### Type Scale
* **Display 1 (Hero Title):** `28px - 32px` (`text-3xl`), font-bold, tracking `-0.025em`.
* **Section Title:** `20px` (`text-xl`), font-semibold, tracking `-0.02em`.
* **Card Title:** `15px` (`text-base`), font-semibold, tracking `-0.01em`.
* **Body Regular:** `13.5px - 14px` (`text-sm`), font-medium, leading `1.5`.
* **Secondary / Helper:** `12px - 13px` (`text-xs`), font-normal.
* **Micro / Badge:** `10px - 11px`, font-mono, font-bold, uppercase, tracking `0.04em`.

---

## 5. Spacing, Radii & Surface Depth

* **Micro-Padding:** `6px - 8px` (tags, small buttons, status indicators).
* **Control Padding:** `10px - 12px` (input fields, list item rows).
* **Card Padding:** `16px - 24px` (dashboard cards, matrix quadrants, modals).
* **Border Radii:**
  - Small: `6px` (badges, micro tags).
  - Medium: `8px - 10px` (inputs, buttons, select menus).
  - Large: `14px - 16px` (cards, dialogs, floating panels).
  - Full: `9999px` (pills, circular floating action buttons).
* **Elevation & Shadows:**
  - Mode 1: Soft forest matte depth (`0 4px 20px rgba(0, 0, 0, 0.45)`).
  - Mode 2: Specular OLED border contrast (`1px solid rgba(255, 255, 255, 0.08)`).
  - Mode 3: Subtle slate elevation (`0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03)`).

---

## 6. Shared Component Standards

* **`.btn-primary`:** Direct call to action. High contrast against active canvas.
* **`.btn-secondary`:** Elevated background with default border.
* **`.btn-ghost`:** Transparent background with subtle hover background fill.
* **`.glass-panel`:** Background `var(--bg-surface)` with `1px solid var(--border-default)`.
* **`.ui-input`:** Background `var(--bg-surface-elevated)` with focus ring `var(--focus-ring)`.
* **`.ui-pill`:** Small rounded container with mono typography for metadata tags.
