import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from './store';
import { lazy, Suspense } from 'react';
import { SankalpLoadingFallback } from './components/common/SankalpLoadingFallback';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Primary eagerly-loaded modules (critical dashboard path)
import { Dashboard } from './components/Dashboard';
import { TaskModal } from './components/TaskModal';
import { ListView, TrashView } from './components/Views';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { soundEngine } from './utils/soundEngine';
import { hasSupabase, signOutSession } from './utils/supabaseClient';
import { logSecurityEvent } from './utils/securityAudit';

// Safe lazy loading wrapper that auto-reloads once if a production deployment updated chunk hashes
function safeLazy<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(() =>
    factory().catch((error) => {
      console.warn('Lazy chunk load failed, retrying once with fresh assets...', error);
      const key = 'sankalp_chunk_retry';
      if (typeof window !== 'undefined' && !sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, 'true');
        window.location.reload();
      }
      throw error;
    })
  );
}

// Secondary workspaces & tools loaded on demand via code-splitting
const NotesView = safeLazy(() => import('./components/NotesView').then(m => ({ default: m.NotesView })));
const MindMap = safeLazy(() => import('./components/MindMap').then(m => ({ default: m.MindMap })));
const HabitsView = safeLazy(() => import('./components/habits/HabitsView').then(m => ({ default: m.HabitsView })));
const ImportView = safeLazy(() => import('./components/ImportView').then(m => ({ default: m.ImportView })));
const SettingsView = safeLazy(() => import('./components/SettingsView').then(m => ({ default: m.SettingsView })));
const ProjectsView = safeLazy(() => import('./components/ProjectsView').then(m => ({ default: m.ProjectsView })));
const SmartOrganizer = safeLazy(() => import('./components/SmartOrganizer').then(m => ({ default: m.SmartOrganizer })));
const WeeklyReview = safeLazy(() => import('./components/WeeklyReview').then(m => ({ default: m.WeeklyReview })));
const LoginScreen = safeLazy(() => import('./components/LoginScreen').then(m => ({ default: m.LoginScreen })));
const DayTimeline = safeLazy(() => import('./components/productivity/DayTimeline').then(m => ({ default: m.DayTimeline })));
const ProductivityUtilsView = safeLazy(() => import('./components/productivity/ProductivityUtilsView').then(m => ({ default: m.ProductivityUtilsView })));
const SystemArchitectureView = safeLazy(() => import('./components/SystemArchitectureView').then(m => ({ default: m.SystemArchitectureView })));
const AffordanceButtonShowcase = safeLazy(() => import('./components/ui/AffordanceButtonShowcase').then(m => ({ default: m.AffordanceButtonShowcase })));
const GrowthHubView = safeLazy(() => import('./components/growth/GrowthHubView').then(m => ({ default: m.GrowthHubView })));
const ProductivityAnalyticsView = safeLazy(() => import('./components/ProductivityAnalyticsView').then(m => ({ default: m.ProductivityAnalyticsView })));
const DataSheetView = safeLazy(() => import('./components/views/DataSheetView').then(m => ({ default: m.DataSheetView })));
const HomeView = safeLazy(() => import('./components/HomeView').then(m => ({ default: m.HomeView })));
const SankalpConnectView = safeLazy(() => import('./components/connect/SankalpConnectView').then(m => ({ default: m.SankalpConnectView })));

// On-demand Modals & Slide-out Panels (deferred until invoked)
const CommandPalette = safeLazy(() => import('./components/CommandPalette').then(m => ({ default: m.CommandPalette })));
const ExportModal = safeLazy(() => import('./components/ExportModal').then(m => ({ default: m.ExportModal })));
const PromptWiseModal = safeLazy(() => import('./components/PromptWiseModal').then(m => ({ default: m.PromptWiseModal })));
const FlowCockpitModal = safeLazy(() => import('./components/focus/FlowCockpitModal').then(m => ({ default: m.FlowCockpitModal })));
const FloatingFocusTimer = safeLazy(() => import('./components/focus/FloatingFocusTimer').then(m => ({ default: m.FloatingFocusTimer })));
import { useFocusTimerOptional } from './contexts/FocusTimerContext';
const EveningChronicleModal = safeLazy(() => import('./components/productivity/EveningChronicleModal').then(m => ({ default: m.EveningChronicleModal })));
const ProcrastinationLabModal = safeLazy(() => import('./components/canvas/ProcrastinationLabModal').then(m => ({ default: m.ProcrastinationLabModal })));
const MobileQuickActionSheet = safeLazy(() => import('./components/mobile/MobileQuickActionSheet').then(m => ({ default: m.MobileQuickActionSheet })));
const MobileMoreSheet = safeLazy(() => import('./components/mobile/MobileMoreSheet').then(m => ({ default: m.MobileMoreSheet })));
const JournalView = safeLazy(() => import('./components/views/JournalView').then(m => ({ default: m.JournalView })));

import { FONT_URL } from './theme/tokens';
import { HUB_TOOL_COUNT } from './components/productivity/productivityMethodsData';
import type { PillarId } from './theme/tokens';
import type { Item, ItemType } from './types';
import type { ThemeMode } from './types/theme';
import { applyThemeToDocument, getStoredTheme, persistTheme } from './theme/themePersistence';
import { 
  Plus, 
  Sparkles,
  CheckSquare,
  BookOpen,
  Settings,
  X,
  CalendarCheck,
  Download,
  Trash2,
  Clock,
  Wrench,
  Grid3X3,
  ListTodo,
  FolderKanban,
  Flame,
  Table,
  LayoutDashboard
} from 'lucide-react';
import './App.css';

