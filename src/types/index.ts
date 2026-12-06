import type { PillarId, QuadrantId, NoteColorId } from '../theme/tokens';
export type { PillarId, QuadrantId, NoteColorId };

export type ItemType = 'task' | 'note' | 'project' | 'goal' | 'habit' | 'idea' | 'knowledge' | 'reference' | 'principle' | 'reminder' | 'question' | 'journal';
export type TaskStatus = 'todo' | 'doing' | 'done' | 'waiting' | 'dropped' | 'archived';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type PriorityLevel = 'critical' | 'high' | 'normal' | 'low';

export interface Item {
  id: string;
  type: ItemType;
  title: string;       // Used for text or title
  body?: string;       // For notes or details
  pillar?: PillarId;
  domainId?: string;
  tags?: string[];
  links?: string[];
  isPrivate?: boolean;
  color?: NoteColorId;
  pinned?: boolean;
  isFavorite?: boolean;
  notebookId?: string;
  
  // Phase 5 specific
  cleanedTitle?: string;
  cleanedBody?: string;
  rawBody?: string;
  splitFromId?: string;
  isArchived?: boolean;
  isPriority?: boolean;
  priority?: PriorityLevel;

  // Task specific
  quadrant?: QuadrantId;
  difficulty?: Difficulty;
  estMinutes?: number;
  deadline?: number;
  status?: TaskStatus;
  completedAt?: number;
  delegatedTo?: string;
  goalId?: string;
  projectId?: string;
  parentId?: string;
  
  // Note specific
  category?: string;
  thumbnailUrl?: string;
  hasAudio?: boolean;
  audioDuration?: string;
  isLocked?: boolean;
  drawingData?: string;
  authorName?: string;
  authorAvatar?: string;
  checklists?: Array<{ id: string; text: string; done: boolean; section?: string }>;
  quoteAuthor?: string;
  quoteDoodle?: boolean;
  
  // Productivity Extensions (Flow, Habits, Energy, Time-Blocking)
  scheduledStart?: string; // HH:mm format e.g. "09:30"
  resistanceReason?: 'ambiguity' | 'dread' | 'scale' | 'dependency';
  microStarter?: string;
  subtasksList?: Array<{ id: string; title: string; done: boolean; estMinutes?: number }>;
  habitAnchor?: string;
  habitHistory?: Record<string, boolean>; // YYYY-MM-DD -> boolean
  habitStreak?: number;
  elasticMinimum?: string; // 2-minute emergency baseline e.g. "Read 1 page"
  elasticDays?: Record<string, boolean>; // YYYY-MM-DD -> boolean (saved via emergency minimum)
  targetDate?: number; // Target completion date for Goals
  isMvpPruned?: boolean;
  energyRating?: number; // 1-5 scale
  moodSentiment?: 'great' | 'good' | 'neutral' | 'tired' | 'stressed';
  postponedCount?: number;
  actualMinutes?: number; // Actual elapsed minutes recorded from Flow Cockpit
  estimationMultiplier?: number; // actualMinutes / estMinutes calibration ratio
  
  // System
  createdAt: number;
  updatedAt: number;
  deletedAt?: number; // For trash
  importBatchId?: string;
  breakdownBatchId?: string;
  aiReviewed?: boolean;
  rawText?: string;
  importSource?: string;
}

export interface EnergyPulseEntry {
  id: string;
  date: string; // YYYY-MM-DD
  energy: number; // 1-5
  mood: 'great' | 'good' | 'neutral' | 'tired' | 'stressed';
  note?: string;
  createdAt: number;
}

export interface TimeBlock {
  id: string;
  taskId?: string;
  title: string;
  startTime: string; // HH:mm
  durationMinutes: number;
  pillar?: PillarId;
  quadrant?: QuadrantId;
}

export interface Snapshot {
  id: string; // matches importBatchId
  timestamp: number;
  items: Item[]; // Phase 5 backup uses this
}

export interface OutboxEntry {
  id?: number;
  action: 'put' | 'delete';
  payload: any;
  createdAt: number;
}

// Keep legacy Task/Note types for compatibility during refactor, but transition to Item
export type Task = Item;
export type Note = Item;

export interface MindMapNode {
  id: string;
  text: string;
  expanded: boolean;
  children: MindMapNode[];
}

export interface User {
  name: string;
  email: string;
  role?: string;
}

export type ThemeMode = 'green-dark' | 'full-dark' | 'light';

export interface ThemeConfig {
  id: ThemeMode;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  accentColor: string;
  canvasBg: string;
  cardBg: string;
}

export const THEME_MODES: ThemeConfig[] = [
  {
    id: 'green-dark',
    name: 'Green Dark (Forest)',
    shortName: 'Green Dark',
    icon: '🌲',
    description: 'Sankalp signature executive nature forest slate with calming emerald radiance',
    accentColor: '#2E7D5B',
    canvasBg: '#101510',
    cardBg: '#181F19',
  },
  {
    id: 'full-dark',
    name: 'Full Dark (Charcoal)',
    shortName: 'Full Dark',
    icon: '🌑',
    description: 'Notion & Google Keep inspired neutral charcoal and graphite surfaces for comfortable focus',
    accentColor: '#337A5B',
    canvasBg: '#202124',
    cardBg: '#292A2D',
  },
  {
    id: 'light',
    name: 'Full Light (Daylight)',
    shortName: 'Full Light',
    icon: '☀️',
    description: 'Crisp porcelain daylight canvas with high-contrast executive typography',
    accentColor: '#0F172A',
    canvasBg: '#F8FAFC',
    cardBg: '#FFFFFF',
  },
];

