# SANKALP: SYSTEM ARCHITECTURE & ENGINEERING SPECIFICATION

---

## 1. The 5 Architectural Tiers

Sankalp is designed around the **Local-First Software Manifesto** and high-velocity concurrent execution.

```mermaid
flowchart TD
    subgraph L1 [Layer 1: Presentation & Interaction]
        UI["React 19.2 + Tailwind CSS v4"]
        Dnd["@dnd-kit Drag & Drop"]
        D3["D3.js Force & Halos"]
        Audio["Web Audio API (40Hz Gamma)"]
    end

    subgraph L2 [Layer 2: Reactive State Management]
        Zustand["Zustand 5.0 State Store (`useStore`)"]
        Selectors["Memoized Selectors (`selectors.ts`)"]
    end

    subgraph L3 [Layer 3: Local-First Sovereign Persistence]
        Dexie["Dexie.js 4.4 (IndexedDB)"]
        Tables["`items`, `store`, `snapshots`, `outbox`, `syncMeta`"]
    end

    subgraph L4 [Layer 4: Transactional Outbox & Sync Kernel]
        Outbox["Outbox Queue (`pushToOutbox`)"]
        SyncEngine["Sync Engine (`syncEngine.ts`)"]
        Conflict["Conflict Resolver (Server Clock Cursor)"]
    end

    subgraph L5 [Layer 5: Optional Cloud Backend]
        Supabase["Supabase Cloud (PostgreSQL)"]
        RLS["Row Level Security Policies"]
    end

    UI --> Zustand
    Dnd --> Zustand
    D3 --> Zustand
    Audio --> UI

    Zustand --> Selectors
    Zustand <--> Dexie
    Dexie --> Tables

    Dexie --> Outbox
    Outbox --> SyncEngine
    SyncEngine --> Conflict
    Conflict -.->|Optimistic TLS WebSocket / REST| Supabase
    Supabase --> RLS
```

---

## 2. Layer-by-Layer Architectural Breakdown

### Layer 1: Presentation & Interaction
* **React 19 Concurrent Primitives:** Utilizes `useMemo`, `useCallback`, and `useRef` for high-frequency operations (such as dragging tasks across quadrants or panning 100+ mind map nodes).
* **Safe Lazy Loading (`safeLazy`):** Wraps dynamic imports in a recovery boundary that detects chunk hash mismatches caused by new production builds and triggers a clean one-time asset reload.
* **Component Primitives:** Standardized on Radix UI (`Dialog`, `Popover`, `DropdownMenu`, `Tabs`, `Slider`) wrapped with custom Tailwind v4 utility styles.
* **Web Audio Synthesis:** Generates client-side binaural beats (40Hz Gamma frequency for intense focus and 10Hz Alpha for flow states) directly through the browser's `AudioContext`.

### Layer 2: Reactive State Engine (Zustand 5.0)
* **Single Source of Truth:** `src/store/index.ts` exposes `useStore`, maintaining items, active user profile, private item visibility, and batch snapshot state.
* **Optimistic Execution:** All CRUD methods (`addItem`, `updateItem`, `trashItem`, `restoreItem`, `hardDeleteItem`) update in-memory state first, allowing immediate UI re-rendering in 0ms.
* **Auto-Purge Invariant:** Every initialization sweeps items where `deletedAt` is older than 30 days and removes them permanently from local storage and remote outbox queues.

### Layer 3: Sovereign Persistence (Dexie.js 4.4 IndexedDB)
* **Zero-Trust Client Isolation:** All notes, wikis, tasks, and drawings are stored client-side in the user's browser sandbox.
* **High-Throughput Indexing:** Indexed on `type`, `pillar`, `quadrant`, `status`, `deletedAt`, `createdAt`, `updatedAt`, `importBatchId`, and multi-entry tag arrays (`*tags`).
* **Database Upgrades & Migrations:** 5 schema versions defined in `src/db/index.ts`. Schema version 5 adds transactional outbox queueing and sync cursors.

