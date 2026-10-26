# SANKALP DESIGN SYSTEM SPECIFICATION (v2.0 — Nature Green Edition)
*Crafted using UI/UX Pro Max Intelligence & Shadcn UI Component Standards*

## 1. Executive Summary & Brand Philosophy

**Product**: SANKALP (Autonomous AI Life OS, Productivity Matrix & Second Brain)  
**Essence**: *Turning intention (सङ्कल्प) into consistent, frictionless action.*  
**Design Mood**: Calm, focused, deep work sanctuary. Inspired by nature, biological circadian balance, cognitive clarity, and zero-distraction execution.

---

## 2. Color System & Semantic Tokens

Sankalp utilizes a nature-inspired green palette designed to reduce ocular fatigue during 8+ hour deep-work sessions while maintaining WCAG AAA contrast ratios.

### 2.1 Core Palette Tokens
- **Forest Green (`#2E7D5B`)**: Primary brand anchor, primary action buttons, active navigation indicators, key highlights.
- **Deep Forest Green (`#205C43`)**: Hover states for primary actions, dark accent badges in light mode.
- **Fresh Green (`#4CAF50`)**: Completion indicators, habit streak checkmarks, positive progression feedback.
- **Success Green Dark (`#72C68B`)**: High-visibility dark-mode progress and status indicator.
- **Sage Green (`#A3B89B`)**: Supportive tertiary borders, subtle badges, inactive icons, secondary surfaces.
- **Pale Green (`#DCE5D8`)**: Light mode secondary card fill, soft highlight backgrounds, divider accents.

### 2.2 Semantic Tokens Mapping

| Token | Light Theme | Dark Theme (Default) | Role |
| :--- | :--- | :--- | :--- |
| `--background` | `#F7F9F6` | `#101510` | Base canvas viewport |
| `--foreground` | `#202820` | `#F1F5EF` | Primary reading typography (12:1+ contrast) |
| `--card` | `#FFFFFF` | `#181F19` | Elevated functional cards & matrices |
| `--card-foreground` | `#202820` | `#F1F5EF` | Text inside cards & modals |
| `--popover` | `#FFFFFF` | `#181F19` | Dropdowns, tooltips, flyout popovers |
| `--primary` | `#2E7D5B` | `#39845A` | Primary calls to action & active indicators |
| `--primary-foreground`| `#FFFFFF` | `#FFFFFF` | High-contrast text on primary buttons |
| `--secondary` | `#EAF2E8` | `#202A21` | Soft secondary buttons & pill surfaces |
| `--secondary-foreground`| `#202820` | `#F1F5EF` | Text on secondary surfaces |
| `--muted` | `#EAF2E8` | `#202A21` | Inactive tracks, empty-state backgrounds |
| `--muted-foreground` | `#667166` | `#A5B0A3` | Secondary metadata, dates, helper text |
| `--border` | `#E1E8DF` | `#303B30` | Structural card borders and dividing lines |
| `--input` | `#E1E8DF` | `#303B30` | Input borders and toggles |
| `--ring` | `#2E7D5B` | `#39845A` | Focus-visible rings (keyboard accessibility) |
| `--destructive` | `#DC2626` | `#EF4444` | Delete, destructive actions, error banners |

### 2.3 The 5 Life Pillars Color System
- **Physical Pillar (`#00D97E`)**: Biological fuel, sleep architecture, fitness, hydration.
- **Mental Pillar (`#38BDF8`)**: Cognitive mastery, intellect, coursework, writing, research.
- **Relational Pillar (`#F472B6`)**: High-trust networks, family, mentorship, collaboration.
- **Spiritual Pillar (`#C084FC`)**: Mindfulness, Stoic journaling, purpose axioms.
- **Financial Pillar (`#FBBF24`)**: Cashflow engineering, investment allocation, wealth velocity.

---

## 3. Typography & Font Hierarchy

- **Primary Sans**: `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`
  - High x-height, optimized for dense UI dashboards, tables, and multi-column matrices.
- **Editorial Serif**: `DM Serif Display`, `Georgia`, `serif`
  - Used sparingly for reflective quotes, Morning Briefing titles, and Evening Chronicle headlines.
- **Code & Numeric Monospace**: `JetBrains Mono`, `IBM Plex Mono`, `ui-monospace`
  - Used for timers (Flow Cockpit), keyboard shortcuts (`⌘K`), dates, and statistical metrics.

