# SANKALP — Product Specification & Vision

> **Mission:** Reduce the gap between intention and execution. Less confusion, less distraction, less friction — more clarity, more focus, more execution.

---

## 1. Product Identity & Philosophy

**Sankalp (सङ्कल्प)** is a local-first **Human Operating System**, **Life OS**, **Second Brain**, and **Productivity OS** built for students, engineers, founders, and high-agency builders.

Instead of scattering life across disconnected task managers, note apps, timers, habit trackers, and spreadsheets, Sankalp unifies them into one fast, offline-first Progressive Web App powered by browser IndexedDB (`Dexie.js`) with optional Supabase PostgreSQL synchronization.

### Core Principles
1. **Zero Mandatory Cloud Lock-In:** Works immediately offline on any device with 0ms local read/write latency.
2. **Action-to-Goal Compression:** Capture thoughts in `< 2` seconds, prioritize them by urgency/importance, schedule into circadian blocks, and execute in distraction-free Deep Work sprints.
3. **Radical Separation of Concerns:** Notes, Journal entries, Mind Maps, and Tasks remain distinct first-class workflows — never forcing notes into rigid task pillars or overwriting notes with mind-map JSON.
4. **Honest Metrics, Zero Vanity Bloat:** All progress, velocity, streaks, and XP reflect real persisted actions.

---

## 2. The 5 Official Life Pillars

Every task, goal, habit, and reflection maps cleanly across **five balanced pillars** (while standalone notes remain free from mandatory categorization):

| # | Pillar | ID (`PillarId`) | Color Anchor | Domain Scope |
|---|---|---|---|---|
| 1 | **Body** | `physical` | `#00D97E` | Sleep, strength & cardio fitness, nutrition, looksmaxxing, vitality |
| 2 | **Mind** | `mental` | `#4D9EFF` | Deep work, study & SM-2 flashcards, skills practice, second brain |
| 3 | **Social** | `relational` | `#FF4D7E` | Family, friendships, communication, networking, Connect & accountability |
| 4 | **Money** | `financial` | `#06B6D4` | Personal Cash-Flow Engine (50/30/20), career pipeline, skills leverage, wealth |
| 5 | **Spiritual** | `spiritual` | `#B57BFF` | Inner peace, self-awareness, purpose, values, mindfulness, stillness & reflection |

---

## 3. Core Capabilities & Modules

| Module | Routes | Implemented Capabilities |
|---|---|---|
| **Execution Command Center** | `/` · `/dashboard` · `/today` | Deterministic `#1 Next Best Action`, inline 2-minute micro-starter, Distraction Parking lot, 10-second completion **Undo**, progressive-disclosure Action Scoreboard, and CSV/XLSX Data Sheet. |
| **Tasks & Eisenhower Matrix** | `/matrix` · `/tasks` · `/list` · `/sheet` | 4-quadrant matrix (**DO, DECIDE, DELEGATE, DELETE**), `@dnd-kit` drag-and-drop, nested parent → subtask hierarchy, Priority (`Critical/High/Normal/Low`), Difficulty (`Easy/Medium/Hard`), Time Takes (`2min/20min/2hr/2day`), **ABCDE Method** (`A`–`E`), and deadline calendar. |
| **Notes & Second Brain** | `/notes` | Standalone long-form Markdown notes (`StandaloneNoteModal`, `NotesWorkspace`, `NotesView`), `[[WikiLinks]]` with peek popovers, Keep/Studio layouts, and 19 embeddable productivity utilities. |
| **Mind Maps** | `/canvas` · `/mindmap` | Dedicated per-note interactive D3 force-directed & cubic-bezier tree Mind Maps (`HyperMindMapView`, `noteMindMapStore`, `CanvasWorkspace`) preserving node hierarchy and note associations without mutating note bodies. |
| **Daily Journal** | `/journal` | Date-filtered historical journal entries (`Today`, `Week`, `Month`, `All`) with Markdown formatting and Evening Chronicle reflection loops. |
| **Deep Work & Calendar** | `/focus` · `/calendar` | Distraction-free Flow Cockpit (`FlowCockpitModal`) with Web Audio synth (40Hz Gamma / rain / white noise), persistent Floating Focus Timer (`FocusTimerContext`), session history log, and Day/Week/Month circadian time blocking (`DayTimeline`). |
| **Growth Hub & Cash-Flow** | `/habits` · `/study` · `/fitness` · `/challenges` | Atomic elastic habits (`Mini/Plus/Elite`), LeetCode-style Skills Practice Arena, SM-2 Spaced Repetition flashcards, Fitness/Looksmax tracker, 21-Day Discipline challenges (across all 5 pillars), Career pipeline, and 50/30/20 Personal Cash-Flow Engine. |
| **Connect & FitConnect** | `/connect` · `/fitconnect` | Proof-of-work career card and biometric fitness state tracker with peer benchmark comparisons. |
| **Smart Organizer & PromptWise** | Modals / `/import` | Bulk unstructured text parsing (`aiIntake.ts`), CSV/JSON import with PII detection and batch undo, and 236+ curated AI prompt templates (`PromptWiseModal`). |

---

## 4. Product Positioning & Roadmap

### Differentiation vs Competitors
- **vs Notion / Obsidian:** Zero cloud lag, built-in Eisenhower + ABCDE execution loop, and native Deep Work focus timer rather than passive document storage alone.
- **vs Todoist / TickTick / Motion:** Combines task execution with long-form Wiki-linked Second Brain notes, D3 Mind Maps, habits, flashcards, and Cash-Flow in one open-source, subscription-free workspace.

### Prioritized Product Roadmap
- **P0 — Clarity & Consolidation (Active):** Unified documentation, 5-pillar consistency across every prompt and UI surface, persistent Deep Work timer/history, and unified JSON backup/restore.
- **P1 — Ecosystem Connections:** Direct Notes → Flashcards & Tasks extraction, duration-scaled blocks on `DayTimeline`, and global `Cmd/Ctrl+K` indexing across Growth Hub modules.
- **P2 — Cross-Device Parity & Polish:** Multi-month Cash-Flow history, recurring tasks, and optional Supabase sync expansion for Growth/Focus records.
