# Sankalp Visual Intelligence & Evolution Log

Consolidated design & product principles extracted from visual references for **SANKALP**.

## Batch 1 (15 References)

### Key Insights & Decisions
| Concept | Source Reference | Classification | Sankalp Integration Target |
|---|---|---|---|
| Control Center + Live Mini-Widgets (Top 3, Focus, Energy, Habits) | The Productivity Operating System | ADAPT | Dashboard & NextBestActionCockpit |
| Friction-to-Method Routing (`Too big → Elephant`, `Stuck → 5 Min`, `Unpleasant → Eat the Frog`, `Unclear → Next Action`, `Overload → 1–3 Priorities`) | Task Execution Map | IMPLEMENT | Execution Cockpit / Resistance Buster |
| Definition of Done & Closing-The-Day Loop | Task Execution Map & Time Management | IMPLEMENT | FlowCockpit / Daily Wrap-up |
| 1-3-5 Daily Cap & Not-Todo / Avoid List | Time Management Cheatsheet | ADAPT | Dashboard & 25/5 Goal Filter |
| Time × Energy × Focus Balance (Inefficiency / Exhaustion / Ineffectiveness) | The Real Productivity Venn | ADAPT | Energy / Focus Cockpit telemetry |
| Micro-Topic Hierarchical Notes (`Topic → Sub-Topic → Micro-Topic → Details`) | Micro-Topic Organization Method | IMPLEMENT | Notes / Mind Map templates |
| Ikigai & Question Matrix | Ikigai / Question Matrix | ADAPT | Mind Map / Reflection templates |
| Clarity, Contrast, Hierarchy, Consistency, Clear CTA | Persuasive Design | IMPLEMENT | TaskModal (inline Life Pillar pills), Notes toolbar, Theme tokens |
| Separate Life Admin Spreadsheets / Dense 6×6 Matrices on Main Dashboard | Life Admin / Zachman | REJECT | Keep out of main dashboard to avoid clutter |

## Batch 2 (15 References)

### Key Insights & Decisions
| Concept | Source Reference | Classification | Sankalp Integration Target |
|---|---|---|---|
| Hick's Law, Miller's Law, Proximity, Common Region, Von Restorff, Fitt's Law | 20 UI/UX Laws | IMPLEMENT | Dashboard cards, TaskModal, Primary CTAs, Mobile touch targets |
| Goal-Gradient Effect & Zeigarnik Effect (visible % progress & next unfinished step) | UI/UX Laws #16 & #17 | ADAPT | Execution Cockpit, Goals 25/5 progress, Habits streak bars |
| Visibility of System Status & Doherty Threshold (<400ms feedback) | UX Principles | IMPLEMENT | Optimistic UI state, sync status indicator, inline validation |
| Recognition Rather Than Recall & Error Prevention | UX Heuristics | IMPLEMENT | Inline pill selectors, clear empty states, safe destructive confirms |
| Surface → Flow → Conceptual Model → Strategy alignment | 7 Layers of Product Design | ADAPT | Unified workflows across Dashboard → Matrix → Focus Cockpit |
| Hierarchy, Whitespace, Max 2 Fonts (`Inter` + `JetBrains Mono`), High Contrast | Typography & Graphic Design Rules | IMPLEMENT | CSS design tokens & 3-theme contrast verification (`Green Dark`, `Full Dark`, `Full Light`) |
| Brand Voice (calm, sovereign, precise) vs Tone + Closing the Loop | Brand Voice & Tone / Storytelling | ADAPT | Empty states, Login screen, Evening Chronicle / Daily Wrap-up |
| Marketing/Print Branding Collateral Trees | Branding Maps / Brand Audit | REJECT | Out of scope for personal Life OS |

## Batch 3 (14 References)

