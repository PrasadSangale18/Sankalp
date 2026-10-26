<div align="center">

# 🌿 SANKALP

**Autonomous AI Life Operating System & Cognitive Second Brain**

[![Live App](https://img.shields.io/badge/Production-aisankalp.vercel.app-2E7D5B?style=for-the-badge&logo=vercel)](https://aisankalp.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19.2-205C43?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-39845A?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-4CAF50?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Tests-154%20Passed-72C68B?style=for-the-badge&logo=vitest)](https://vitest.dev/)
[![Local-First](https://img.shields.io/badge/Architecture-Local--First%20Dexie-A3B89B?style=for-the-badge)](https://dexie.org/)

<p align="center">
  <strong>SANKALP</strong> is an enterprise-grade personal operating system built to eliminate app fragmentation, cognitive overload, and task friction. Crafted with an ergonomic <strong>Nature-Inspired Green Design System</strong>, it seamlessly unifies Eisenhower matrix task execution, 17 scientific offline productivity tools, connected markdown knowledge mapping, autonomous AI copilot briefings, and deep-work velocity telemetry into a cohesive command center.
</p>

[**Launch SANKALP Live**](https://aisankalp.vercel.app/) • [**Explore Features**](#-core-features--workspaces) • [**Productivity Hub**](#-productivity-hub-17-tools) • [**Architecture**](#-architecture--tech-stack) • [**Quick Start**](#-quick-start)

</div>

---

## 🏛️ The 5 Core Life Pillars

SANKALP organizes all tasks, notes, habits, and goals around 5 foundational domains to ensure balanced long-term momentum and eliminate single-dimensional burnout:

| Pillar | Subtitle | Core Focus | Visual Accent |
| :--- | :--- | :--- | :--- |
| **🔥 Physical** | *The Foundation* | Health, workouts, sleep hygiene, nutrition, physical energy | `Emerald (#00D97E)` |
| **🧠 Mental** | *The Operating System* | Deep work, cognitive clarity, skills, reading, reflection | `Blue (#4D9EFF)` |
| **❤️ Relational** | *The Support Structure* | Family, friendships, network, mentorship, community | `Rose (#FF4D7E)` |
| **✨ Spiritual** | *The Compass* | Purpose, mindfulness, values, gratitude, inner peace | `Purple (#B57BFF)` |
| **📈 Financial** | *The Amplifier* | Wealth accumulation, budgeting, investments, freedom | `Cyan (#06B6D4)` |

---

## 🚀 Core Features & Workspaces

### 1. 📊 Executive Dashboard & Telemetry Strip
- **Real-Time Productivity Metrics**: Live counters for *Active Queue*, *Q1 Do First* (Urgent & Important), *7-Day Velocity*, and *Pillar Task Load* with instant trend pills.
- **Executive Daily Briefing**: One-click autonomous briefing generator extracting the day's 80/20 leverage points and immediate blockers.
- **Ergonomic Nature-Green Theme**: Calming forest green accents (`#2E7D5B`, `#4CAF50`, `#101510`) designed to minimize visual cortisol and eliminate dopamine fatigue.

### 2. 🎯 Eisenhower Action Matrix
- **4 Action Quadrants**:
  - `Q1 DO`: Urgent & Important (Immediate crisis & deadline focus, capped at 3–5 items)
  - `Q2 DECIDE`: Important, Not Urgent (Long-term compounding, health, deep work)
  - `Q3 DELEGATE`: Urgent, Not Important (Interrupts, administrative batching)
  - `Q4 DELETE`: Not Urgent & Not Important (Distractions, noise)
- **Drag-and-Drop Prioritization**: Fluid, accessible drag-and-drop powered by `@dnd-kit` with collision detection and keyboard navigation.

### 3. 🤖 SANKALP AI Copilot & PromptWise Catalog
- **Autonomous Intelligence**: Conversational AI copilot for intelligent daily planning, task breakdown, and executive syntheses.
- **PromptWise 236-Prompt Catalog**: Instant, production-ready prompt templates across 7 master domains (Day Planning, Task Prioritization, Anti-Procrastination, Deep Work, Executive Decision Making, Systems Audits, and Habit Compounding) with 1-click variable replacement.

### 4. ⚡ Focus & Deep-Work Suite
- **⏱️ Flow Cockpit**: Distraction-free Pomodoro workspace with integrated **40Hz Gamma Binaural Audio** and ambient soundscapes.
- **🛡️ Resistance Buster**: Diagnoses procrastination triggers (ambiguity, dread, scale, external dependencies) and auto-generates 2-minute micro-starters.
- **⚔️ Decision Duel**: Pairwise comparison tournament algorithm that pits competing tasks head-to-head to definitively declare the #1 priority when overwhelmed.
- **🌙 Evening Chronicle**: Daily double-loop reflection, energy/clarity audit, and formal shutdown ritual to disconnect from work without guilt.

### 5. 🛠️ Productivity Hub (17 Offline Tools)
A comprehensive suite of 17 offline-first tools built directly into SANKALP:
- **Tasks & Planning**: Eisenhower Matrix, Kanban Board, Getting Things Done (GTD), Daily Planner, Time-Blocking Planner.
- **Goals & Habits**: Habit Forge, SMART Goals Wizard, Don't Break The Chain, Life Wheel Balance Audit.
- **Focus & Time**: Flow Pomodoro Timer, Energy Rhythm Tracker (Chronotype Alignment), Distraction Blocker Log, Deep Work Session Log.
- **Notes & Reflection**: Quick Scratchpad, Markdown Notes Workspace, Daily Reflection Journal.
- **Decision Science**: Decision Duel Pairwise Matrix, RICE Priority Scorer.

### 6. 🪄 Smart AI Organizer & Bulk Intake
- **CSV & Text Atomization**: Ingest raw meeting notes, brain dumps, or CSV spreadsheets; the parser categorizes items into actionable tasks or structured notes.
- **Fuzzy Duplicate Detection**: Identifies redundant tasks across quadrants using Levenshtein distance matching.
- **Formatting Hygiene & Splitter**: Cleans up formatting artifacts and decomposes compound tasks into atomic sub-tasks.

### 7. 🌐 Canvas & Graph (Visual Second Brain)
- **Force-Directed Knowledge Graph**: Powered by D3.js to visualize live relationships between tasks, notes, tags, pillars, and domains.
- **2D Spatial Canvas**: Infinite pan-and-zoom whiteboard for spatial note arrangement, grouping, and visual clustering.

### 8. 📝 Connected Markdown Notes
- **Bidirectional Wiki-Linking**: Link notes using `[[Note Title]]` syntax with automatic reverse backlink indexing.
- **Rich Media & Attributes**: Supports checklists, audio attachments, interactive doodles, category tags, and custom color accents.

---

## 🛠 Architecture & Tech Stack

```mermaid
flowchart TD
    UI["Frontend (React 19.2 + Tailwind CSS v4)"]
    Zustand["Global State Store (Zustand 5.0)"]
    Dexie["Local-First IndexedDB (Dexie 4.4)"]
    Outbox["Sync Engine & Outbox Change Queue"]
    Supabase["Optional Cloud Backend (Supabase Postgres)"]
    D3["D3.js Force & Canvas Graph"]
    DndKit["@dnd-kit Drag & Drop Engine"]

    UI --> Zustand
    Zustand --> Dexie
    Dexie --> Outbox
    Outbox -.->|Optimistic Realtime Sync| Supabase
    UI --> D3
    UI --> DndKit
```

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | [React 19.2](https://react.dev/) | Component architecture, modern hooks, concurrent features |
| **Build Tool** | [Vite 8.3](https://vitejs.dev/) | Lightning-fast HMR and optimized production bundling |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) | Next-generation utility-first styling with modern CSS variables |
| **State Management** | [Zustand 5.0](https://zustand.docs.pmnd.rs/) | Minimalist reactive state with subscriber middleware |
| **Local Database** | [Dexie.js 4.4](https://dexie.org/) | Robust IndexedDB wrapper enabling 100% offline-first execution |
| **Cloud Sync** | [Supabase](https://supabase.com/) *(Optional)* | PostgreSQL, Realtime WebSocket sync, and Magic Link auth |
| **Visualizations** | [D3.js 7.9](https://d3js.org/) | Force-directed graph physics, zoom behaviors, and drag simulations |
| **Drag & Drop** | [@dnd-kit](https://dndkit.com/) | Accessible, mobile-friendly drag and drop across quadrants |
| **Testing** | [Vitest 5.0](https://vitest.dev/) | **154 tests across 20 test suites** covering selectors, outbox sync, wiki-links, and storage |
| **Icons** | [Lucide React](https://lucide.dev/) | Consistent, lightweight vector iconography |
| **Deployment** | [Vercel](https://vercel.com/) | Continuous deployment pipeline with automated edge routing |

---

## 💻 Quick Start

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **pnpm**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/PrasadSangale18/Sankalp.git
   cd Sankalp
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser. SANKALP runs in full local-first mode—no accounts or API keys required.

4. **Run the test suite:**
   ```bash
   npm run test
   ```
   All 154 unit and integration tests will execute across 20 test suites.

5. **Build for production:**
   ```bash
   npm run build
   ```

---

## ☁️ Optional Cloud Sync (Supabase)

SANKALP is designed **local-first**; your data lives securely in your browser's IndexedDB by default. For cross-device synchronization:

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and execute the script in [`supabase/schema.sql`](./supabase/schema.sql).
3. Under **Authentication > Providers**, verify that the **Email** provider is enabled.
4. Copy your **Project URL** and **anon public key** from **Project Settings > API**.
5. Create a `.env` file in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
6. Restart your dev server. You can now sign in using Magic Link, and changes will synchronize across all your authenticated devices in real-time.

---

## 🚀 Production Deployment

SANKALP is continuously deployed to **Vercel** at:
**[https://aisankalp.vercel.app](https://aisankalp.vercel.app)**

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open Universal Command Palette |
| `Q` | Open Quick Capture Modal |
| `Escape` | Dismiss any open modal, drawer, or dialog |
| `1` – `5` | Filter active view by Pillar |
| `Tab` / `Shift + Tab` | Navigate focus through Eisenhower Matrix tasks |

---

## 🔒 Data Sovereignty & Privacy

- **100% Offline Resilience**: SANKALP functions entirely offline. Your data is stored locally in client-side IndexedDB databases via Dexie.js.
- **Zero Tracking**: No analytical beacons, telemetry trackers, or third-party ads.
- **Complete Export & Import**: Export your entire database as a clean JSON backup at any time from `Settings > Backup & Restore`. Restore onto any browser with snapshot safeguards.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

<div align="center">
  <sub>Built with precision by Prasad Sangale • SANKALP Productivity Operating System</sub>
</div>
