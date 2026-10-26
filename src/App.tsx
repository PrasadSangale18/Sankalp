import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from './store';
import { lazy, Suspense } from 'react';
import { SankalpLoadingFallback } from './components/common/SankalpLoadingFallback';

// Primary eagerly-loaded modules (critical dashboard path)
import { Dashboard } from './components/Dashboard';
import { TaskModal } from './components/TaskModal';
import { ListView, TrashView, InboxView } from './components/Views';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { NotesView } from './components/NotesView';
import { MindMap } from './components/MindMap';

// Secondary workspaces & tools loaded on demand via code-splitting
const ImportView = lazy(() => import('./components/ImportView').then(m => ({ default: m.ImportView })));
const SettingsView = lazy(() => import('./components/SettingsView').then(m => ({ default: m.SettingsView })));
const TodayView = lazy(() => import('./components/TodayView').then(m => ({ default: m.TodayView })));
const ProjectsView = lazy(() => import('./components/ProjectsView').then(m => ({ default: m.ProjectsView })));
const SmartOrganizer = lazy(() => import('./components/SmartOrganizer').then(m => ({ default: m.SmartOrganizer })));
const WeeklyReview = lazy(() => import('./components/WeeklyReview').then(m => ({ default: m.WeeklyReview })));
const LoginScreen = lazy(() => import('./components/LoginScreen').then(m => ({ default: m.LoginScreen })));
const HabitsView = lazy(() => import('./components/habits/HabitsView').then(m => ({ default: m.HabitsView })));
const DayTimeline = lazy(() => import('./components/productivity/DayTimeline').then(m => ({ default: m.DayTimeline })));
const ProductivityUtilsView = lazy(() => import('./components/productivity/ProductivityUtilsView').then(m => ({ default: m.ProductivityUtilsView })));
const SystemArchitectureView = lazy(() => import('./components/SystemArchitectureView').then(m => ({ default: m.SystemArchitectureView })));

// On-demand Modals & Slide-out Panels (deferred until invoked)
const CommandPalette = lazy(() => import('./components/CommandPalette').then(m => ({ default: m.CommandPalette })));
const ExportModal = lazy(() => import('./components/ExportModal').then(m => ({ default: m.ExportModal })));
const PromptWiseModal = lazy(() => import('./components/PromptWiseModal').then(m => ({ default: m.PromptWiseModal })));
const PrahariCopilotChat = lazy(() => import('./components/chat/PrahariCopilotChat').then(m => ({ default: m.PrahariCopilotChat })));
const FlowCockpitModal = lazy(() => import('./components/focus/FlowCockpitModal').then(m => ({ default: m.FlowCockpitModal })));
const EveningChronicleModal = lazy(() => import('./components/productivity/EveningChronicleModal').then(m => ({ default: m.EveningChronicleModal })));

import { FONT_URL } from './theme/tokens';
import { HUB_TOOL_COUNT } from './components/productivity/productivityMethodsData';
import type { PillarId } from './theme/tokens';
import type { Item, ItemType } from './types';
import { 
  Plus, 
  Sparkles,
  CheckSquare,
  BookOpen,
  GitBranch,
  Wand2,
  Settings,
  X,
  CalendarCheck,
  Download,
  Trash2,
  Lock,
  Clock,
  Wrench
} from 'lucide-react';
import './App.css';

const PATH_TO_SECTION: Record<string, string> = {
  '/': 'tasks',
  '/dashboard': 'tasks',
  '/today': 'tasks',
  '/tasks': 'tasks',
  '/matrix': 'tasks',
  '/todo': 'tasks',
  '/calendar': 'calendar',
  '/focus': 'focus',
  '/habits': 'habits',
  '/notes': 'notes',
  '/projects': 'projects',
  '/goals': 'projects',
  '/organizer': 'organizer',
  '/canvas': 'mindmap',
  '/mindmap': 'mindmap',
  '/journal': 'journal',
  '/analytics': 'analytics',
  '/import': 'import',
  '/review': 'review',
  '/settings': 'settings',
  '/trash': 'trash',
  '/utils': 'utils',
  '/productivity': 'utils',
  '/architecture': 'architecture',
  '/system-architecture': 'architecture',
};

