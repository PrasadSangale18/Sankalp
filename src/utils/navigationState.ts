export type TaskViewMode = 'dashboard' | 'matrix' | 'list' | 'projects' | 'sheet';

export type MobileBottomNavTab = 'home' | 'tasks' | 'focus' | 'notes' | 'more';

export const PATH_TO_SECTION: Record<string, string> = {
  '/': 'tasks',
  '/dashboard': 'tasks',
  '/today': 'tasks',
  '/tasks': 'matrix',
  '/matrix': 'matrix',
  '/todo': 'matrix',
  '/focus': 'focus',
  '/habits': 'habits',
  '/calendar': 'calendar',
  '/study': 'study',
  '/fitness': 'fitness',
  '/challenges': 'challenges',
  '/notes': 'notes',
  '/projects': 'projects',
  '/goals': 'projects',
  '/organizer': 'organizer',
  '/canvas': 'mindmap',
  '/mindmap': 'mindmap',
  '/journal': 'journal',
  '/analytics': 'analytics',
  '/productivity-analytics': 'analytics',
  '/scoreboard': 'analytics',
  '/import': 'import',
  '/review': 'review',
  '/settings': 'settings',
  '/trash': 'trash',
  '/utils': 'utils',
  '/productivity': 'utils',
  '/architecture': 'architecture',
  '/system-architecture': 'architecture',
  '/design-system': 'design-system',
  '/affordances': 'design-system',
  '/home': 'home',
  '/connect': 'connect',
  '/linkedin': 'connect',
  '/fitconnect': 'fitconnect',
};

export const SECTION_TO_PATH: Record<string, string> = {
  home: '/home',
  tasks: '/',
  dashboard: '/',
  today: '/',
  matrix: '/matrix',
  calendar: '/calendar',
  focus: '/focus',
  habits: '/habits',
  study: '/study',
  fitness: '/fitness',
  challenges: '/challenges',
  notes: '/notes',
  projects: '/projects',
  goals: '/projects',
  organizer: '/organizer',
  mindmap: '/canvas',
  journal: '/journal',
  analytics: '/analytics',
  import: '/import',
  review: '/review',
  settings: '/settings',
  trash: '/trash',
  utils: '/productivity',
  architecture: '/architecture',
  'design-system': '/design-system',
  connect: '/connect',
  fitconnect: '/fitconnect',
};

export function resolveSectionAndTaskView(
  targetSection: string,
  currentTaskViewMode: TaskViewMode,
  explicitTaskViewMode?: TaskViewMode
): { activeSection: string; taskViewMode: TaskViewMode } {
  if (explicitTaskViewMode) {
    return {
      activeSection: explicitTaskViewMode === 'matrix' ? 'matrix' : 'tasks',
      taskViewMode: explicitTaskViewMode,
    };
  }
  if (targetSection === 'tasks' || targetSection === 'dashboard' || targetSection === 'today') {
    return { activeSection: 'tasks', taskViewMode: 'dashboard' };
  }
  if (targetSection === 'matrix') {
    return { activeSection: 'matrix', taskViewMode: 'matrix' };
  }
  return { activeSection: targetSection, taskViewMode: currentTaskViewMode };
}

export function getMobileBottomNavActiveTab(
  activeSection: string,
  taskViewMode: TaskViewMode,
  showMobileMoreSheet = false
): MobileBottomNavTab {
  if (showMobileMoreSheet) return 'more';
  if (activeSection === 'focus') return 'focus';
  if (activeSection === 'notes') return 'notes';
  if (activeSection === 'matrix') return 'tasks';
  if (activeSection === 'tasks' || activeSection === 'dashboard' || activeSection === 'today') {
    return taskViewMode === 'dashboard' ? 'home' : 'tasks';
  }
  return 'more';
}
