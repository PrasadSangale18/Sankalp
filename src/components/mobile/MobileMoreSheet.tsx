import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  BarChart3, 
  Repeat, 
  FolderKanban, 
  Calendar, 
  Brain, 
  RefreshCw, 
  Grid3X3, 
  Sparkles, 
  Cpu, 
  Settings, 
  Download, 
  Moon, 
  Sun, 
  CheckCircle2, 
  Plus,
  Flame,
  Zap,
  BookOpen,
  Dumbbell,
  Sunrise
} from 'lucide-react';
import type { ThemeMode } from '../../types/theme';

export interface MobileMoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateSection: (section: string) => void;
  activeSection: string;
  onOpenQuickTask?: () => void;
  onOpenQuickNote?: () => void;
  onOpenExport?: () => void;
  onOpenPromptWise?: () => void;
  themeMode: ThemeMode;
  onSetThemeMode: (theme: ThemeMode) => void;
  user: any;
  onSignOut?: () => void;
}

export const MobileMoreSheet: React.FC<MobileMoreSheetProps> = ({
  isOpen,
  onClose,
  onNavigateSection,
  activeSection,
  onOpenQuickTask,
  onOpenQuickNote,
  onOpenExport,
  onOpenPromptWise,
  themeMode,
  onSetThemeMode,
  user,
  onSignOut: _onSignOut,
}) => {
  const secondaryModules = [
    {
      id: 'study',
      title: 'Study & Flashcards',
      subtitle: 'Active recall & 25m study',
      icon: Brain,
      color: 'text-sky-500',
      bg: 'bg-sky-500/10',
      border: 'border-sky-500/25',
      badge: 'Mind'
    },
    {
      id: 'fitness',
      title: 'Fitness & Looksmax',
      subtitle: 'Workout timer & daily protocol',
      icon: Dumbbell,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/25',
      badge: 'Body'
    },
    {
      id: 'challenges',
      title: '21-Day Discipline',
      subtitle: 'Wake-up & personality streaks',
      icon: Sunrise,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/25',
      badge: '21D'
    },
    {
      id: 'connect',
      title: 'Connect & Fit',
      subtitle: 'Career & Fitness LinkedIn',
      icon: Sparkles,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/25',
      badge: 'Social'
    },
    {
      id: 'analytics',
      title: 'Life Analytics',
      subtitle: 'Scoreboard & Telemetry',
      icon: BarChart3,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/25',
      badge: 'Stats'
    },
    {
      id: 'habits',
      title: 'Habits & Routines',
      subtitle: 'Atomic loops & streaks',
      icon: Repeat,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/25',
      badge: 'Daily'
    },
    {
      id: 'projects',
      title: 'Project Roadmaps',
      subtitle: 'Multi-step deliverables',
      icon: FolderKanban,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/25',
      badge: 'Plans'
    },
    {
      id: 'calendar',
      title: 'Day Timeline',
      subtitle: 'Timeboxing & schedule',
      icon: Calendar,
      color: 'text-cyan-500',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/25',
      badge: 'Hours'
    },
    {
      id: 'mindmap',
      title: 'ThoughtFlow MindMap',
      subtitle: '2D force-directed canvas',
      icon: Brain,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/25',
      badge: 'Visual'
    },
    {
      id: 'weekly-review',
      title: 'Weekly Review',
      subtitle: 'Sovereign reflection & audit',
      icon: RefreshCw,
      color: 'text-teal-500',
      bg: 'bg-teal-500/10',
      border: 'border-teal-500/25',
      badge: 'Sunday'
    },
    {
      id: 'utils',
      title: 'Productivity Hub',
      subtitle: '10+ mental models & tools',
      icon: Grid3X3,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/25',
      badge: '10 Tools'
    },
    {
      id: 'architecture',
      title: 'System Architecture',
      subtitle: 'Visual data flow & sync',
      icon: Cpu,
      color: 'text-indigo-500',
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/25',
      badge: 'Specs'
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center select-none">
          {/* Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Slide-Up Bottom Drawer */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="More workspaces and tools"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative w-full max-w-lg bg-[var(--bg-surface)] border-t border-[var(--border-default)] rounded-t-3xl shadow-2xl z-10 flex flex-col max-h-[85vh] overflow-hidden"
          >
            {/* Grabber Handle */}
            <div className="w-12 h-1.5 rounded-full bg-[var(--border-strong)] mx-auto mt-3 mb-1 shrink-0 opacity-70" />

            {/* Header */}
            <div className="px-5 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-bg)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-ink)] font-bold">
                  {user?.name ? user.name.slice(0, 2).toUpperCase() : 'PS'}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] leading-tight">
                    {user?.name || 'Sovereign User'}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] font-mono">
                    <Zap size={11} className="text-amber-500 fill-current" />
                    <span>More Workspaces & Tools</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer transition-all active:scale-95"
                aria-label="Close sheet"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="p-4 space-y-4 overflow-y-auto overflow-x-hidden no-scrollbar pb-8">
              
              {/* Quick Actions Row */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenQuickTask) onOpenQuickTask();
                  }}
                  className="p-2.5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] hover:border-[var(--accent-primary)]/50 flex flex-col items-center gap-1.5 text-center cursor-pointer active:scale-95 transition-all"
                >
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Plus size={16} strokeWidth={2.5} />
                  </div>
                  <span className="text-[11px] font-bold text-[var(--text-primary)]">Capture Task</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenQuickNote) onOpenQuickNote();
                    else onNavigateSection('notes');
                  }}
                  className="p-2.5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] hover:border-sky-500/50 flex flex-col items-center gap-1.5 text-center cursor-pointer active:scale-95 transition-all"
                >
                  <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <BookOpen size={16} strokeWidth={2.2} />
                  </div>
                  <span className="text-[11px] font-bold text-[var(--text-primary)]">New Note</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateSection('focus');
                  }}
                  className="p-2.5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] hover:border-red-500/50 flex flex-col items-center gap-1.5 text-center cursor-pointer active:scale-95 transition-all"
                >
                  <div className="w-8 h-8 rounded-xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center">
                    <Flame size={16} strokeWidth={2.2} />
                  </div>
                  <span className="text-[11px] font-bold text-[var(--text-primary)]">Deep Focus</span>
                </button>
              </div>

              {/* All Secondary Modules Grid */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] font-bold px-1">
                  Productivity Engines
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {secondaryModules.map((mod) => {
                    const ModIcon = mod.icon;
                    const isActive = activeSection === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => {
                          onNavigateSection(mod.id);
                          onClose();
                        }}
                        className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all cursor-pointer active:scale-97 min-h-[52px] ${
                          isActive
                            ? 'bg-[var(--accent-bg)] border-[var(--accent-border)] ring-1 ring-[var(--accent-primary)]/30'
                            : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] hover:border-[var(--border-hover)]'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-xl ${mod.bg} ${mod.color} flex items-center justify-center shrink-0 border ${mod.border}`}>
                          <ModIcon size={16} strokeWidth={2.2} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-1">
                            <span className="text-[11.5px] font-bold text-[var(--text-primary)] leading-snug line-clamp-2">
                              {mod.title}
                            </span>
                            {isActive && (
                              <CheckCircle2 size={12} className="text-[var(--accent-primary)] shrink-0 mt-0.5" />
                            )}
                          </div>
                          <p className="text-[10px] text-[var(--text-secondary)] truncate leading-tight mt-0.5">
                            {mod.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* AI Studio & System Utilities */}
              <div className="space-y-2 pt-1 border-t border-[var(--border-subtle)]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] font-bold px-1">
                  AI & System Settings
                </span>
                
                <div className="grid grid-cols-2 gap-2">
                  {onOpenPromptWise && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPromptWise();
                      }}
                      className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/25 text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
                    >
                      <Sparkles size={14} className="text-purple-500" />
                      <span>AI Studio (236+)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onNavigateSection('settings');
                      onClose();
                    }}
                    className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
                  >
                    <Settings size={14} className="text-[var(--text-secondary)]" />
                    <span>Settings</span>
                  </button>
                </div>

                {/* 3-Theme Switcher Pills */}
                <div className="p-2.5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">Theme Mode</span>
                  <div className="flex items-center gap-1 bg-[var(--bg-surface)] p-0.5 rounded-xl border border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => onSetThemeMode('full-dark')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                        themeMode === 'full-dark'
                          ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] font-bold'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <Moon size={11} />
                      <span>Dark</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetThemeMode('green-dark')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                        themeMode === 'green-dark'
                          ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] font-bold'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <Sparkles size={11} className="text-emerald-500" />
                      <span>Forest</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetThemeMode('light')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                        themeMode === 'light'
                          ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] font-bold'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <Sun size={11} />
                      <span>Light</span>
                    </button>
                  </div>
                </div>

                {/* Export & Data Backup */}
                {onOpenExport && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenExport();
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-medium text-[var(--text-secondary)] flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Download size={13} />
                    <span>Export / Backup Data (JSON & Markdown)</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