### Layer 4: Transactional Outbox & Synchronization Engine
* **Outbox Pattern:** When a write occurs, `pushToOutbox(action, payload)` records the mutation in `db.outbox`.
* **Sync Cursor Pattern:** `syncEngine.ts` tracks `lastSyncTime` from the server timestamp, not the client's local clock. If the device clock drifts by $\pm 1$ day, synchronization still pulls exactly what changed without losing rows.
* **Conflict Resolution:** If both client and server have modified an item, the engine resolves conflicts using Last-Write-Wins (LWW) based on server-verified timestamps. If a collision is unresolved, a snapshot is created in `db.snapshots` before any wiping occurs.
* **Privacy Boundary (`syncPrivate`):** When private sync is toggled off, items marked `isPrivate: true` are completely excluded from outbox queues and never transmitted over the network.

### Layer 5: Optional Cloud Backend (Supabase PostgreSQL)
* **Zero Cloud Lock-in:** The system detects whether `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are provided. If missing, all network requests are suppressed, and the application runs in sovereign local mode.
* **Row-Level Security:** Remote PostgreSQL tables enforce that users can only read, write, or modify records where `auth.uid() = user_id`.

---

## 3. Decision Science & Mathematical Engines

### 1. RICE Prioritization Engine
Calculates relative project ROI objectively:
$$\text{RICE Score} = \frac{\text{Reach} \times \text{Impact} \times \text{Confidence}}{\text{Effort}}$$
* Reach: Total target users or impact cycles.
* Impact: High (3.0), Medium (2.0), Low (1.0), Minimal (0.5).
* Confidence: High (100%), Medium (80%), Low (50%).
* Effort: Person-weeks or estimated work sprints.

### 2. Backward Deadline Planning with Parkinson’s Buffer
To defeat Parkinson’s Law ("work expands to fill the time available for its completion"), the system mandates:
$$\text{Calculated Start Date} = \text{Deadline} - (\text{Estimated Duration} \times 1.25)$$
A mandatory 20–30% safety buffer is automatically injected before the target date.

### 3. Q1 Crisis Overload Ceiling
Cognitive science indicates that holding more than 7 critical emergencies in working memory leads to decision paralysis. Sankalp monitors active tasks in Q1 (Do First). If active Q1 count exceeds 7 items, the dashboard triggers visual overload warnings urging the user to delegate or reschedule into Q2.

---

## 4. Visualizations & Second Brain Knowledge Architecture

### D3.js Force-Directed Knowledge Graph
* Dynamic nodes representing Notes, Tasks, and Life Pillars.
* Nodes have luminous halo shaders that expand based on bidirectional backlink connectivity.
* Force simulation parameters:
  - `chargeForce = -240` (prevents node overlap)
  - `linkDistance = 60`
  - `collisionRadius = 24`

### Canvas HyperMindMap
* Generates continuous cubic-bezier spline branches linking core life pillars to sub-initiatives:
  $$B(t) = (1-t)^3 P_0 + 3(1-t)^2 t P_1 + 3(1-t) t^2 P_2 + t^3 P_3$$
* Features child count badges (e.g. `(12)` on Mental, `(8)` on Financial), collapsible tree nodes, and full keyboard navigation (`Tab` for child, `Enter` for sibling, `F2` for rename).

---

## 5. Security & Privacy Guard

1. **Local Privacy Guard:** In `src/utils/importLogic.ts`, regex filters automatically detect and warn against importing sensitive data (credit card numbers, social security numbers, bank routing numbers, passwords, and private API keys).
2. **Zero Analytics & Telemetry Egress:** No third-party trackers (Google Analytics, Mixpanel, Hotjar) are installed. All velocity metrics and XP leveling are computed from local IndexedDB records.
3. **Pre-commit Secret Guard:** `scripts/check-safe.cjs` scans the repository AST for hardcoded credentials before allowing Git commits.