### Type Scale
- **Display 1** (Hero Greetings): `text-3xl` to `text-4xl` (`30px - 36px`), font-black, -0.03em tracking.
- **Heading 1** (Section Headers): `text-xl` to `text-2xl` (`20px - 24px`), font-bold, -0.02em tracking.
- **Heading 2** (Quadrant & Modal Titles): `text-base` to `text-lg` (`16px - 18px`), font-bold.
- **Body Regular** (Task Titles, Notes): `text-sm` (`14px`), font-medium, leading-relaxed.
- **Body Dense / Meta** (Helper labels, tags): `text-xs` (`12px`), font-semibold.
- **Micro / Badge** (Pill counters, status): `text-[11px]` or `text-[10px]`, font-mono font-bold.

---

## 4. Spacing, Radii & Depth

### 4.1 Spacing Scale
- `p-2` / `gap-2` (8px): Micro-controls, icon badges, inline tags.
- `p-3.5` / `gap-3` (12-14px): Task list items, compact cards, drawer items.
- `p-5` / `p-6` (20-24px): Standard dashboard cards, quadrant containers, modal padding.
- `p-7` / `p-8` (28-32px): Hero executive banners, flow session cockpit container.

### 4.2 Border Radii (`--radius: 0.625rem / 10px`)
- **Inputs & Badges**: `rounded-md` (6px) or `rounded-lg` (8px).
- **Task Items & Buttons**: `rounded-xl` (12px) to `rounded-2xl` (16px).
- **Cards & Matrices**: `rounded-[24px]` to `rounded-[28px]` (Apple-style squircle curves).
- **Pills & Floating Action Buttons**: `rounded-full` (9999px).

### 4.3 Shadows & Cove Lighting
- **Soft Ambient Light**: `0 4px 20px rgba(46, 125, 91, 0.05)` (Light mode subtle elevation).
- **Dark Matte Shadow**: `0 8px 32px rgba(0, 0, 0, 0.45)` (Dark mode depth without neon glare).
- **Modal Backdrop**: `rgba(16, 21, 16, 0.85)` with `backdrop-blur-md`.

---

## 5. Shadcn UI Component Integration & Variants

### 5.1 Button (`src/components/ui/button.tsx`)
- `default`: Nature green solid button (`bg-[#2E7D5B] text-white hover:bg-[#205C43]`).
- `secondary`: Soft sage tint (`bg-[#EAF2E8] text-[#2E7D5B] dark:bg-[#202A21] dark:text-[#72C68B]`).
- `outline`: Clean border (`border-[#E1E8DF] dark:border-[#303B30] hover:bg-[#EAF2E8] dark:hover:bg-[#202A21]`).
- `ghost`: Borderless hover utility (`hover:bg-[#EAF2E8] dark:hover:bg-[#202A21]`).
- `destructive`: Red danger action with high-contrast text.

### 5.2 Card (`src/components/ui/card.tsx`)
- Features structural border `border-[#E1E8DF] dark:border-[#303B30]`, elevated background `bg-card`, subtle rounded corners, and cove lighting.

### 5.3 Dialog & Modal (`src/components/ui/dialog.tsx`)
- Keyboard-accessible with automatic escape key listener, focus trap, and focus restoration.
- Includes backdrop blur and smooth entrance transition (`animate-in fade-in-0 zoom-in-95`).

### 5.4 Tabs (`src/components/ui/tabs.tsx`)
- Underlined or pill-based tab lists with smooth active pill transitions.

### 5.5 Badge (`src/components/ui/badge.tsx`)
- Status tags and Life Pillar tags with semantic borders and soft background tints.

---

## 6. Accessibility & Keyboard Navigation (WCAG 2.1 AA+)

1. **4.5:1 Minimum Contrast**: Primary text on background exceeds 12:1 in both light and dark modes. Helper text exceeds 4.8:1.
2. **Visible Focus Rings**: All interactive elements (buttons, inputs, checkboxes, tabs) exhibit a distinct `focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:ring-offset-2`.
3. **No Emoji as Only Icon**: Every action icon utilizes standard scalable SVG Lucide icons (`<Plus />`, `<Check />`, `<Sparkles />`).
4. **Target Sizes**: Mobile touch targets maintain $\ge 44 \times 44\text{px}$ minimum clickable area.
5. **Keyboard Operability**:
   - `⌘K` / `Ctrl+K`: Opens the universal Command Palette from anywhere.
   - `Escape`: Closes any open modal (Cockpit, Smart Organizer, Briefing).
   - `Tab` / `Shift+Tab`: Predictable sequential DOM focus order.