### Key Insights & Decisions
| Concept | Source Reference | Classification | Sankalp Integration Target |
|---|---|---|---|
| Weekly 15-Minute Reset (`Capture → Filter → Big 3 → Time-Block → Monday Prep`) & 3-Layer Flow (`Goals → Week → Day`) | Plan Your Week in 15 Minutes | IMPLEMENT | WeeklyReview & Dashboard Top-3 Focus |
| 2-Minute Rule & "Next Action" Specificity Check (`"Work on X"` → concrete physical action) | The 2-Minute Rule | IMPLEMENT | Quick Capture / TaskModal & NextBestActionCockpit |
| End-of-Day Shutdown Ritual (`Inbox cleared, Tomorrow planned, Journal updated`) & Weekly Energy Check | CEO Life Operating System | ADAPT | EveningChronicleModal / Daily Wrap-up |
| Radical 5-Core Simplicity (`Daily Dashboard, Goals, Habits, Cash-Flow, Weekly Review`) vs 20-widget bloat | Notion Life OS (5 Pages) vs Life Hub | IMPLEMENT | Keep Sankalp focused; progressively disclose secondary modules |
| Visual Hierarchy, 60-30-10 Color Balance, Left-Aligned Scannable Copy, Even Radiuses & 1-Shadow Discipline | A-Z Design, 10 Rules, UI Elegance, 16 Design Rules, Typography Rules | IMPLEMENT | Cross-app UI polish & CSS tokens |
| Separate Water/Outfit/Chores/Wardrobe Trackers | Notion Life Hub | REJECT | Out of scope; keep Sankalp focused on high-leverage execution |

## Batch 4 (13 References)

### Key Insights & Decisions
| Concept | Source Reference | Classification | Sankalp Integration Target |
|---|---|---|---|
| Problem-to-Framework Router (`Unknown type → Cynefin`, `Fast-changing → OODA`, `Habit/process tweak → PDCA`, `User-facing → Design Thinking`, `Multi-part → 7-Step`) | 5 Frameworks Leaders Use | IMPLEMENT | TaskBreakdownModal / AI Reasoning / Mind Map Templates |
| PDCA Habit & Schedule Experimentation (`Plan → Do → Check → Act` instead of guessing) | PDCA Cycle | ADAPT | HabitsView & WeeklyReview ("Change one thing & test") |
| Cynefin Triage (`Clear / Complicated / Complex / Chaotic`) | Cynefin Framework | ADAPT | TaskBreakdownModal / Problem-Solving Playbook |

## Final Consolidated Product Evolution (Executed)

| Pillar / Module | Decision & Implementation | Status |
|---|---|---|
| **Notes Independence** | Dedicated `StandaloneNoteModal.tsx`, `NotesView.tsx`, `NotesWorkspace.tsx`, and `store/index.ts` keep notes free of mandatory Body/Mind/Social/Spirit/Money pillars or task statuses, with long-form Markdown + checklists | IMPLEMENTED |
| **Note-Specific Mind Maps** | `noteMindMapStore.ts` + `HyperMindMapView.tsx` isolate each note's mind map by `noteId` without overwriting note bodies; opening a note's Mind Map block opens that note's exact map | IMPLEMENTED |
| **Mind Map Depth Hierarchy** | Depth-differentiated node surfaces (`hexToRgba` fills, left borders, typography scale) + tapered Bezier connectors by level | IMPLEMENTED |
| **Task Matrix Tree Hierarchy** | `matrixHierarchy.ts` + `QuadrantCard.tsx` render expandable parent → child task trees and `subtasksList` with indentation, connector rails, and rollup counts | IMPLEMENTED |
| **LeetCode-Inspired Skills Arena** | `SkillsPracticeArena.tsx` + `skillsPractice.ts` + `FlashcardsStudyTab.tsx` deliver difficulty tiers (`Easy / Medium / Hard`), track/status filtering, mastery telemetry, and real store XP logging | IMPLEMENTED |
| **Prahari 3D Dimensional System** | `index.css` + `MetricCard.tsx` apply 5-layer surface stepping, top specular bevels (`--surface-specular`), directional depth shadows across all 3 themes, and subtle canvas radial depth | IMPLEMENTED |