const SECTION_TO_PATH: Record<string, string> = {
  tasks: '/',
  dashboard: '/',
  today: '/today',
  calendar: '/calendar',
  focus: '/focus',
  habits: '/habits',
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
};

const SECTION_TITLES: Record<string, string> = {
  tasks: 'Autonomous Life OS',
  dashboard: 'Autonomous Life OS',
  today: 'Executive Daily Briefing',
  calendar: 'Calendar & Schedule',
  focus: 'Flow Cockpit',
  habits: 'Habits & Routines',
  notes: 'Notes & Knowledge',
  projects: 'Projects & Goals',
  goals: 'Projects & Goals',
  organizer: 'Smart Organizer',
  mindmap: 'Mind Map',
  journal: 'Daily Journal',
  analytics: 'Productivity Analytics',
  import: 'CSV Bulk Import',
  review: 'Weekly Operating Review',
  settings: 'Settings & Storage',
  trash: 'Trash & Archive',
  utils: 'Productivity Hub',
  architecture: 'System Architecture & Problem Manifesto'
};

const getInitialSection = (): string => {
  if (typeof window !== 'undefined') {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (PATH_TO_SECTION[path]) {
      return PATH_TO_SECTION[path];
    }
  }
  return 'tasks';
};

export default function App() {
  const { isLoaded, init, user, setUser, addItem, updateItem, showPrivate, setShowPrivate } = useStore();

  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile drawer state
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sankalp_sidebar_pinned');
      if (saved !== null) return saved === 'true';
      return window.innerWidth >= 1024;
    }
    return true;
  });

  const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 280);
  };

  const togglePin = () => {
    setIsPinned(prev => {
      const next = !prev;
      try {
        localStorage.setItem('sankalp_sidebar_pinned', String(next));
      } catch (e) {}
      return next;
    });
  };

  // Desktop visibility shows when pinned OR when hovered over slide button / left edge
  const isDesktopVisible = isPinned || isHovered;

  const [activeSection, setActiveSectionState] = useState<string>(getInitialSection);

  const setActiveSection = useCallback((sec: string) => {
    setActiveSectionState(sec);
    if (typeof window !== 'undefined') {
      const targetPath = SECTION_TO_PATH[sec] || '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ section: sec }, '', targetPath);
      }
    }
  }, []);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const sec = PATH_TO_SECTION[path] || e.state?.section || 'tasks';
      setActiveSectionState(sec);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (activeSection === 'tasks' || activeSection === 'dashboard') {
      document.title = 'SANKALP | Autonomous Life OS';
    } else {
      const pageTitle = SECTION_TITLES[activeSection] || 'Autonomous Life OS';
      document.title = `${pageTitle} | SANKALP`;
    }
  }, [activeSection]);
  const [taskViewMode, setTaskViewMode] = useState<'matrix' | 'list' | 'projects' | 'inbox'>('matrix');
  const [activePillar, setActivePillar] = useState<PillarId>("physical");
  const [showUtilitiesModal, setShowUtilitiesModal] = useState(false);
  
  // Prahari Copilot, Flow, and Journal state
  const [showCopilot, setShowCopilot] = useState(false);
  const [copilotDocked, setCopilotDocked] = useState(false);
  const [copilotPrompt, setCopilotPrompt] = useState<string | undefined>(undefined);
  const [showFlowModal, setShowFlowModal] = useState(false);
  const [flowFocusTask, setFlowFocusTask] = useState<Item | null>(null);
  const [showJournalModal, setShowJournalModal] = useState(false);
  
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem('lifeos_user_theme') || localStorage.getItem('lifeos_theme_mode');
        if (stored === 'light') return 'light';
        return 'dark';
      } catch (e) {}
    }
    return 'dark'; // Default initial page load strictly defaults to dark mode
  });

  const [showExportModal, setShowExportModal] = useState(false);
  const [showPromptModal, setShowPromptModal] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
    try {
      sessionStorage.setItem('lifeos_user_theme', theme);
      localStorage.setItem('lifeos_theme_mode', theme);
      localStorage.setItem('lifeos_theme', theme);
    } catch (e) {}
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      sessionStorage.setItem('lifeos_user_theme', next);
    } catch (e) {}
  };

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [editingTask, setEditingTask] = useState<Item | undefined>(undefined);
  const [taskModalType, setTaskModalType] = useState<ItemType | undefined>(undefined);
  const [taskModalProjectId, setTaskModalProjectId] = useState<string | undefined>(undefined);
  const [taskModalGoalId, setTaskModalGoalId] = useState<string | undefined>(undefined);
  const [newTaskQuadrant, setNewTaskQuadrant] = useState<any>("do");
  const [captureTarget, setCaptureTarget] = useState<'inbox' | 'quadrant'>('inbox');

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

      if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey) {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || (document.activeElement as HTMLElement)?.isContentEditable;
        if (isInput) return;
        
        e.preventDefault();
        setEditingTask(undefined);
        setCaptureTarget('inbox');
        setNewTaskQuadrant('do');
        setShowTaskModal(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);

    return () => { 
      window.removeEventListener('keydown', handleGlobalKey);
    };
  }, []);

  const items = useStore(s => s.items);

  // Metrics
  const pt = useMemo(() => items.filter(t => t.type === 'task' && !t.deletedAt && (showPrivate || !t.isPrivate)), [items, showPrivate]);
  const doneTasks = useMemo(() => pt.filter(t => t.status === 'done').length, [pt]);
  
  const inboxCount = useMemo(() => {
    return items.filter(i => (!i.pillar || (i.type === 'task' && !i.quadrant)) && !i.deletedAt && !i.isArchived && (showPrivate || !i.isPrivate)).length;
  }, [items, showPrivate]);

  const totalNotesCount = useMemo(() => {
    return items.filter(t => (t.type === 'note' || t.type === 'idea' || t.type === 'knowledge' || t.type === 'journal') && !t.deletedAt && !t.isArchived && (showPrivate || !t.isPrivate)).length;
  }, [items, showPrivate]);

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

  const handleSaveTask = (data: Partial<Item>) => {
    if (editingTask) {
      updateItem(editingTask.id, data);
    } else {
      addItem(data as Omit<Item, 'id' | 'createdAt' | 'updatedAt'>);
    }
    setShowTaskModal(false);
  };

  return (
    <div className="flex h-screen bg-[#F7F9F6] dark:bg-[#101510] text-[#202820] dark:text-[#F1F5EF] font-sans overflow-hidden relative">
      {/* Cirrus Calm Atmosphere Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Serene Ethereal Ambient Radiance */}
        <div className="absolute -top-[15%] left-[10%] w-[55rem] h-[35rem] bg-emerald-100/30 dark:bg-[#2E7D5B]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-[20%] right-[-5%] w-[45rem] h-[45rem] bg-white/80 dark:bg-[#39845A]/10 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute -bottom-[10%] left-[25%] w-[50rem] h-[30rem] bg-emerald-50/40 dark:bg-[#2E7D5B]/10 rounded-full blur-[140px] pointer-events-none" />
      </div>

      {/* Left Edge & Slide Trigger Proximity Strip (Smooth slide peek when unpinned) */}
      {!isPinned && (
        <div 
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="hidden lg:block fixed left-0 top-0 bottom-0 w-6 z-40 cursor-e-resize"
          title="Hover to peek sidebar"
        />
      )}

      {/* SANKALP Sliding Sidebar */}
      <Sidebar 
        currentTab={activeSection}
        onTabChange={(tab) => {
          if (tab === 'assistant') {
            setCopilotPrompt(undefined);
            setShowCopilot(true);
          } else {
            setActiveSection(tab);
          }
          if (isMobile) setSidebarOpen(false);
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
        onSignOut={() => setUser(null)}
        onOpenExport={() => setShowExportModal(true)}
        onOpenPrompt={() => setShowPromptModal(true)}
        onOpenUtilities={() => setShowUtilitiesModal(true)}
      />

      {/* Main Content Area with Dynamic Offset */}
      <main 
        className={`flex-1 flex flex-col h-screen relative z-1 overflow-hidden transition-all duration-300 ease-in-out ${
          isPinned ? 'lg:pl-[272px]' : 'lg:pl-0'
        }`}
      >
        {/* Scrollable Viewport with Sticky Liquid Glass TopBar */}
        <div 
          className={`flex-1 flex flex-col min-h-0 ${
            activeSection === 'mindmap' ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden'
          }`}
        >
          {/* Prahari Top Command Bar with Liquid Glass Color Spread */}
          <TopBar
            currentView={taskViewMode}
            onViewChange={(view) => setTaskViewMode(view)}
            showViewSwitcher={activeSection === 'tasks'}
            inboxCount={inboxCount}
            isDarkMode={theme === 'dark'}
            onToggleDarkMode={toggleTheme}
            activePillar={activeSection === 'tasks' ? activePillar : undefined}
            onOpenPromptWise={() => setShowPromptModal(true)}
            onOpenCopilot={() => {
              setCopilotPrompt(undefined);
              setShowCopilot(true);
            }}
            onQuickCapture={() => {
              setEditingTask(undefined);
              setCaptureTarget('inbox');
              setNewTaskQuadrant('do');
              setShowTaskModal(true);
            }}
            pageTitle={
              activeSection === "tasks" ? "Dashboard" :
              activeSection === "calendar" ? "Calendar & Schedule" :
              activeSection === "focus" ? "Flow Cockpit" :
              activeSection === "habits" ? "Habits & Routines" :
              activeSection === "notes" ? "Notes & Knowledge" :
              activeSection === "projects" || activeSection === "goals" ? "Projects & Goals" :
              activeSection === "organizer" ? "Smart Organizer" :
              activeSection === "mindmap" ? "Mind Map" :
              activeSection === "journal" ? "Daily Journal" :
              activeSection === "analytics" ? "Productivity Analytics" :
              activeSection === "import" ? "CSV Bulk Import" :
              activeSection === "review" ? "Weekly Review" :
              activeSection === "settings" ? "Settings" :
              activeSection === "today" ? "Executive Daily Briefing" :
              activeSection === "utils" ? "Productivity Hub" :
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
          />

          {/* Content Body */}
          <div style={{ 
            flex: 1, 
            padding: isMobile ? 14 : (activeSection === 'mindmap' ? 0 : 24), 
            paddingBottom: isMobile ? (activeSection === 'mindmap' ? 50 : 100) : (activeSection === 'mindmap' ? 0 : 80),
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0
          }}>
          {/* 1. NOTES FOR TASK WORKSPACE */}
          {activeSection === "tasks" && (
            <AnimatePresence mode="wait">
              {taskViewMode === 'matrix' && (
                <motion.div 
                  key="matrix"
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
                    onOpenDailyBriefing={() => setActiveSection('today')}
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
                    />
                  </Suspense>
                </motion.div>
              )}

              {taskViewMode === 'inbox' && (
                <motion.div
                  key="inbox"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                >
                  <InboxView onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }} />
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* 2. NOTES FOR THOUGHT WORKSPACE */}
          {activeSection === "notes" && (
            <NotesView 
              onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }} 
              onNavigateToMindMap={() => setActiveSection("mindmap")}
            />
          )}

          {/* 3. MIND MAP & GRAPH WORKSPACE */}
          {activeSection === "mindmap" && (
            <MindMap 
              onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }} 
              onNewItem={(pillar) => {
                setEditingTask(undefined);
                if (pillar) setActivePillar(pillar);
                setCaptureTarget('quadrant');
                setShowTaskModal(true);
              }}
            />
          )}

          {/* 4. SMART ORGANIZER WORKSPACE */}
          {activeSection === "organizer" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Smart Organizer..." />}>
              <SmartOrganizer />
            </Suspense>
          )}

          {/* 5. ATOMIC HABITS & ROUTINES WORKSPACE */}
          {activeSection === "habits" && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Atomic Habits & Streaks..." />}>
              <HabitsView />
            </Suspense>
          )}

          {/* 6. CALENDAR & CIRCADIAN TIME BLOCKING */}
          {activeSection === "calendar" && (
            <div className="max-w-6xl mx-auto w-full space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/[0.08]">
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
                  className="px-3.5 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold shadow-xs cursor-pointer transition-all active:scale-95"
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
          )}

          {/* 7. FOCUS TIMER & DEEP WORK FLOW COCKPIT */}
          {activeSection === "focus" && (
            <div className="max-w-3xl mx-auto w-full py-6">
              <div className="rounded-3xl p-8 bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-[0_4px_24px_rgba(46,125,91,0.06)] text-center space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-[#EAF2E8] dark:bg-[#243528] text-[#2E7D5B] dark:text-[#72C68B] border border-[#A3B89B]/40 flex items-center justify-center mx-auto shadow-inner">
                  <Clock size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[#202820] dark:text-white">Deep Work Flow Cockpit</h2>
                  <p className="text-xs md:text-sm text-[#667166] dark:text-slate-400 max-w-md mx-auto mt-1 font-medium">
                    Binaural audio synthesis (40Hz gamma / 10Hz alpha), 25-minute Pomodoro focus blocks, and distraction parking.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#EAF2E8]/60 dark:bg-[#202A21] border border-[#DCE5D8] dark:border-[#303B30] max-w-md mx-auto text-left space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[#202820] dark:text-slate-300 font-bold">
                    <span>Active Focus Candidate:</span>
                    <span className="font-mono text-[#2E7D5B] dark:text-[#72C68B]">{pt.find(t => t.quadrant === 'do' && t.status !== 'done')?.title || pt.find(t => t.status !== 'done')?.title || 'Pick a task from the matrix'}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#667166] dark:text-slate-400 font-medium">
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
                  className="px-8 py-3.5 rounded-2xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-black text-sm shadow-[0_4px_20px_rgba(46,125,91,0.35)] cursor-pointer active:scale-95 transition-all"
                >
                  Launch Flow Session Now
                </button>
              </div>
            </div>
          )}

          {/* 8. DAILY JOURNAL & EVENING CHRONICLE */}
          {activeSection === "journal" && (
            <div className="max-w-4xl mx-auto w-full py-4 space-y-4">
              <div className="rounded-2xl p-6 bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-[0_4px_20px_rgba(46,125,91,0.06)] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E1E8DF] dark:border-[#303B30]">
                  <div>
                    <h2 className="text-xl font-black text-[#202820] dark:text-white">Daily Journal & Evening Chronicle</h2>
                    <p className="text-xs text-[#667166] dark:text-slate-400 font-medium">Daily win reflection, energy pulse calibration, and closing ritual</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowJournalModal(true)}
                    className="px-4 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold cursor-pointer shadow-xs active:scale-95 transition-all"
                  >
                    Open Evening Chronicle
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#F8FAF7] dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] shadow-2xs">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#667166] dark:text-slate-400 block">Completed Today</span>
                    <span className="text-2xl font-black text-[#39845A] dark:text-[#72C68B] font-mono mt-1 block">{doneTasks}</span>
                    <span className="text-[11px] text-[#667166] dark:text-slate-500 font-medium">Tasks closed</span>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F8FAF7] dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] shadow-2xs">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#667166] dark:text-slate-400 block">Active Notes</span>
                    <span className="text-2xl font-black text-[#2E7D5B] dark:text-[#A3B89B] font-mono mt-1 block">{totalNotesCount}</span>
                    <span className="text-[11px] text-[#667166] dark:text-slate-500 font-medium">Captured insights</span>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F8FAF7] dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] shadow-2xs">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#667166] dark:text-slate-400 block">Focus Momentum</span>
                    <span className="text-2xl font-black text-[#2E7D5B] dark:text-[#72C68B] font-mono mt-1 block">{pt.length ? Math.round((doneTasks / pt.length) * 100) : 0}%</span>
                    <span className="text-[11px] text-[#667166] dark:text-slate-500 font-medium">Tasks closed vs active queue</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRAHARI DASHBOARD: Unified Command Center & Daily Focus */}
          {(activeSection === "dashboard" || activeSection === "today") && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Daily Command Center..." />}>
              <TodayView 
                onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }}
                onAddTask={() => { setEditingTask(undefined); setCaptureTarget('inbox'); setNewTaskQuadrant('do'); setShowTaskModal(true); }}
                onGoToInbox={() => { setActiveSection('tasks'); setTaskViewMode('inbox'); }}
                onGoToMatrix={() => { setActiveSection('tasks'); setTaskViewMode('matrix'); }}
                onNavigateSection={(sec) => setActiveSection(sec)}
                onOpenCopilot={(prompt) => {
                  setCopilotPrompt(prompt);
                  setShowCopilot(true);
                }}
              />
            </Suspense>
          )}
          {activeSection === "inbox" && <InboxView onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }} />}
          {(activeSection === "projects" || activeSection === "goals") && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Projects & Goals..." />}>
              <ProjectsView 
                onEditTask={(task) => { setEditingTask(task); setShowTaskModal(true); }}
                onNewGoal={() => { setEditingTask(undefined); setTaskModalType('goal'); setShowTaskModal(true); }}
                onNewProject={() => { setEditingTask(undefined); setTaskModalType('project'); setShowTaskModal(true); }}
                onNewTaskInProject={() => { setEditingTask(undefined); setTaskModalType('task'); setShowTaskModal(true); }}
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
              <SettingsView />
            </Suspense>
          )}
          {(activeSection === "analytics" || activeSection === "review") && (
            <Suspense fallback={<SankalpLoadingFallback message="Loading Weekly Review & Analytics..." />}>
              <WeeklyReview />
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
                onOpenCopilot={(prompt) => {
                  setCopilotPrompt(prompt);
                  setShowCopilot(true);
                }}
              />
            </Suspense>
          )}
        </div>
        </div>
        
        {/* Mobile Fixed Bottom Navigation Bar - Exactly 4 Core Workspaces + Central Capture */}
        {isMobile && (
          <nav 
            className="fixed bottom-0 left-0 right-0 h-16 bg-[#F7F9F6]/95 dark:bg-[#101510]/95 backdrop-blur-xl border-t border-[#E1E8DF] dark:border-[#303B30] flex items-center justify-around z-35 px-2 pb-[env(safe-area-inset-bottom,0px)] shadow-lg"
          >
            {/* 1. To-do list */}
            <button
              type="button"
              onClick={() => setActiveSection("tasks")}
              className={`flex flex-col items-center gap-1 bg-transparent border-0 cursor-pointer p-1.5 min-w-[52px] transition-colors ${
                activeSection === "tasks" 
                  ? "text-[#2E7D5B] dark:text-[#72C68B] font-bold" 
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
              }`}
            >
              <CheckSquare size={19} strokeWidth={activeSection === "tasks" ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight">To-do</span>
            </button>

            {/* 2. My Notes */}
            <button
              type="button"
              onClick={() => setActiveSection("notes")}
              className={`flex flex-col items-center gap-1 bg-transparent border-0 cursor-pointer p-1.5 min-w-[52px] transition-colors ${
                activeSection === "notes" 
                  ? "text-[#2E7D5B] dark:text-[#72C68B] font-bold" 
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
              }`}
            >
              <BookOpen size={19} strokeWidth={activeSection === "notes" ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight">Notes</span>
            </button>

            {/* 3. Central Elevated Quick Capture */}
            <button
              type="button"
              onClick={() => { 
                setEditingTask(undefined); 
                setCaptureTarget('inbox'); 
                setNewTaskQuadrant('do'); 
                setShowTaskModal(true); 
              }}
              aria-label="Quick Capture"
              className="w-12 h-12 rounded-full -translate-y-3 bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white flex items-center justify-center shadow-lg shadow-[#2E7D5B]/35 hover:scale-105 active:scale-95 transition-all cursor-pointer border-2 border-white dark:border-[#101510] shrink-0"
            >
              <Plus size={22} strokeWidth={2.8} />
            </button>

            {/* 4. Mind Map & Graph */}
            <button
              type="button"
              onClick={() => setActiveSection("mindmap")}
              className={`flex flex-col items-center gap-1 bg-transparent border-0 cursor-pointer p-1.5 min-w-[52px] transition-colors ${
                activeSection === "mindmap" 
                  ? "text-[#2E7D5B] dark:text-[#72C68B] font-bold" 
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
              }`}
            >
              <GitBranch size={19} strokeWidth={activeSection === "mindmap" ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight">Mind Map</span>
            </button>

            {/* 5. Smart AI Organizer */}
            <button
              type="button"
              onClick={() => setActiveSection("organizer")}
              className={`flex flex-col items-center gap-1 bg-transparent border-0 cursor-pointer p-1.5 min-w-[52px] transition-colors ${
                activeSection === "organizer" 
                  ? "text-[#2E7D5B] dark:text-[#72C68B] font-bold" 
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
              }`}
            >
              <Wand2 size={19} strokeWidth={activeSection === "organizer" ? 2.5 : 1.8} />
              <span className="text-[10px] tracking-tight">Organizer</span>
            </button>
          </nav>
        )}
      </main>

      {/* Task Modal */}
      {showTaskModal && (
        <TaskModal 
          initialTask={editingTask}
          initialType={taskModalType}
          initialProjectId={taskModalProjectId}
          initialGoalId={taskModalGoalId}
          defaultPillar={activePillar}
          defaultQuadrant={newTaskQuadrant}
          defaultToInbox={!editingTask && captureTarget === 'inbox'}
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
              } else if (sec === 'inbox') {
                setActiveSection('tasks');
                setTaskViewMode('inbox');
              } else {
                setActiveSection(sec);
              }
              setShowCommandPalette(false); 
            }}
            onOpenCapture={() => {
              setShowCommandPalette(false);
              setEditingTask(undefined);
              setCaptureTarget('inbox');
              setNewTaskQuadrant('do');
              setShowTaskModal(true);
            }}
            onEditItem={(item) => {
              setShowCommandPalette(false);
              setEditingTask(item);
              setShowTaskModal(true);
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
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(46,125,91,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "#2E7D5B" }}>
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
                <CalendarCheck size={18} color="#2E7D5B" />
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
                <Settings size={18} color="#2E7D5B" />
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
                <Download size={18} color="#39845A" />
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
                <Sparkles size={18} color="#2E7D5B" />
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
                  border: "1px solid rgba(46,125,91,0.3)",
                  background: "rgba(46,125,91,0.06)",
                  textAlign: "left",
                  cursor: "pointer"
                }}
              >
                <Wrench size={18} color="#2E7D5B" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>Productivity Suite ({HUB_TOOL_COUNT})</div>
                  <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>Timers, planners, canvas, decisions</div>
                </div>
              </button>

              <button
                onClick={() => setShowPrivate(!showPrivate)}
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
                <Lock size={18} color={showPrivate ? "#39845A" : "var(--text-tertiary)"} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Private Items</div>
                  <div style={{ fontSize: 11, color: showPrivate ? "#39845A" : "var(--text-tertiary)" }}>{showPrivate ? "Visible" : "Hidden"}</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating SANKALP Copilot Toggle Pill */}
      <button
        type="button"
        onClick={() => {
          setCopilotPrompt(undefined);
          setShowCopilot(prev => !prev);
        }}
        className="fixed bottom-[74px] sm:bottom-6 right-4 sm:right-6 z-40 flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-black shadow-[0_4px_20px_rgba(46,125,91,0.4)] hover:shadow-[0_6px_28px_rgba(46,125,91,0.55)] active:scale-95 transition-all cursor-pointer border border-white/20 select-none"
        title="Toggle SANKALP Copilot"
      >
        <Sparkles size={15} />
        <span className="hidden sm:inline font-mono">SANKALP</span>
        <span className="w-2 h-2 rounded-full bg-[#72C68B] animate-pulse" />
      </button>

      {/* Prahari Antigravity AI Copilot Dock / Slide-out Chat */}
      {showCopilot && (
        <Suspense fallback={null}>
          <PrahariCopilotChat
            isOpen={showCopilot}
            onClose={() => setShowCopilot(false)}
            initialPrompt={copilotPrompt}
            isDocked={copilotDocked}
            onToggleDock={() => setCopilotDocked(prev => !prev)}
          />
        </Suspense>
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

      {/* Global Evening Chronicle Modal */}
      {showJournalModal && (
        <Suspense fallback={null}>
          <EveningChronicleModal
            isOpen={showJournalModal}
            onClose={() => setShowJournalModal(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
