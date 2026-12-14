<div align="center">

<br />

<img src="./public/favicon.svg" alt="Sankalp — Sovereign Life OS Logo" width="88" height="88" />

# SANKALP

### **The Offline-First Sovereign Life OS — Strategy, Execution, Knowledge, Cash-Flow & Physical Vitality in One Unified Cockpit**

<p>
  <strong>Plan Backward from Legacy Goals.</strong> · <strong>Lock One Task at a Time.</strong> · <strong>Measure What Matters.</strong>
</p>

[![React](https://img.shields.io/badge/React-19.2-191919?style=for-the-badge&logo=react&logoColor=4EAA78)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Runtime%20%26%20Tooling-191919?style=for-the-badge&logo=nodedotjs&logoColor=4EAA78)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-191919?style=for-the-badge&logo=typescript&logoColor=4EAA78)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase%20Cloud%20Sync-191919?style=for-the-badge&logo=postgresql&logoColor=4EAA78)](https://supabase.com/)
[![Offline First](https://img.shields.io/badge/Storage-100%25%20Local%20Dexie-2E7D5B?style=for-the-badge&logo=databricks&logoColor=white)](https://dexie.org/)
[![Tests](https://img.shields.io/badge/Vitest-321%20Passed%20(62%20Suites)-4EAA78?style=for-the-badge&logo=vitest&logoColor=111613)](./src)
[![Contributing](https://img.shields.io/badge/Contributing-Guide-191919?style=for-the-badge&logo=github&logoColor=4EAA78)](CONTRIBUTING.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-4EAA78?style=for-the-badge)](LICENSE)

<br />

[Quick Start](#quick-start) · [Core Workflow](#the-5-step-core-workflow) · [Cash-Flow Engine](#personal-cash-flow-engine) · [Sankalp Connect & FitConnect](#sankalp-connect--fitconnect) · [Architecture](#architecture--technology-stack)

</div>

---

> **Why Sankalp?** Most productivity tools scatter your tasks, finances, fitness telemetry, notes, and calendar across five paid subscriptions that mine your behavior in the cloud. **Sankalp** unifies high-leverage execution, a bi-directional second brain, personal cash-flow discipline, circadian deep work, and peer accountability in a **zero-latency, offline-first PWA** that you own outright.
>
> **If Sankalp sharpens your daily execution, please consider giving it a ⭐ on GitHub — it directly fuels further open-source development.**

---

## What Makes Sankalp Different

* **Zero Cloud Lock-In, Instant Speed:** IndexedDB (`Dexie 4.4`) + `Zustand 5.0` keeps every keystroke, drag-and-drop card move, mind-map edit, and ledger update instantaneous offline — with optional Supabase sync only when you want it.
* **Three Adaptive Executive Themes with Locked Brand Identity:** Switch cleanly between **Green Dark** (`#101510`), **Full Dark OLED** (`#191919`), and **High-Contrast Light** (`#F8FAFC`) while preserving Sankalp's fixed `#191919 / #4EAA78 / #ECECEC` chevron-diamond crest.
* **Action-First Design:** From a **1-Task Focus Lock** with live urge parking to a **Quick Capture Modal** (`Q` / `C`) and **1-Click Money Action Queueing**, every screen converts reflection into concrete scheduled execution.
* **Built-In Sovereign Proof-of-Work (`Connect` & `FitConnect`):** Track and benchmark your real execution XP and physical metrics — and measure peer states side-by-side without algorithmic social clutter.

---

## The 5-Step Core Workflow

Sankalp organizes daily life into a clean, progressive **5-step core cadence**:

| Step | Workspace | What It Solves |
| :---: | :--- | :--- |
| **1** | **Executive Dashboard** (`/`) | Clean command center combining **1-Task Focus Lock**, **Dashboard of Life: Action Scoreboard**, and embedded **Data Sheet (XLS / CSV)**. |
| **2** | **Tasks, Subtasks & Matrix** (`/matrix`) | Drag-and-drop **Do / Decide / Delegate / Delete** prioritization, parent -> child -> nested subtask trees, and **Matrix \| List** filters (incl. 2-Min & Eat That Frog). |
| **3** | **Standalone Notes, Mind Maps & Tools** (`/notes`, `/mindmap`, `/journal`) | Independent long-form Keep/Markdown notes + `[[Wiki Links]]`, separate **Note-Linked Mind Maps** with 4-tier visual depth, dedicated **Daily Journal**, and **Productivity Tools (19)**. |
| **4** | **Human, Skills, Study & Career OS** (`/habits`) | Atomic streaks, **Skills Practice Arena** (LeetCode-style drills), **SM-2 Spaced Repetition Study**, **Body Vitality**, **Career Pipeline**, and **Personal Cash-Flow Engine**. |
| **5** | **Calendar & Deep Work Cockpit** (`/calendar`) | **Day (24h) / Week / Month** circadian scheduling, Pomodoro flow sprints, distraction urge parking, and tactile audio feedback. |

```text
+--------------------+      +---------------------------------------------+
| CORE WORKFLOW      |      | EISENHOWER EXECUTION ENGINE                 |
| 1. Dashboard       |      +----------------------+----------------------+
| 2. Tasks & Matrix  | ---> | Q1: DO FIRST         | Q2: DECIDE           |
| 3. Notes & MindMap |      | Urgent & Important   | Deep Strategic Work  |
| 4. Skills & Habits |      +----------------------+----------------------+
| 5. Calendar & Flow |      | Q3: DELEGATE         | Q4: DELETE           |
|                    |      | Ops & Coordination   | Noise & Distractions |
+--------------------+      +----------------------+----------------------+
```

---

## Personal Cash-Flow Engine

Embedded natively inside **Skills & Habits -> Cash-Flow Engine** (and linked from Career & Execution):

* **Live Telemetry Strip:** Computes **Monthly Inflow**, **Fixed + Variable Living Burn**, **Wealth Retained & Savings Rate %**, **Idle Unallocated Cash**, and **Emergency Runway (Months)** in real time.
* **50 / 30 / 20 Cash Discipline Bars:** Automatically benchmarks Fixed Needs (`<= 50%`), Variable Wants (`<= 30%`), and Wealth Retained / Deployed (`>= 20%`).
* **Multi-Currency Ledger (`₹ INR`, `$ USD`, `€ EUR`):** Add, filter (`All`, `Inflow`, `Fixed`, `Variable`, `Invest`), and audit transactions locally (`localStorage` persisted, zero bank credential scraping).
* **Turn Metrics Into Tasks:** 1-click **"Queue Surplus Sweep"** or **"Queue Burn Audit"** pushes concrete Money-pillar tasks directly into your Eisenhower Matrix.

---

## Sankalp Connect & FitConnect

Accessible in the sidebar (`/connect` and `/fitconnect`) with a **Public Profile Preview** toggle and sharable summary cards:

### Career Connect (`/connect`)
* **Verified Execution Strip:** Surfaces real completed tasks, Deep Work hours, Second-Brain note count, and gamified Execution XP directly from your Sankalp store.
* **Network State Directory ("Measure People Output"):** Add, search, edit, and compare peers' measured output states (`Role`, `Tasks Shipped`, `Deep Work hrs/wk`, `Execution XP`, `Availability`) with instant **+/- Delta Benchmarks** against your own stats.

### FitConnect (`/fitconnect`)
* **Biometric & Strength Telemetry:** Log weight, body fat %, daily protein (g), sleep duration, steps, resting heart rate, Bench/Squat/Deadlift PRs, and 5K run pace with historical delta badges.
* **FitConnect Peer Roster:** Record and compare other athletes' measured states (`Weight`, `BF%`, `Protein`, `RHR`, `SBD Total`, `5K time`) alongside live head-to-head delta bars.

---

## Architecture & Technology Stack

```mermaid
flowchart TD
    UI["React 19.2 + Tailwind CSS v4.3 UI"]
    Store["Zustand 5.0 Global State Store"]
    Dexie["Dexie 4.4 Offline IndexedDB"]
    Engines["Cash-Flow, Gamification & Peer State Engines"]
    Sync["Outbox Queue + Optional Supabase Sync"]
    D3["D3.js 7.9 Mind Map Graph"]
    DnD["dnd-kit Matrix Engine"]

    UI --> Store
    Store --> Dexie
    Dexie --> Sync
    UI --> Engines
    UI --> D3
    UI --> DnD
```

| Layer | Technology | Version | Role |
| :--- | :--- | :--- | :--- |
| **Web Runtime** | [Node.js](https://nodejs.org/) | `v18+` | **#1 Web Technology** (`46%` all / `44%` 16+ yrs) — build, scripts, and dev toolchain |
| **UI Framework** | [React](https://react.dev/) | `^19.2.8` | **#2 Web Framework** (`42%` all / `36%` 16+ yrs) — concurrent UI, Radix primitives, mobile `100dvh` shell |
| **Languages** | [TypeScript](https://www.typescriptlang.org/) / JS / HTML / CSS / SQL / Bash | `~6.0.2` | Top-ranked consensus languages (`62%` JS, `58%` SQL, `58%` HTML/CSS, `51%` Shell, `44%` TS) |
| **Bundler & PWA** | [Vite](https://vitejs.dev/) | `^8.3.0` | Fast HMR, chunk splitting, and offline PWA precaching (`vite-plugin-pwa`) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | `^4.3.3` | Semantic tokens across Green Dark, Full Dark OLED, and Light themes |
| **State Engine** | [Zustand](https://zustand.docs.pmnd.rs/) | `^5.0.15` | Instant reactive state updates across workspace modules |
| **Local Database** | [Dexie.js](https://dexie.org/) (IndexedDB) | `^4.4.6` | Browser-native offline transactional DB (native PWA counterpart to SQLite `42%`) |
| **Cloud Database** | [PostgreSQL via Supabase](https://supabase.com/) | *(Optional)* | **#1 Database** (`58%` all / `55%` 16+ yrs) — RLS isolation, PKCE auth, and `002_item_parity.sql` parity |
| **Graph & Motion** | [D3.js](https://d3js.org/) / [Framer Motion](https://www.framer.com/motion/) | `7.9` / `14.1` | Interactive force-directed Mind Maps and restrained UI transitions |
| **Testing** | [Vitest](https://vitest.dev/) | `^5.0.3` | **321 automated unit & integration tests across 62 test suites** |
| **AI / LLM Providers** | **Anthropic · OpenAI · Google AI** | BYOK | Top 3 in SO 2026 (`75%` / `61%` admired Anthropic · `74%` / `42%` OpenAI · `55%` / `45%` Google AI) |
| **Linter** | [oxlint](https://oxc.rs/) (Rust) | `^1.81.0` | Ultra-fast Rust-powered static linting (`271 files`, `0 errors` · Rust `67%` admired) |

> **Stack Discipline (Stack Overflow 2026 Locked Blueprint):** Sankalp locks its core to **TypeScript / JS / HTML / CSS / SQL / Bash**, **Node.js + React 19**, **PostgreSQL (Supabase) + IndexedDB (Dexie)**, and **Rust-powered tooling (`oxlint`, Vite/Rolldown)**. AI features prioritize **Anthropic → OpenAI → Google AI**. **Python / FastAPI** (`39%` #1 AI language, `61%` admired framework) is reserved strictly for any future server-side AI microservice.

---

## Keyboard Shortcuts

<details open>
<summary><strong>Universal Command & Execution Shortcuts</strong></summary>

| Shortcut | Action | Scope |
| :--- | :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Command Palette & Universal Jump | Global |
| `Q` / `C` | Open Redesigned Quick Capture Modal | Global |
| `Ctrl + Shift + S` | Toggle / Pin Navigation Sidebar | Global |
| `Escape` | Close active modal, drawer, or peek preview | Global |
| `1` – `5` | Filter active matrix by Life Pillar | Tasks & Matrix |
| `[[` | Autocomplete & link any Second-Brain note | Notes Editor |
| `Tab` / `Enter` | Add child / sibling branch node | Mind Map |

</details>

---

## Data Sovereignty & Privacy Guard

* **100% Offline First:** Works on flights, subways, and air-gapped machines without creating an account.
* **No Behavioral Tracking:** Zero third-party analytics SDKs, ad pixels, or opaque telemetry calls.
* **Built-In Safety & Backup:** Pre-import workspace validation prevents corrupt snapshots; export a complete JSON backup anytime via **Settings -> Backup & Restore**.

---

## Quick Start

### Prerequisites
* **Node.js** `v18+` and **npm**

### Local Setup

```bash
# 1. Clone Sankalp
git clone https://github.com/PrasadSangale18/Sankalp.git
cd Sankalp

# 2. Install dependencies
npm install

# 3. Launch local development server (http://localhost:5173)
npm run dev
```

### Verification Commands

```bash
npm run check:safe   # Verify repo credential & secret safety guards
npm run lint         # Run oxlint static analysis (271 files, 0 errors)
npm test             # Run all 62 Vitest suites (321 unit & integration tests)
npm run build        # Type-check with tsc -b and build production bundle
```

---

## Contributing, Security & License

Issues, UI/UX refinements, and pull requests are welcome!

* **Contributing:** Read our [Contributing Guide](CONTRIBUTING.md) for setup, workflow, and PR verification checks.
* **Code of Conduct:** Please follow our [Code of Conduct](CODE_OF_CONDUCT.md).
* **Security:** See our [Security Policy](SECURITY.md) for responsible disclosure and privacy guarantees.
* **License:** Released under the [MIT License](LICENSE).

<div align="center">

Built with discipline by **[Prasad Sangale](https://github.com/PrasadSangale18)** · Released under the **[MIT License](LICENSE)**

**Found Sankalp useful? Tap ⭐ Star at the top right to bookmark and support the project!**

</div>
