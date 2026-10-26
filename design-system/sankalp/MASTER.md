# Design System Master File (Sankalp — Nature Green Architecture)

> **LOGIC:** When building a specific page, first check `design-system/sankalp/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Sankalp (Autonomous AI Life OS, Productivity Matrix & Second Brain)  
**Framework:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + shadcn/ui  
**UI/UX Intelligence Engine:** UI/UX Pro Max v2.0  
**Theme:** Nature Green (Light & Dark Mode)  

---

## Global Rules

### Color Palette (Sankalp Nature Green Token System)

| Role | Light Hex | Dark Hex (Default) | CSS Variable | Description |
|------|-----------|--------------------|--------------|-------------|
| Primary | `#2E7D5B` | `#39845A` | `--primary` | Forest green primary brand anchor & main CTAs |
| Primary Hover | `#205C43` | `#4CAF50` | `--primary-hover` | Deep forest hover state |
| Secondary | `#EAF2E8` | `#202A21` | `--secondary` | Sage-tinted secondary buttons & chips |
| Accent/Success | `#4CAF50` | `#72C68B` | `--accent` | Fresh green completions, streaks & milestones |
| Background | `#F7F9F6` | `#101510` | `--background` | Main canvas viewport |
| Foreground | `#202820` | `#F1F5EF` | `--foreground` | High-contrast reading typography (12:1+) |
| Card | `#FFFFFF` | `#181F19` | `--card` | Elevated matrices, dialogs & panels |
| Card Foreground | `#202820` | `#F1F5EF` | `--card-foreground` | Typography inside elevated surfaces |
| Muted | `#EAF2E8` | `#202A21` | `--muted` | Inactive tracks & disabled container fills |
| Muted Foreground | `#667166` | `#A5B0A3` | `--muted-foreground` | Secondary helper text & timestamps |
| Border | `#E1E8DF` | `#303B30` | `--border` | Structural borders & dividing lines |
| Destructive | `#DC2626` | `#EF4444` | `--destructive` | Errors & destructive confirmations |
| Ring | `#2E7D5B` | `#72C68B` | `--ring` | Visible focus rings for keyboard navigation |

**Color Notes:** Calming Nature Green theme designed for 8+ hour deep-work focus without eye strain.

### 5 Life Pillars System Tokens
- **Physical Pillar (`#00D97E`)**: Biological fuel, sleep, fitness, nutrition.
- **Mental Pillar (`#38BDF8`)**: Cognitive capital, coursework, assignments, deep work.
- **Relational Pillar (`#F472B6`)**: High-trust relationships, family, mentorship.
- **Spiritual Pillar (`#C084FC`)**: Mindfulness, Stoic reflection, ethical grounding.
- **Financial Pillar (`#FBBF24`)**: Cashflow engineering, investment velocity, wealth.

---

### Typography

- **Heading Font:** Inter / DM Serif Display
- **Body Font:** Inter
- **Monospace Font:** JetBrains Mono / IBM Plex Mono
- **Mood:** Calm, focused, biological circadian balance, cognitive clarity, developer precision

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=DM+Serif+Display&family=JetBrains+Mono:wght@400;500;700&display=swap');
```

---

### Spacing Variables

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

---

### Shadow Depths & Ambient Glow

| Level | Value (Light) | Value (Dark) | Usage |
|-------|---------------|--------------|-------|
| `--shadow-sm` | `0 1px 3px rgba(46,125,91,0.05)` | `0 1px 2px rgba(0,0,0,0.4)` | Subtle lift |
| `--shadow-md` | `0 4px 20px rgba(46,125,91,0.07)` | `0 4px 16px rgba(0,0,0,0.5)` | Cards, matrices |
| `--shadow-lg` | `0 12px 32px rgba(46,125,91,0.09)` | `0 12px 32px rgba(0,0,0,0.7)` | Modals, flyouts |
| `--shadow-modal` | `0 24px 60px rgba(46,125,91,0.12)` | `0 24px 64px rgba(0,0,0,0.85)` | Flow Cockpit, Organizers |

---

## Component Specs (shadcn/ui + Tailwind v4)

### Buttons (`src/components/ui/button.tsx`)

```tsx
import { Button } from "@/components/ui/button"

// Primary Nature Green
<Button variant="nature" size="pill">Execute Action</Button>

// Secondary Sage Tint
<Button variant="secondary" size="sm">Secondary</Button>

// Subtle Pill
<Button variant="subtle" size="pill">Filtered Pill</Button>
```

### Badges (`src/components/ui/badge.tsx`)

```tsx
import { Badge } from "@/components/ui/badge"

// Sage System Badge
<Badge variant="sage">SANKALP OS</Badge>

// Forest Highlight
<Badge variant="forest">Active</Badge>
```

---

## Anti-Patterns (Do NOT Use)

- ❌ **Emojis as icons** — Always use Lucide React SVG icons (`<Flame />`, `<Sparkles />`, `<Plus />`).
- ❌ **Missing cursor-pointer** — Every clickable element must have `cursor-pointer`.
- ❌ **Layout-shifting hovers** — Do not scale elements in ways that reflow sibling geometry.
- ❌ **Low contrast text** — Preserve $\ge 4.5:1$ text contrast in both light and dark themes.
- ❌ **Unstyled focus** — Ensure visible `focus-visible:ring-2 focus-visible:ring-[#2E7D5B]`.

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] All icons from Lucide React (`lucide-react`)
- [ ] `cursor-pointer` on all clickable buttons, cards, and toggles
- [ ] Hover states with smooth transitions (150-250ms ease)
- [ ] Light & dark mode contrast verified
- [ ] Focus states visible for keyboard navigation (`Tab`, `Shift+Tab`)
- [ ] Responsive across 375px, 768px, 1024px, 1440px
- [ ] No content obscured by top navbar or sidebar
- [ ] 0 regressions on all 154 unit tests
