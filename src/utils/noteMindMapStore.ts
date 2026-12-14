import type { Item } from '../types';

export interface MindMapNodeData {
  id: string;
  text: string;
  isCollapsed?: boolean;
  color?: string;
  notes?: string;
  children?: MindMapNodeData[];
  icon?: string;
  noteId?: string;
  tags?: string[];
  arrowLabel?: string;
  pillar?: string;
  status?: 'todo' | 'in-progress' | 'done';
  parentId?: string;
}

export interface NoteMindMapSummary {
  exists: boolean;
  noteId: string;
  rootText: string;
  nodeCount: number;
  branchCount: number;
  previewBranches: string[];
  updatedAt?: number;
}

interface StoredNoteMindMapRecord {
  noteId: string;
  updatedAt: number;
  data: MindMapNodeData;
}

const NOTE_MINDMAPS_STORAGE_KEY = 'sankalp_note_mindmaps_v1';
export const ACTIVE_MINDMAP_NOTE_STORAGE_KEY = 'sankalp_active_mindmap_note_id';

function isValidNode(node: unknown): node is MindMapNodeData {
  return Boolean(
    node &&
    typeof node === 'object' &&
    typeof (node as MindMapNodeData).id === 'string' &&
    typeof (node as MindMapNodeData).text === 'string'
  );
}

function readRegistry(): Record<string, StoredNoteMindMapRecord> {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(NOTE_MINDMAPS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, StoredNoteMindMapRecord>;
  } catch {
    return {};
  }
}

function writeRegistry(registry: Record<string, StoredNoteMindMapRecord>): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(NOTE_MINDMAPS_STORAGE_KEY, JSON.stringify(registry));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function countMindMapNodes(node: MindMapNodeData): number {
  let count = 1;
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      count += countMindMapNodes(child);
    }
  }
  return count;
}

/**
 * Extracts initial branch seeds from a long-form note without ever modifying the note itself.
 * Used only once when creating a brand-new mind map for a note that doesn't have one yet.
 */
export function buildInitialNoteMindMap(
  note: Pick<Item, 'id' | 'title' | 'body'>
): MindMapNodeData {
  const safeTitle = (note.title || '').trim() || 'Untitled Note Map';
  const body = note.body || '';
  const lines = body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const branchColors = ['#2E7D5B', '#0EA5E9', '#8B5CF6', '#F59E0B', '#EC4899'];

  interface TempBranch {
    heading: string;
    points: string[];
  }

  const structured: TempBranch[] = [];
  let currentBranch: TempBranch | null = null;

  for (const line of lines) {
    const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      if (currentBranch) structured.push(currentBranch);
      currentBranch = { heading: headingMatch[1].trim().slice(0, 72), points: [] };
      continue;
    }

    const bulletMatch = line.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (bulletMatch) {
      const pointText = bulletMatch[1].trim().slice(0, 80);
      if (currentBranch) {
        if (currentBranch.points.length < 4) currentBranch.points.push(pointText);
      } else if (structured.length < 5) {
        structured.push({ heading: pointText, points: [] });
      }
    }
  }

  if (currentBranch) {
    structured.push(currentBranch);
  }

  const children: MindMapNodeData[] =
    structured.length > 0
      ? structured.slice(0, 6).map((branch, idx) => ({
          id: `nm-${note.id}-b-${idx + 1}`,
          text: branch.heading,
          noteId: note.id,
          color: branchColors[idx % branchColors.length],
          children: branch.points.map((pt, pIdx) => ({
            id: `nm-${note.id}-b-${idx + 1}-c-${pIdx + 1}`,
            text: pt,
            noteId: note.id,
            color: branchColors[idx % branchColors.length],
            children: [],
          })),
        }))
      : [
          {
            id: `nm-${note.id}-b-1`,
            text: 'Core Concept',
            noteId: note.id,
            color: branchColors[0],
            children: [],
          },
          {
            id: `nm-${note.id}-b-2`,
            text: 'Key Takeaways',
            noteId: note.id,
            color: branchColors[1],
            children: [],
          },
          {
            id: `nm-${note.id}-b-3`,
            text: 'Open Questions',
            noteId: note.id,
            color: branchColors[2],
            children: [],
          },
        ];

  return {
    id: `nm-root-${note.id}`,
    text: safeTitle.slice(0, 80),
    noteId: note.id,
    color: '#2E7D5B',
    children,
  };
}

export function getNoteMindMap(noteId: string): MindMapNodeData | null {
  if (!noteId) return null;
  const registry = readRegistry();
  const record = registry[noteId];
  if (!record || !isValidNode(record.data)) return null;
  return record.data;
}

export function saveNoteMindMap(noteId: string, data: MindMapNodeData): void {
  if (!noteId) return;
  const registry = readRegistry();
  registry[noteId] = {
    noteId,
    updatedAt: Date.now(),
    data: { ...data, noteId },
  };
  writeRegistry(registry);
}

export function createMindMapForNote(
  note: Pick<Item, 'id' | 'title' | 'body'>
): MindMapNodeData {
  const existing = getNoteMindMap(note.id);
  if (existing) return existing;
  const created = buildInitialNoteMindMap(note);
  saveNoteMindMap(note.id, created);
  return created;
}

export function deleteNoteMindMap(noteId: string): void {
  if (!noteId) return;
  const registry = readRegistry();
  if (noteId in registry) {
    delete registry[noteId];
    writeRegistry(registry);
  }
}

export function getNoteMindMapSummary(noteId: string): NoteMindMapSummary {
  const registry = readRegistry();
  const record = registry[noteId];
  if (!record || !isValidNode(record.data)) {
    return {
      exists: false,
      noteId,
      rootText: '',
      nodeCount: 0,
      branchCount: 0,
      previewBranches: [],
    };
  }
  const branches = Array.isArray(record.data.children) ? record.data.children : [];
  return {
    exists: true,
    noteId,
    rootText: record.data.text,
    nodeCount: countMindMapNodes(record.data),
    branchCount: branches.length,
    previewBranches: branches.slice(0, 3).map((b) => b.text),
    updatedAt: record.updatedAt,
  };
}

export function listAllNoteMindMapSummaries(): NoteMindMapSummary[] {
  const registry = readRegistry();
  return Object.keys(registry)
    .map((id) => getNoteMindMapSummary(id))
    .filter((s) => s.exists)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function setActiveMindMapNoteId(noteId: string | null): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    if (noteId) {
      localStorage.setItem(ACTIVE_MINDMAP_NOTE_STORAGE_KEY, noteId);
    } else {
      localStorage.removeItem(ACTIVE_MINDMAP_NOTE_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function getActiveMindMapNoteId(): string | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(ACTIVE_MINDMAP_NOTE_STORAGE_KEY);
  } catch {
    return null;
  }
}