const PATH_TO_SECTION: Record<string, string> = {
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

const SECTION_TO_PATH: Record<string, string> = {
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

const SECTION_TITLES: Record<string, string> = {
  home: 'Home',
  tasks: 'Dashboard',
  dashboard: 'Dashboard',
  today: 'Dashboard',
  matrix: 'Eisenhower Matrix',
  calendar: 'Schedule & Routine',
  focus: 'Deep Work (25m)',
  habits: 'Habits & Streaks',
  study: 'Study & Flashcards',
  fitness: 'Fitness & Looksmax',
  challenges: '21-Day Discipline',
  notes: 'Notes & Journal',
  projects: 'Projects',
  goals: 'Goals',
  organizer: 'Smart Organizer',
  mindmap: 'Mind Map',
  journal: 'Daily Journal',
  import: 'CSV Bulk Import',
  review: 'Weekly Operating Review',
  settings: 'Settings',
  trash: 'Trash & Archive',
  utils: 'Productivity Hub',
  architecture: 'System Architecture',
  analytics: 'Productivity Analytics',
  'design-system': 'Design System',
  connect: 'Sankalp Connect',
  fitconnect: 'FitConnect (Fitness)',
};

const getNormalizedPath = (rawPath: string): string => {
  let p = rawPath.replace(/\/+$/, '') || '/';
  const base = (import.meta.env.BASE_URL || '').replace(/\/+$/, '');
  if (base && base !== '/' && p.startsWith(base)) {
    p = p.slice(base.length) || '/';
  }
  if (p.startsWith('/Sankalp')) {
    p = p.slice(8) || '/';
  }
  return p;
};

const getTargetPath = (sec: string): string => {
  const relPath = SECTION_TO_PATH[sec] || '/';
  const base = (import.meta.env.BASE_URL || '').replace(/\/+$/, '');
  if (base && base !== '/') {
    return relPath === '/' ? `${base}/` : `${base}${relPath}`;
  }
  return relPath;
};

const getInitialSection = (): string => {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (hash && (SECTION_TITLES[hash] || PATH_TO_SECTION[hash])) {
      return hash;
    }
    const norm = getNormalizedPath(window.location.pathname);
    if (PATH_TO_SECTION[norm]) {
      return PATH_TO_SECTION[norm];
    }
  }
  return 'tasks';
};

export default function App() {
  const { isLoaded, init, user, setUser, addItem, updateItem } = useStore();

  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile drawer state
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sankalp_sidebar_pinned_v4');
      if (saved !== null) return saved === 'true';
      return false; // Default to Prahari executive standard: expansive full-width with proximity slide-over
    }
    return false;
  });

  const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setIsHovered(prev => {
      if (!prev) {
        soundEngine.playClick('subtle');
      }
      return true;
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 300);
  }, []);

  const togglePin = useCallback(() => {
    setIsPinned(prev => {
      const next = !prev;
      try {
        localStorage.setItem('sankalp_sidebar_pinned_v4', String(next));
      } catch {}
      soundEngine.playClick(next ? 'sharp' : 'default');
      return next;
    });
  }, []);

  // Desktop visibility shows when pinned OR when hovered / proximity triggered
  const isDesktopVisible = isPinned || isHovered;

  // Automated Slide-Over on Mouse Proximity (Prahari standard: slides over when cursor gets closer)
  useEffect(() => {
    if (isPinned) return;

    let wasNear = false;
    const handleMouseMove = (e: MouseEvent) => {
      // Proximity detection zone:
      // 1. Within 48px of the left edge of the screen
      // 2. Approaching top-left slide button (x <= 150px and y <= 85px)
      const isNear = e.clientX <= 48 || (e.clientX <= 150 && e.clientY <= 85);

      if (isNear) {
        if (!wasNear) {
          wasNear = true;
          handleMouseEnter();
        }
      } else {
        // If cursor moves beyond open drawer width (> 230px), slide back out smoothly
        if (wasNear && e.clientX > 230) {
          wasNear = false;
          handleMouseLeave();
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isPinned, handleMouseEnter, handleMouseLeave]);

  // Mobile Touch Edge Slide-Over (Swipe from left edge automatically slides drawer over)
  useEffect(() => {
    if (!isMobile) return;

    let startX = 0;
    let startY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (touch.clientX <= 35) {
        startX = touch.clientX;
        startY = touch.clientY;
      } else {
        startX = 0;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (startX === 0 || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const deltaX = touch.clientX - startX;
      const deltaY = Math.abs(touch.clientY - startY);

      if (deltaX > 45 && deltaY < 45) {
        setSidebarOpen(true);
        soundEngine.playClick('subtle');
        startX = 0;
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isMobile]);

  const [activeSection, setActiveSectionState] = useState<string>(getInitialSection);

  const setActiveSection = useCallback((sec: string) => {
    setActiveSectionState(sec);
    if (typeof window !== 'undefined') {
      const targetPath = getTargetPath(sec);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ section: sec }, '', targetPath);
      }
    }
  }, []);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const norm = getNormalizedPath(window.location.pathname);
      const sec = PATH_TO_SECTION[norm] || e.state?.section || 'tasks';
      setActiveSectionState(sec);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (activeSection === 'tasks' || activeSection === 'dashboard') {
      document.title = 'Sankalp';
    } else {
      const pageTitle = SECTION_TITLES[activeSection] || 'Dashboard';
      document.title = `${pageTitle} · Sankalp`;
    }
  }, [activeSection]);
  const [taskViewMode, setTaskViewMode] = useState<'dashboard' | 'matrix' | 'list' | 'projects' | 'sheet'>(() =>
    getInitialSection() === 'matrix' ? 'matrix' : 'dashboard'
  );
  const [activePillar, setActivePillar] = useState<PillarId | 'all'>("all");
  const [showUtilitiesModal, setShowUtilitiesModal] = useState(false);
  
  const [showFlowModal, setShowFlowModal] = useState(false);
  const [flowFocusTask, setFlowFocusTask] = useState<Item | null>(null);
  const focusTimer = useFocusTimerOptional();
  const [showJournalModal, setShowJournalModal] = useState(false);
  
  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme);

  const [showExportModal, setShowExportModal] = useState(false);
  const [showPromptModal, setShowPromptModal] = useState(false);

  useEffect(() => {
    applyThemeToDocument(theme);
    persistTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'green-dark' ? 'full-dark' : prev === 'full-dark' ? 'light' : 'green-dark');
  };

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMobileActionSheet, setShowMobileActionSheet] = useState(false);
  const [showMobileMoreSheet, setShowMobileMoreSheet] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showProcrastinationLab, setShowProcrastinationLab] = useState(false);
  const [editingTask, setEditingTask] = useState<Item | undefined>(undefined);
  const [taskModalType, setTaskModalType] = useState<ItemType | undefined>(undefined);
  const [taskModalProjectId, setTaskModalProjectId] = useState<string | undefined>(undefined);
  const [taskModalGoalId, setTaskModalGoalId] = useState<string | undefined>(undefined);
  const [newTaskQuadrant, setNewTaskQuadrant] = useState<any>("do");
  const [_captureTarget, setCaptureTarget] = useState<'quadrant'>('quadrant');

  useEffect(() => {
    init();
    
    // Safety fallback: ensure isLoaded never hangs indefinitely
    const safetyTimer = setTimeout(() => {
      if (!useStore.getState().isLoaded) {
        useStore.setState({ isLoaded: true });
      }
    }, 1500);

    const handleSyncPull = () => {
      init();
    };
    window.addEventListener('lifeos-sync-pull', handleSyncPull);

    const link = document.createElement("link");
    link.href = FONT_URL; 
    link.rel = "stylesheet";
    document.head.appendChild(link);
    
    const check = () => {
      const m = window.innerWidth < 768;
      setIsMobile(m);
      if (m) setSidebarOpen(false);
    };
    check();
    window.addEventListener("resize", check);

    return () => {
      clearTimeout(safetyTimer);
      try { document.head.removeChild(link); } catch {}
      window.removeEventListener("resize", check);
      window.removeEventListener('lifeos-sync-pull', handleSyncPull);
    };
  }, [init]);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        togglePin();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
        return;
      }

      if ((e.key.toLowerCase() === 'c' || e.key.toLowerCase() === 'q') && !e.ctrlKey && !e.metaKey) {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || (document.activeElement as HTMLElement)?.isContentEditable;
        if (isInput) return;
        
        e.preventDefault();
        setEditingTask(undefined);
        setCaptureTarget('quadrant');
        setNewTaskQuadrant('do');
        setShowTaskModal(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);

    return () => { 
      window.removeEventListener('keydown', handleGlobalKey);
    };
  }, [togglePin]);

  const items = useStore(s => s.items);

  // Metrics
  const pt = useMemo(() => items.filter(t => t.type === 'task' && !t.deletedAt), [items]);
  const doneTasks = useMemo(() => pt.filter(t => t.status === 'done').length, [pt]);
  
  const activeFocusCount = useMemo(() => {
    return items.filter(i => i.type === 'task' && i.quadrant === 'do' && i.status !== 'done' && !i.deletedAt && !i.isArchived).length;
  }, [items]);

  const totalNotesCount = useMemo(() => {
    return items.filter(t => (t.type === 'note' || t.type === 'idea' || t.type === 'knowledge' || t.type === 'journal') && !t.deletedAt && !t.isArchived).length;
  }, [items]);

  if (!isLoaded) {
    return (
      <div style={{ background: "var(--bg-base)", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)", gap: 10, fontFamily: "var(--font-sans)", fontSize: 13, letterSpacing: "0.02em" }}>
        <Sparkles size={16} color="var(--accent-primary)" style={{ animation: "spin 2s linear infinite" }} />
        <span>Initializing Sankalp...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <Suspense fallback={<SankalpLoadingFallback message="Initializing secure workspace..." />}>
        <LoginScreen onSuccess={setUser} />
      </Suspense>
    );
  }

  const handleSignOut = async () => {
    try {
      await signOutSession('local');
    } catch {
      // Ignore network sign-out errors and clear local session anyway
    }
    logSecurityEvent('logout', hasSupabase ? 'cloud_pkce' : 'local_first', user?.email);
    setUser(null);
  };

  const handleSaveTask = (data: Partial<Item>) => {
    if (editingTask) {
      updateItem(editingTask.id, data);
    } else {
      addItem(data as Omit<Item, 'id' | 'createdAt' | 'updatedAt'>);
    }
    setShowTaskModal(false);
  };

  return (
    <div 
      className="flex h-screen bg-[var(--bg-base)] text-[var(--text-primary)] font-sans overflow-hidden relative prahari-matrix-grid"
    >
      {/* Prahari Ambient Signature Warmth */}
      <div className="prahari-ambient-warmth" />

      {/* Dynamic Visual Theme Atmosphere Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {theme === 'green-dark' && (
          <>
            <div className="absolute -top-[15%] left-[10%] w-[55rem] h-[35rem] bg-emerald-900/15 rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute top-[20%] right-[-5%] w-[45rem] h-[45rem] bg-[var(--accent-soft)] rounded-full blur-[150px] pointer-events-none" />
            <div className="absolute -bottom-[10%] left-[25%] w-[50rem] h-[30rem] bg-teal-950/20 rounded-full blur-[140px] pointer-events-none" />
          </>
        )}
        {theme === 'full-dark' && (
          <>
            <div className="absolute -top-[15%] left-[10%] w-[40rem] h-[30rem] bg-white/[0.02] rounded-full blur-[140px] pointer-events-none" />
            <div className="absolute top-[20%] right-[-5%] w-[35rem] h-[35rem] bg-white/[0.015] rounded-full blur-[150px] pointer-events-none" />
          </>
        )}
        {theme === 'light' && (
          <>
            <div className="absolute -top-[12%] left-[4%] w-[48rem] h-[34rem] bg-orange-200/30 rounded-full blur-[130px] pointer-events-none" />
            <div className="absolute -bottom-[10%] right-[-4%] w-[44rem] h-[38rem] bg-violet-200/25 rounded-full blur-[140px] pointer-events-none" />
          </>
        )}
      </div>

      {/* Skip to main content link for keyboard & screen-reader users (WCAG 2.4.1) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-slate-900 focus:text-white dark:focus:bg-white dark:focus:text-slate-900 focus:text-xs focus:font-bold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        Skip to main content
      </a>

      {/* Left Edge & Slide Trigger Proximity Strip (Smooth slide peek when unpinned) */}
      {!isPinned && (
        <div 
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="hidden lg:block fixed left-0 top-0 bottom-0 w-8 z-40 cursor-e-resize"
          title="Hover or approach left edge to slide open navigation"
        />
      )}

      {/* Sankalp Sliding Sidebar */}
      <Sidebar 
        currentTab={activeSection}
        onTabChange={(tab) => {
          if (tab === 'tasks') {
            setTaskViewMode('dashboard');
          } else if (tab === 'matrix') {
            setTaskViewMode('matrix');
          }
          setActiveSection(tab);
          if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setSidebarOpen(false);
          }
        }}
        isMobile={isMobile}
        isOpen={sidebarOpen}
        isDesktopOpen={isDesktopVisible}
        isPinned={isPinned}
        onDesktopToggle={togglePin}
        onClose={() => setSidebarOpen(false)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        notesCount={totalNotesCount}
        completedCount={doneTasks}
        totalCount={pt.length}
        user={user}
        onSignOut={handleSignOut}
        onOpenExport={() => setShowExportModal(true)}
        onOpenPrompt={() => setShowPromptModal(true)}
        onOpenUtilities={() => setShowUtilitiesModal(true)}
      />

      {/* Main Content Area with Dynamic 3-Column Split Offsets */}
      <main 
        id="main-content"
        tabIndex={-1}
        className={`flex-1 flex flex-col h-screen relative overflow-hidden transition-all duration-300 ease-in-out focus:outline-none ${
          isDesktopVisible ? 'lg:pl-[228px]' : 'lg:pl-0'
        }`}
      >
        {/* Scrollable Viewport with Sticky Liquid Glass TopBar */}
        <div
          className={`flex-1 flex flex-col min-h-0 min-w-0 max-w-full relative ${
            activeSection === 'mindmap' ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden'
          }`}
        >
          {/* Top Command Bar with 3-Mode Theme Integration */}
          <TopBar
            currentView={taskViewMode === 'dashboard' ? 'matrix' : taskViewMode}
            onViewChange={(view) => setTaskViewMode(view as any)}
            showViewSwitcher={activeSection === 'tasks' || activeSection === 'matrix'}
            inboxCount={activeFocusCount}
            isDarkMode={theme !== 'light'}
            themeMode={theme}
            onToggleDarkMode={toggleTheme}
            onSetThemeMode={setTheme}
            activePillar={activeSection === 'tasks' ? activePillar : undefined}
            activeSection={activeSection}
            onNavigateSection={(sec) => setActiveSection(sec)}
            onOpenPromptWise={() => setShowPromptModal(true)}
            onQuickCapture={() => {
              setEditingTask(undefined);
              setCaptureTarget('quadrant');
              setNewTaskQuadrant('do');
              setShowTaskModal(true);
            }}
            pageTitle={
              activeSection === "tasks" ? "Dashboard" :
              activeSection === "matrix" ? "Eisenhower Matrix" :
              activeSection === "projects" ? "Projects & Goals" :
              activeSection === "goals" ? "Goals" :
              activeSection === "calendar" ? "Schedule & Routine" :
              activeSection === "focus" ? "Deep Work (25m)" :
              activeSection === "habits" ? "Habits & Streaks" :
              activeSection === "study" ? "Study & Flashcards" :
              activeSection === "fitness" ? "Fitness & Looksmax" :
              activeSection === "challenges" ? "21-Day Discipline" :
              activeSection === "notes" ? "Notes & Journal" :
              activeSection === "organizer" ? "Smart Organizer" :
              activeSection === "mindmap" ? "Mind Map" :
              activeSection === "journal" ? "Daily Journal" :
              activeSection === "import" ? "CSV Bulk Import" :
              activeSection === "review" ? "Weekly Review" :
              activeSection === "settings" ? "Settings" :
              activeSection === "trash" ? "Trash & Archive" :
              activeSection === "utils" ? "Productivity Hub" :
              activeSection === "architecture" ? "System Architecture" :
              activeSection === "analytics" ? "Life Scoreboard" :
              activeSection === "connect" ? "Sankalp Connect" :
              activeSection === "fitconnect" ? "FitConnect (Fitness)" :
              "Dashboard"
            }
            onSearchClick={() => setShowCommandPalette(true)}
            onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
            onDesktopMenuToggle={togglePin}
            onDesktopMouseEnter={handleMouseEnter}
            onDesktopMouseLeave={handleMouseLeave}
            isDesktopOpen={isDesktopVisible}
            isPinned={isPinned}
            isMobile={isMobile}
            onLogoClick={() => setActiveSection('tasks')}
            user={user}
            onSignOut={handleSignOut}
            onOpenSettings={() => setActiveSection('settings')}
            onOpenExport={() => setShowExportModal(true)}
            onOpenPrompt={() => setShowPromptModal(true)}
          />

          {/* Content Body */}
          <div style={{ 
            flex: 1, 
            width: '100%',
            maxWidth: '100%',
            minWidth: 0,
            overflowX: 'hidden',
            padding: isMobile ? 12 : (activeSection === 'mindmap' ? 0 : 20), 
            paddingBottom: isMobile ? (activeSection === 'mindmap' ? 50 : 'calc(140px + env(safe-area-inset-bottom, 0px))') : (activeSection === 'mindmap' ? 0 : 80),
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0
          }}>
          <ErrorBoundary resetKey={activeSection}>
          {activeSection === "mindmap" ? (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Mind Map & Visual Matrix..." />}>
              <MindMap 
                onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }} 
                onNewItem={(pillar) => {
                  setEditingTask(undefined);
                  if (pillar) setActivePillar(pillar);
                  setCaptureTarget('quadrant');
                  setShowTaskModal(true); }}
                onNavigateToNotes={() => setActiveSection('notes')}
              />
            </Suspense>
          ) : (
            <div className="w-full max-w-[1540px] mx-auto px-1 sm:px-4 lg:px-6 flex flex-col flex-1 min-w-0">
          {/* 1. DASHBOARD & TASK WORKSPACES */}
          {(activeSection === "tasks" || activeSection === "dashboard" || activeSection === "today" || activeSection === "matrix") && (
            <>
              {/* Workspace View Switcher */}
              {(!isMobile || (taskViewMode !== 'dashboard' && taskViewMode !== 'matrix')) && (
              <div className="flex items-center justify-between gap-2 mb-3 relative z-10 w-full max-w-full overflow-x-auto no-scrollbar">
                <div
                  role="tablist"
                  aria-label="Task workspace views"
                  className="inline-flex items-center gap-0.5 sm:gap-1 p-1 rounded-xl border relative z-10 select-none w-max max-w-none"
                  style={{
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {[
                    { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Dash', icon: LayoutDashboard },
                    { id: 'matrix', label: 'Matrix', mobileLabel: 'Matrix', icon: Grid3X3 },
                    { id: 'list', label: 'List', mobileLabel: 'List', icon: ListTodo },
                    { id: 'projects', label: 'Projects', mobileLabel: 'Projects', icon: FolderKanban },
                    { id: 'sheet', label: 'Data Sheet (XLS)', mobileLabel: 'Sheet', icon: Table },
                  ].map((v: { id: string; label: string; mobileLabel: string; icon: any; count?: number }) => {
                    const VIcon = v.icon;
                    const isActive = taskViewMode === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={v.label}
                        data-testid={`workspace-tab-${v.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTaskViewMode(v.id as any);
                          if (v.id === 'dashboard') setActiveSection('tasks');
                          else if (v.id === 'matrix') setActiveSection('matrix');
                        }}
                        className="flex items-center gap-1 sm:gap-1.5 px-1.5 min-[360px]:px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-lg text-[10.5px] min-[360px]:text-[11.5px] sm:text-xs font-semibold transition-all cursor-pointer relative z-10 whitespace-nowrap shrink-0"
                        style={{
                          background: isActive ? 'var(--accent-bg)' : 'transparent',
                          color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        }}
                      >
                        <VIcon size={13} className="shrink-0" />
                        <span className="sm:hidden">{v.mobileLabel}</span>
                        <span className="hidden sm:inline">{v.label}</span>
                        {v.count !== undefined && v.count > 0 && (
                          <span
                            className="text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold"
                            style={{
                              background: isActive ? 'var(--accent-primary)' : 'var(--bg-surface-elevated)',
                              color: isActive ? '#ffffff' : 'var(--text-secondary)',
                            }}
                          >
                            {v.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              )}

              <AnimatePresence mode="popLayout" initial={false}>
              {(taskViewMode === 'dashboard' || taskViewMode === 'matrix') && (
                <motion.div 
                  key={taskViewMode}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                >
                  <Dashboard 
                    activePillar={activePillar} 
                    onSelectPillar={(dim) => setActivePillar(dim)}
                    isMobile={isMobile} 
                    onAddTaskClick={(q) => { setEditingTask(undefined); setCaptureTarget('quadrant'); setNewTaskQuadrant(q); setShowTaskModal(true); }}
                    onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }}
                    onNavigateSection={(sec: string) => {
                      if (sec === 'matrix') setTaskViewMode('matrix');
                      else if (sec === 'tasks') setTaskViewMode('dashboard');
                      setActiveSection(sec);
                    }}
                    onViewChange={(v: any) => {
                      setTaskViewMode(v);
                      if (v === 'matrix') setActiveSection('matrix');
                      else if (v === 'dashboard') setActiveSection('tasks');
                    }}
                    initialTab={taskViewMode === 'matrix' ? 'matrix' : 'life-overview'}
                    standaloneMatrix={taskViewMode === 'matrix'}
                    onNavigateToUtils={(utilId) => {
                      if (utilId && typeof window !== 'undefined') {
                        const url = new URL(window.location.href);
                        url.searchParams.set('util', utilId);
                        window.history.pushState({}, '', url.toString());
                      }
                      setActiveSection('utils');
                    }}
                  />
                </motion.div>
              )}

              {taskViewMode === 'list' && (
                <motion.div
                  key="list"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                >
                  <ListView 
                    onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }}
                    onBackToMatrix={() => setTaskViewMode('matrix')}
                  />
                </motion.div>
              )}

              {taskViewMode === 'projects' && (
                <motion.div
                  key="projects"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                >
                  <Suspense fallback={<SankalpLoadingFallback message="Loading Projects Workspace..." />}>
                    <ProjectsView 
                      onEditTask={(task) => { 
                        setEditingTask(task); 
                        setTaskModalType(task.type);
                        setTaskModalProjectId(task.projectId);
                        setTaskModalGoalId(task.goalId);
                        setShowTaskModal(true); 
                      }}
                      onNewGoal={() => {
                        setEditingTask(undefined);
                        setTaskModalType('goal');
                        setTaskModalProjectId(undefined);
                        setTaskModalGoalId(undefined);
                        setCaptureTarget('quadrant');
                        setShowTaskModal(true);
                      }}
                      onNewProject={(goalId) => {
                        setEditingTask(undefined);
                        setTaskModalType('project');
                        setTaskModalProjectId(undefined);
                        setTaskModalGoalId(goalId);
                        setCaptureTarget('quadrant');
                        setShowTaskModal(true);
                      }}
                      onNewTaskInProject={(projId, pil) => {
                        setEditingTask(undefined);
                        setTaskModalType('task');
                        setTaskModalProjectId(projId);
                        setTaskModalGoalId(undefined);
                        if (pil) setActivePillar(pil as PillarId);
                        setCaptureTarget('quadrant');
                        setShowTaskModal(true);
                      }}
                      onBackToMatrix={() => setTaskViewMode('matrix')}
                    />
                  </Suspense>
                </motion.div>
              )}

              {taskViewMode === 'sheet' && (
                <motion.div
                  key="sheet"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                >
                  <Suspense fallback={<SankalpLoadingFallback message="Loading Data Sheet..." />}>
                    <DataSheetView 
                      onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }} 
                      onBackToMatrix={() => setTaskViewMode('matrix')}
                    />
                  </Suspense>
                </motion.div>
              )}
            </AnimatePresence>
            </>
          )}

          {/* 2. NOTES FOR THOUGHT WORKSPACE */}
          {activeSection === "notes" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Second Brain..." />}>
              <NotesView 
                onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }} 
                onNavigateToMindMap={() => setActiveSection("mindmap")}
              />
            </Suspense>
          )}

          {/* 4. SMART ORGANIZER WORKSPACE */}
          {activeSection === "organizer" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Smart Organizer..." />}>
              <SmartOrganizer />
            </Suspense>
          )}

          {/* 5. ATOMIC HABITS & ROUTINES WORKSPACE */}
          {activeSection === "habits" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Habits & Routines..." />}>
              <HabitsView />
            </Suspense>
          )}

          {/* 5B. STUDY, FLASHCARDS, FITNESS, LOOKSMAXXING & 21-DAY CHALLENGES */}
          {(activeSection === "study" || activeSection === "fitness" || activeSection === "challenges") && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Training & Growth Hub..." />}>
              <GrowthHubView
                key={activeSection}
                initialTab={activeSection === 'fitness' ? 'fitness' : activeSection === 'challenges' ? 'challenges' : 'study'}
              />
            </Suspense>
          )}

          {/* 5C. SANKALP CONNECT (CAREER LINKEDIN & FITCONNECT FITNESS LINKEDIN) */}
          {(activeSection === "connect" || activeSection === "fitconnect") && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Sankalp Connect..." />}>
              <SankalpConnectView
                key={activeSection}
                initialMode={activeSection === 'fitconnect' ? 'fitness' : 'career'}
              />
            </Suspense>
          )}

          {/* 6. FOCUS TIMER & CIRCADIAN CALENDAR SCHEDULE */}
          {(activeSection === "focus" || activeSection === "calendar") && (
            <div className="w-full py-4 space-y-6">
              {/* Top: Deep Work Flow Cockpit Card (Full hero on Focus; compact launcher on Schedule) */}
              {activeSection === "focus" ? (
                <div className="rounded-3xl p-8 bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)] text-center space-y-5">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto shadow-inner">
                    <Clock size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-[var(--text-primary)]">Deep Work Flow Cockpit</h2>
                    <p className="text-xs md:text-sm text-[var(--text-secondary)] max-w-md mx-auto mt-1 font-medium">
                      Binaural audio synthesis (40Hz gamma / 10Hz alpha), 25-minute Pomodoro focus blocks, and distraction parking.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--bg-base)] border border-[var(--border-default)] max-w-md mx-auto text-left space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between text-[var(--text-primary)] font-bold gap-x-3 gap-y-1">
                      <span className="shrink-0">Active Focus Candidate:</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400 truncate">{pt.find(t => t.quadrant === 'do' && t.status !== 'done')?.title || pt.find(t => t.status !== 'done')?.title || 'Pick a task from the matrix'}</span>
                    </div>
                    <div className="flex items-center justify-between text-[var(--text-secondary)] font-medium">
                      <span>Estimated Duration:</span>
                      <span className="font-mono">{pt.find(t => t.quadrant === 'do' && t.status !== 'done')?.estMinutes || pt.find(t => t.status !== 'done')?.estMinutes || 25} minutes</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setFlowFocusTask(pt.find(t => t.quadrant === 'do' && t.status !== 'done') || pt.find(t => t.status !== 'done') || null);
                      setShowFlowModal(true);
                    }}
                    className="px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-[0_4px_20px_rgba(79,70,229,0.35)] cursor-pointer active:scale-95 transition-all"
                  >
                    Launch Flow Session Now
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl px-4 py-3 bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
                      <Clock size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text-primary)]">24-Hour Circadian Schedule</div>
                      <div className="text-xs text-[var(--text-secondary)] truncate">Time-block your day around peak energy windows</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFlowFocusTask(pt.find(t => t.quadrant === 'do' && t.status !== 'done') || pt.find(t => t.status !== 'done') || null);
                      setShowFlowModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer active:scale-95 transition-all whitespace-nowrap"
                  >
                    Launch 25m Focus
                  </button>
                </div>
              )}

              {/* Bottom: Calendar & Circadian Time Blocking (Integrated into Focus Timer) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">Calendar & Circadian Time Blocking</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Interactive 24h schedule calibrated to human energy rhythms</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(undefined);
                      setCaptureTarget('quadrant');
                      setShowTaskModal(true);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    + Schedule Task
                  </button>
                </div>
                <Suspense fallback={<SankalpLoadingFallback message="Loading Circadian Timeline..." />}>
                  <DayTimeline 
                    tasks={pt}
                    onStartFocus={(task) => {
                      setFlowFocusTask(task);
                      setShowFlowModal(true);
                    }}
                    onEditTask={(task) => {
                      setEditingTask(task);
                      setShowTaskModal(true);
                    }}
                  />
                </Suspense>
              </div>
            </div>
          )}

          {/* 8. DAILY JOURNAL & EVENING CHRONICLE */}
          {activeSection === "journal" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Daily Journal & Reflections..." />}>
              <JournalView 
                onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }}
                onOpenEveningChronicle={() => setShowJournalModal(true)}
              />
            </Suspense>
          )}

          {/* 9. PROJECTS & GOALS HIERARCHY WORKSPACE */}
          {(activeSection === "projects" || activeSection === "goals") && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Projects & Goals..." />}>
              <ProjectsView 
                onEditTask={(task) => { 
                  setEditingTask(task); 
                  setTaskModalType(task.type);
                  setTaskModalProjectId(task.projectId);
                  setTaskModalGoalId(task.goalId);
                  setShowTaskModal(true); 
                }}
                onNewGoal={() => {
                  setEditingTask(undefined);
                  setTaskModalType('goal');
                  setTaskModalProjectId(undefined);
                  setTaskModalGoalId(undefined);
                  setCaptureTarget('quadrant');
                  setShowTaskModal(true);
                }}
                onNewProject={(goalId) => {
                  setEditingTask(undefined);
                  setTaskModalType('project');
                  setTaskModalProjectId(undefined);
                  setTaskModalGoalId(goalId);
                  setCaptureTarget('quadrant');
                  setShowTaskModal(true);
                }}
                onNewTaskInProject={(projId, pil) => {
                  setEditingTask(undefined);
                  setTaskModalType('task');
                  setTaskModalProjectId(projId);
                  setTaskModalGoalId(undefined);
                  if (pil) setActivePillar(pil as PillarId);
                  setCaptureTarget('quadrant');
                  setShowTaskModal(true);
                }}
                onBackToMatrix={() => {
                  setTaskViewMode('matrix');
                  setActiveSection('tasks');
                }}
              />
            </Suspense>
          )}

          {activeSection === "import" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Data Importer..." />}>
              <ImportView />
            </Suspense>
          )}
          {activeSection === "settings" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Settings & Sync..." />}>
              <SettingsView themeMode={theme} onSetThemeMode={setTheme} />
            </Suspense>
          )}
          {activeSection === "review" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Weekly Review..." />}>
              <WeeklyReview 
                onFinish={() => setActiveSection('tasks')} 
                onNavigate={(sec) => setActiveSection(sec)} 
              />
            </Suspense>
          )}
          {activeSection === "trash" && <TrashView />}
          {activeSection === "utils" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Productivity Suite..." />}>
              <ProductivityUtilsView onNavigateBack={() => setActiveSection('tasks')} />
            </Suspense>
          )}
          {activeSection === "architecture" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading System Architecture & Literature Archive..." />}>
              <SystemArchitectureView 
                onNavigateSection={(sec) => setActiveSection(sec)}
                themeMode={theme}
                onSetThemeMode={setTheme}
              />
            </Suspense>
          )}
          {activeSection === "design-system" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Design System..." />}>
              <div className="min-h-screen bg-[var(--bg-base)]">
                <AffordanceButtonShowcase />
              </div>
            </Suspense>
          )}
          {activeSection === "analytics" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Life Scoreboard & Momentum HUD..." />}>
              <ProductivityAnalyticsView onNavigate={(sec) => setActiveSection(sec)} />
            </Suspense>
          )}
          {activeSection === "home" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Home Capture & Top 3..." />}>
              <HomeView onNavigate={(sec) => setActiveSection(sec)} />
            </Suspense>
          )}
            </div>
          )}
          </ErrorBoundary>
        </div>
        </div>
        
        {/* Mobile Fixed Bottom Navigation Bar - Integrated Quick Action (+) so no floating button overlaps content */}
        {isMobile && (
          <nav 
            aria-label="Mobile navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 min-h-[64px] ui-topbar backdrop-blur-xl border-t flex items-center justify-around z-35 px-1 pt-1 pb-[max(4px,env(safe-area-inset-bottom,0px))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)]"
          >
            {/* 1. Home / Executive Dashboard */}
            <button
              type="button"
              onClick={() => {
                setActiveSection("tasks");
                setTaskViewMode("matrix");
              }}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 bg-transparent border-0 cursor-pointer py-1 min-h-[48px] transition-all active:scale-95 ${
                (activeSection === "tasks" || activeSection === "dashboard") && taskViewMode === "matrix"
                  ? "text-[var(--accent-primary)] font-bold" 
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium"
              }`}
            >
              <LayoutDashboard size={18} strokeWidth={(activeSection === "tasks" || activeSection === "dashboard") && taskViewMode === "matrix" ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight truncate">Home</span>
            </button>

            {/* 2. Tasks / Matrix Workspace */}
            <button
              type="button"
              onClick={() => {
                setActiveSection("tasks");
                setTaskViewMode("list");
              }}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 bg-transparent border-0 cursor-pointer py-1 min-h-[48px] transition-all active:scale-95 ${
                activeSection === "tasks" && taskViewMode !== "matrix"
                  ? "text-[var(--accent-primary)] font-bold" 
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium"
              }`}
            >
              <CheckSquare size={18} strokeWidth={activeSection === "tasks" && taskViewMode !== "matrix" ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight truncate">Tasks</span>
            </button>

            {/* 3. Integrated Center Quick Action (+) — zero overlap with list items */}
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.vibrate) {
                  navigator.vibrate([15]);
                }
                setShowMobileActionSheet(true);
              }}
              aria-label="Quick Actions"
              title="Quick Capture & Real-Life Wins"
              className="mx-0.5 w-11 h-11 shrink-0 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-text)] flex items-center justify-center shadow-md active:scale-92 transition-all cursor-pointer"
            >
              <Plus size={22} strokeWidth={2.6} />
            </button>

            {/* 4. Focus Cockpit */}
            <button
              type="button"
              onClick={() => setActiveSection("focus")}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 bg-transparent border-0 cursor-pointer py-1 min-h-[48px] transition-all active:scale-95 ${
                activeSection === "focus" 
                  ? "text-[var(--accent-primary)] font-bold" 
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium"
              }`}
            >
              <Flame size={18} strokeWidth={activeSection === "focus" ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight truncate">Focus</span>
            </button>

            {/* 5. Second Brain / Notes */}
            <button
              type="button"
              onClick={() => setActiveSection("notes")}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 bg-transparent border-0 cursor-pointer py-1 min-h-[48px] transition-all active:scale-95 ${
                activeSection === "notes" 
                  ? "text-[var(--accent-primary)] font-bold" 
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium"
              }`}
            >
              <BookOpen size={18} strokeWidth={activeSection === "notes" ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight truncate">Brain</span>
            </button>

            {/* 6. More Workspaces Drawer */}
            <button
              type="button"
              onClick={() => setShowMobileMoreSheet(true)}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 bg-transparent border-0 cursor-pointer py-1 min-h-[48px] transition-all active:scale-95 ${
                showMobileMoreSheet || (activeSection !== "tasks" && activeSection !== "focus" && activeSection !== "notes")
                  ? "text-[var(--accent-primary)] font-bold" 
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium"
              }`}
            >
              <Grid3X3 size={18} strokeWidth={showMobileMoreSheet || (activeSection !== "tasks" && activeSection !== "focus" && activeSection !== "notes") ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight truncate">More</span>
            </button>
          </nav>
        )}
      </main>

      {/* Mobile Quick Action Sheet */}
      {isMobile && (
        <Suspense fallback={null}>
          <MobileQuickActionSheet
            isOpen={showMobileActionSheet}
            onClose={() => setShowMobileActionSheet(false)}
            onOpenTaskModal={() => {
              setEditingTask(undefined);
              setCaptureTarget('quadrant');
              setNewTaskQuadrant('do');
              setShowTaskModal(true);
            }}
            onNavigateSection={(sec) => {
              setActiveSection(sec);
            }}
          />
        </Suspense>
      )}

      {/* Mobile More Workspaces & Secondary Engines Sheet */}
      {isMobile && (
        <Suspense fallback={null}>
          <MobileMoreSheet
            isOpen={showMobileMoreSheet}
            onClose={() => setShowMobileMoreSheet(false)}
            onNavigateSection={(sec) => {
              setActiveSection(sec);
            }}
            activeSection={activeSection}
            onOpenQuickTask={() => {
              setEditingTask(undefined);
              setCaptureTarget('quadrant');
              setNewTaskQuadrant('do');
              setShowTaskModal(true);
            }}
            onOpenQuickNote={() => {
              setActiveSection('notes');
            }}
            onOpenExport={() => setShowExportModal(true)}
            onOpenPromptWise={() => setShowPromptModal(true)}
            themeMode={theme}
            onSetThemeMode={setTheme}
            user={user}
            onSignOut={handleSignOut}
          />
        </Suspense>
      )}

      {/* Task Modal */}
      {showTaskModal && (
        <TaskModal 
          initialTask={editingTask}
          initialType={taskModalType}
          initialProjectId={taskModalProjectId}
          initialGoalId={taskModalGoalId}
          defaultPillar={activePillar === 'all' ? 'physical' : activePillar}
          defaultQuadrant={newTaskQuadrant}
          defaultToInbox={false}
          onSave={handleSaveTask}
          onClose={() => {
            setShowTaskModal(false);
            setTaskModalType(undefined);
            setTaskModalProjectId(undefined);
            setTaskModalGoalId(undefined);
          }}
          isMobile={isMobile}
        />
      )}

      {/* Global Command Palette */}
      {showCommandPalette && (
        <Suspense fallback={null}>
          <CommandPalette 
            isOpen={showCommandPalette}
            onClose={() => setShowCommandPalette(false)}
            onNavigate={(sec) => { 
              if (sec === 'tasks') {
                setActiveSection('tasks');
                setTaskViewMode('matrix');
              } else if (sec === 'list') {
                setActiveSection('tasks');
                setTaskViewMode('list');
              } else if (sec === 'projects') {
                setActiveSection('tasks');
                setTaskViewMode('projects');
              } else if (sec === 'sheet') {
                setActiveSection('tasks');
                setTaskViewMode('sheet');
              } else {
                setActiveSection(sec);
              }
              setShowCommandPalette(false); 
            }}
            onOpenCapture={() => {
              setShowCommandPalette(false);
              setEditingTask(undefined);
              setCaptureTarget('quadrant');
              setNewTaskQuadrant('do');
              setShowTaskModal(true);
            }}
            onEditItem={(item) => {
              setShowCommandPalette(false);
              setEditingTask(item);
              setShowTaskModal(true);
            }}
            onOpenProcrastinationLab={() => {
              setShowCommandPalette(false);
              setShowProcrastinationLab(true);
            }}
          />
        </Suspense>
      )}

      {/* Export & Backup Modal */}
      {showExportModal && (
        <Suspense fallback={null}>
          <ExportModal 
            isOpen={showExportModal}
            onClose={() => setShowExportModal(false)}
          />
        </Suspense>
      )}

      {/* Prompt-Wise External AI Decomposition Modal */}
      {showPromptModal && (
        <Suspense fallback={null}>
          <PromptWiseModal 
            isOpen={showPromptModal}
            onClose={() => setShowPromptModal(false)}
          />
        </Suspense>
      )}

      {/* Utilities & Settings Modal */}
      {showUtilitiesModal && (
        <div 
          onClick={() => setShowUtilitiesModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(8px)",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16
          }}
        >
          <div 
            onClick={e => e.stopPropagation()}
            className="glass-panel-elevated modal-content"
            style={{
              width: "100%",
              maxWidth: 480,
              padding: 24,
              borderRadius: 16,
              background: "var(--bg-surface)",
              border: "1px solid var(--border-strong)",
              display: "flex",
              flexDirection: "column",
              gap: 16
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(79,70,229,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "#4F46E5" }}>
                  <Settings size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>Utilities & Preferences</h3>
                  <p style={{ fontSize: 12, color: "var(--text-tertiary)", margin: 0 }}>System settings, reviews, backups & archive</p>
                </div>
              </div>
              <button onClick={() => setShowUtilitiesModal(false)} className="btn-ghost" style={{ padding: 6, borderRadius: 8 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 10 }}>
              <button
                onClick={() => { setActiveSection('review'); setShowUtilitiesModal(false); }}
                className="btn-ghost"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: "1px solid var(--border-default)",
                  background: "var(--bg-surface-elevated)",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <CalendarCheck size={18} color="#4F46E5" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Weekly Review</div>
                  <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>Reflect on habits & tasks</div>
                </div>
              </button>

              <button
                onClick={() => { setActiveSection('settings'); setShowUtilitiesModal(false); }}
                className="btn-ghost"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: "1px solid var(--border-default)",
                  background: "var(--bg-surface-elevated)",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <Settings size={18} color="#4F46E5" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Settings & Sync</div>
                  <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>Supabase, keys & themes</div>
                </div>
              </button>

              <button
                onClick={() => { setShowExportModal(true); setShowUtilitiesModal(false); }}
                className="btn-ghost"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: "1px solid var(--border-default)",
                  background: "var(--bg-surface-elevated)",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <Download size={18} color="#4F46E5" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Backup & Export</div>
                  <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>JSON, Markdown, CSV</div>
                </div>
              </button>

              <button
                onClick={() => { setShowPromptModal(true); setShowUtilitiesModal(false); }}
                className="btn-ghost"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: "1px solid var(--border-default)",
                  background: "var(--bg-surface-elevated)",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <Sparkles size={18} color="#4F46E5" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>AI Prompt Engine</div>
                  <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>Format tasks for external AI</div>
                </div>
              </button>

              <button
                onClick={() => { setActiveSection('trash'); setShowUtilitiesModal(false); }}
                className="btn-ghost"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: "1px solid var(--border-default)",
                  background: "var(--bg-surface-elevated)",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <Trash2 size={18} color="#f43f5e" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Trash & Archive</div>
                  <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>Restore deleted items</div>
                </div>
              </button>

              <button
                onClick={() => { setActiveSection('utils'); setShowUtilitiesModal(false); }}
                className="btn-ghost"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: "1px solid rgba(79,70,229,0.3)",
                  background: "rgba(79,70,229,0.06)",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <Wrench size={18} color="#4F46E5" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>Productivity Suite ({HUB_TOOL_COUNT})</div>
                  <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>Timers, planners, canvas, decisions</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}


      
      {/* Global Focus Flow Cockpit Modal */}
      {showFlowModal && (
        <Suspense fallback={null}>
          <FlowCockpitModal
            task={flowFocusTask}
            isOpen={showFlowModal}
            onClose={() => setShowFlowModal(false)}
          />
        </Suspense>
      )}

      {/* Draggable Floating Focus Timer (Available across all views) */}
      <Suspense fallback={null}>
        <FloatingFocusTimer
          onExpandToCockpit={() => {
            const targetTask =
              (focusTimer?.taskId ? pt.find(t => t.id === focusTimer.taskId) : null) ||
              flowFocusTask ||
              pt.find(t => t.quadrant === 'do' && t.status !== 'done') ||
              pt.find(t => t.status !== 'done') ||
              null;
            if (targetTask) {
              setFlowFocusTask(targetTask);
              focusTimer?.closeFloater();
              setShowFlowModal(true);
            }
          }}
        />
      </Suspense>

      {/* Global Evening Chronicle Modal */}
      {showJournalModal && (
        <Suspense fallback={null}>
          <EveningChronicleModal
            isOpen={showJournalModal}
            onClose={() => setShowJournalModal(false)}
          />
        </Suspense>
      )}

      {/* Global Procrastination to Productivity Science Lab Modal */}
      {showProcrastinationLab && (
        <Suspense fallback={null}>
          <ProcrastinationLabModal
            isOpen={showProcrastinationLab}
            onClose={() => setShowProcrastinationLab(false)}
            onLoadAsMindMap={() => {
              setActiveSection('mindmap');
              setShowProcrastinationLab(false);
            }}
            onSaveToNotes={async (title, content) => {
              await addItem({
                title,
                body: content,
                type: 'note',
                pillar: 'mental',
                tags: ['procrastination', 'psychology', 'productivity', 'emotion-regulation', 'neuroscience']
              });
            }}
            onStartFocus={(taskTitle) => {
              setShowProcrastinationLab(false);
              setFlowFocusTask({
                id: 'temp-' + Date.now(),
                title: taskTitle,
                type: 'task',
                quadrant: 'do',
                pillar: 'mental',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              } as any);
              setShowFlowModal(true);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
