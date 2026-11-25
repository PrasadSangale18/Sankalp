# SANKALP: PROJECT OVERVIEW & PRODUCT VISION

---

## 1. Executive Definition: What is Sankalp?

**Sankalp (सङ्कल्प)** is an autonomous, sovereign, 100% offline-first **Life Operating System (Life OS)** and **Cognitive Prosthetic**.

It is **not** an ordinary to-do list, a generic note-taking app, or a simplistic habit tracker. Sankalp unites human functioning into an integrated executive flight deck that connects high-level vision down to immediate minute-by-minute execution.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        THE SANKALP FLYWHEEL                            │
├────────────────────────────────────────────────────────────────────────┤
│ 1. INTAKE       → Smart Organizer & Quick Capture (NLP Cognitive Dump) │
│ 2. TRIAGE       → 5 Life Pillars × Eisenhower Priority Matrix (Q1–Q4)  │
│ 3. DECISION     → 31 Offline Decision Science Utilities & RICE Scorers │
│ 4. EXECUTION    → Flow Cockpit (40Hz Gamma Audio, 50/10 Ultradian)     │
│ 5. SECOND BRAIN → Notion Studio, [[WikiLinks]] & D3 Force Mind Map     │
│ 6. HABIT STREAK → Elastic Compounding Rituals (Mini/Plus/Elite Tiers)  │
│ 7. REFLECTION   → Evening Chronicle, 7-Day Velocity & Life Leveling    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Problem Manifesto: Why Sankalp Exists

Knowledge workers, software founders, and researchers suffer from 5 systemic cognitive failures caused by disconnected software tools:

1. **Cognitive Fragmentation & Tool Fatigue:** Users juggle 6–8 fragmented apps (Todoist for tasks, Notion for docs, Obsidian for graphs, Pomodoro timers, habit apps, spreadsheets). Context switching drains up to 40% of productive mental bandwidth through attention residue (Gloria Mark, UC Irvine).
2. **The "Urgency Trap" & Reactive Firefighting:** In typical to-do lists, noisy, reactive, urgent demands constantly displace high-leverage strategic compounding work (Prof. Joseph Fuller, Harvard Business School).
3. **Starting Resistance & Limbic Paralysis:** Procrastination is an emotional regulation problem, not a character flaw. Overwhelming task sizes trigger the amygdala, freezing initiation (Brian Tracy / Tim Pychyl).
4. **The Horizon Disconnect (The Pickle Jar Problem):** Daily micro-actions are disconnected from multi-year strategic goals and personal health, leading to burnout in one pillar while neglecting others.
5. **Data Hostage Crisis & Cloud Surveillance:** Modern SaaS apps lock user data behind proprietary clouds, subscription paywalls, and constant telemetry tracking.

### The Sankalp Solution
Sankalp resolves these crises through a **single-pane, 100% local-first, zero-trust browser workspace** powered by **Dexie.js IndexedDB**. If your internet disconnects, Sankalp runs with 0% downtime and 0 millisecond latency.

---

## 3. The 5 Sovereign Life Pillars

Sankalp rejects the naive flat list where buying milk sits alongside building a startup. Every item maps to one of **5 Sovereign Life Pillars**:

| Life Pillar | Color Anchor | Domain Scope | Purpose & Outcome |
| :--- | :--- | :--- | :--- |
| **Physical** | `#00D97E` (Emerald Green) | Sleep architecture, nutrition, workouts, bio-energy | Biological fuel & physical endurance |
| **Mental** | `#38BDF8` (Sky Blue) | Second brain, coursework, algorithms, reading, wikis | Cognitive capital & intellectual leverage |
| **Relational** | `#F472B6` (Rose Pink) | Family, partners, high-trust network, collaboration | Social resonance & accountability |
| **Spiritual** | `#C084FC` (Lilac Purple) | Mindfulness, Stoic journaling, purpose axioms | Existential clarity & burnout prevention |
| **Financial** | `#FBBF24` (Amber Gold) | Ventures, deliverables, cashflow systems, career | Economic runway & resource velocity |

---

## 4. The 7 First-Principles Questions Sankalp Answers

1. **Where do I stand right now?** $\rightarrow$ Executive Dashboard & Pillar Balance Radar.
2. **What matters most today?** $\rightarrow$ Keystone Most Important Task (MIT).
3. **What should I execute next?** $\rightarrow$ Eisenhower Matrix (Q1 Do / Q2 Plan / Q3 Delegate / Q4 Delete).
4. **How do I break procrastination?** $\rightarrow$ Anti-Procrastination Engine (2-Minute Micro-Start, 5-Minute Sprint, 40Hz Flow Cockpit).
5. **Where is my knowledge stored?** $\rightarrow$ Notion Studio, Bidirectional `[[WikiLinks]]`, and D3 Force Mind Map.
6. **Am I actually progressing?** $\rightarrow$ Verified 7-Day Velocity & Founder XP Progression.
7. **What needs systemic adjustment?** $\rightarrow$ Weekly Operating Review & Evening Chronicle.

---

## 5. Intended Audience & Use Cases

* **Software Engineers & Technical Founders:** Managing code sprints, system architecture, research notes, and daily deep-work sessions in a keyboard-driven, high-speed environment.
* **Researchers & Academics:** Synthesizing complex literature, maintaining bidirectional reference webs, and tracking long-term intellectual milestones.
* **High-Agency Creators & Knowledge Workers:** Eliminating digital distractions and enforcing disciplined habit compounding across all life dimensions.

---

## 6. Current Development Status

* **Status:** In active production deployment at `https://aisankalp.vercel.app`.
* **Testing Maturity:** **192 unit and integration tests passing** across 30 test suites in Vitest.
* **Build Performance:** Sub-second production compilation (`tsc -b && vite build` in ~950ms).
* **Storage Model:** 100% offline-first Dexie.js IndexedDB with optional Supabase Postgres cloud sync outbox.
