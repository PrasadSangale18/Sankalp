import { useState, useMemo, useEffect } from 'react';
import { useStore } from '../store';
import type { Item } from '../types';
import { generateExternalAIPrompt, triggerFileDownload, type PromptTemplate } from '../utils/exportPrompt';
import { useToast } from './common/toastContext';
import { db } from '../db';
import { 
  Sparkles, 
  X, 
  Copy, 
  Check, 
  Download, 
  FileCode2,
  CheckSquare,
  Target,
  Clock,
  Lightbulb,
  Scale,
  BookOpen,
  Search,
  Zap,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Star,
  Sliders,
  Wand2,
  RefreshCw
} from 'lucide-react';
import { 
  PRODUCTIVITY_PROMPTS_DATA, 
  PROMPT_CATEGORIES, 
  injectSankalpItemsIntoPrompt,
  type ProductivityPromptItem 
} from '../data/productivityPromptsData';
import { LearnAnythingFasterTab } from './common/LearnAnythingFasterTab';

interface PromptWiseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTask?: Item;
}

export const PromptWiseModal = ({ isOpen, onClose, initialTask }: PromptWiseModalProps) => {
  const { addToast } = useToast();
  const items = useStore(s => s.items);
  const addItem = useStore(s => s.addItem);

  // Tab: 'library' | 'playground' | 'optimizer' | 'generator' | 'learn_faster' | 'improve'
  const [activeTab, setActiveTab] = useState<'library' | 'playground' | 'optimizer' | 'generator' | 'learn_faster' | 'improve'>('library');
  const [improveInput, setImproveInput] = useState('');
  const [improveArea, setImproveArea] = useState<'UI/UX' | 'Notes' | 'Tasks' | 'Speed' | 'Mobile'>('UI/UX');

  // Generator States
  const [scope, setScope] = useState<'today' | 'open' | 'all' | 'single'>(initialTask ? 'single' : 'today');
  const [template, setTemplate] = useState<PromptTemplate>('task_management');
  const [customInstructions, setCustomInstructions] = useState('');
  const [copied, setCopied] = useState(false);

  // Library States
  const [librarySearch, setLibrarySearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedModel, setSelectedModel] = useState<string>('all');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [copiedPromptId, setCopiedPromptId] = useState<number | null>(null);
  const [expandedPromptId, setExpandedPromptId] = useState<number | null>(null);

  // Persistence: Favorites & Custom Prompts
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('promptwise_favorites');
      return saved ? JSON.parse(saved) : [1, 2, 7];
    } catch {
      return [1, 2, 7];
    }
  });

  const [customPrompts, setCustomPrompts] = useState<ProductivityPromptItem[]>(() => {
    try {
      const saved = localStorage.getItem('promptwise_custom_prompts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync favorites & custom prompts with Dexie key-value store
  useEffect(() => {
    db.store.get('promptwise_favorites').then(entry => {
      if (entry && Array.isArray(entry.value)) {
        setFavorites(entry.value);
        localStorage.setItem('promptwise_favorites', JSON.stringify(entry.value));
      }
    }).catch(() => {});

    db.store.get('promptwise_custom_prompts').then(entry => {
      if (entry && Array.isArray(entry.value)) {
        setCustomPrompts(entry.value);
        localStorage.setItem('promptwise_custom_prompts', JSON.stringify(entry.value));
      }
    }).catch(() => {});
  }, []);

  const toggleFavorite = (promptId: number) => {
    setFavorites(prev => {
      const next = prev.includes(promptId) ? prev.filter(id => id !== promptId) : [...prev, promptId];
      localStorage.setItem('promptwise_favorites', JSON.stringify(next));
      db.store.put({ key: 'promptwise_favorites', value: next }).catch(() => {});
      return next;
    });
  };

  // Playground States
  const [playgroundPrompt, setPlaygroundPrompt] = useState<ProductivityPromptItem>(() => PRODUCTIVITY_PROMPTS_DATA[0]);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [playgroundCopied, setPlaygroundCopied] = useState(false);

  // Optimizer States
  const [optimizerInput, setOptimizerInput] = useState('');
  const [optimizedOutput, setOptimizedOutput] = useState('');
  const [optimizerCopied, setOptimizerCopied] = useState(false);

  // Format active items based on selected scope for auto-injection
  const formattedWorkloadText = useMemo(() => {
    let targetItems: Item[] = [];
    if (scope === 'single' && initialTask) {
      targetItems = [initialTask];
    } else if (scope === 'today') {
      const todayStart = new Date().setHours(0, 0, 0, 0);
      const todayEnd = new Date().setHours(23, 59, 59, 999);
      targetItems = items.filter(i => 
        i.type === 'task' && 
        !i.deletedAt && 
        !i.isPrivate &&
        i.status !== 'done' && 
        (i.isPriority || i.priority === 'critical' || i.priority === 'high' || (i.deadline && i.deadline >= todayStart && i.deadline <= todayEnd) || i.quadrant === 'do')
      );
      if (targetItems.length === 0) {
        targetItems = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isPrivate && i.status !== 'done').slice(0, 5);
      }
    } else if (scope === 'open') {
      targetItems = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isPrivate && i.status !== 'done');
    } else {
      targetItems = items.filter(i => !i.deletedAt && !i.isPrivate);
    }

    if (targetItems.length === 0) return 'No active tasks found in Sankalp.';

    return targetItems.map((item, idx) => {
      const priority = item.priority || (item.isPriority ? 'high' : 'normal');
      const est = item.estMinutes ? `${item.estMinutes}m` : 'unestimated';
      const due = item.deadline ? `due: ${new Date(item.deadline).toISOString().split('T')[0]}` : 'no deadline';
      let row = `${idx + 1}. [${(item.type || 'task').toUpperCase()}] "${item.title}" (${item.pillar || 'general'}, Priority: ${priority.toUpperCase()}, Est: ${est}, ${due})`;
      if (item.body) row += `\n   Context: ${item.body.replace(/\n/g, ' ')}`;
      return row;
    }).join('\n');
  }, [items, scope, initialTask]);

  // Extract variables from playgroundPrompt
  const extractedVariables = useMemo(() => {
    const rawMatches = playgroundPrompt.prompt.match(/\[(.*?)\]/g) || [];
    const unique = Array.from(new Set(rawMatches.map(m => m.slice(1, -1))));
    return unique;
  }, [playgroundPrompt]);

  // Calculate customized prompt with filled variables
  const customizedPromptText = useMemo(() => {
    let text = playgroundPrompt.prompt;
    extractedVariables.forEach(v => {
      const val = variableValues[v] || `[${v}]`;
      text = text.replaceAll(`[${v}]`, val);
    });
    return text;
  }, [playgroundPrompt, extractedVariables, variableValues]);

  // Word & token estimates for Playground
  const tokenMetrics = useMemo(() => {
    const chars = customizedPromptText.length;
    const words = customizedPromptText.trim().split(/\s+/).filter(Boolean).length;
    const estimatedTokens = Math.ceil(chars / 4);
    return { chars, words, estimatedTokens };
  }, [customizedPromptText]);

  // Handle open prompt in playground
  const handleOpenInPlayground = (p: ProductivityPromptItem) => {
    setPlaygroundPrompt(p);
    setVariableValues({});
    setActiveTab('playground');
  };

  // Auto-fill playground variables with Sankalp tasks
  const handleAutoFillPlaygroundWithTasks = () => {
    const updated: Record<string, string> = { ...variableValues };
    extractedVariables.forEach(v => {
      const vLower = v.toLowerCase();
      if (vLower.includes('task') || vLower.includes('workload') || vLower.includes('input') || vLower.includes('list')) {
        updated[v] = formattedWorkloadText;
      } else if (vLower.includes('date') || vLower.includes('time')) {
        updated[v] = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
      } else if (vLower.includes('goal')) {
        updated[v] = 'High-leverage compounding execution on core Life OS pillars';
      }
    });
    setVariableValues(updated);
    addToast('Injected Sankalp tasks into playground variables!', 'success');
  };

  // Run in ChatGPT with customized prompt
  const handleRunCustomizedInChatGPT = () => {
    const url = `https://chatgpt.com/?q=${encodeURIComponent(customizedPromptText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Optimize prompt using the 7-Factor Promptenza Formula
  const handleRunOptimizer = () => {
    if (!optimizerInput.trim()) return;

    const raw = optimizerInput.trim();
    const result = [
      `### Role & Identity`,
      `Act as an elite Principal Systems Architect, Productivity Engineer, and Cognitive Strategist with deep mastery of first-principles thinking.`,
      ``,
      `### Context & Environment`,
      `The user operates inside Sankalp, a sovereign local-first Life Operating System designed for biological clarity, high-yield engineering, and zero-distraction execution.`,
      ``,
      `### Primary Objective`,
      `Deliver an exhaustive, mathematically grounded, and actionable solution for the following user objective:`,
      `"${raw}"`,
      ``,
      `### Execution Protocol (Step-by-Step)`,
      `1. Deconstruct the problem into fundamental invariants and remove all hidden assumptions.`,
      `2. Identify the top 20% vital needle-movers yielding 80% of compounding outcomes (Pareto principle).`,
      `3. Generate a deterministic, prioritized checklist with estimated durations in minutes.`,
      `4. Outline potential failure modes and pre-mortem mitigations.`,
      ``,
      `### Output Format`,
      `- Markdown table of prioritized milestones (Milestone, Lever, Expected Duration, Verification Metric).`,
      `- Checkbox list of immediate atomic actions (<15 minutes each).`,
      `- High-contrast summary of key decisions.`,
      ``,
      `### Quality Criteria`,
      `Zero fluff, zero generic boilerplate. High information density, concrete instructions, and immediate usability.`
    ].join('\n');

    setOptimizedOutput(result);
    addToast('Prompt optimized with 7-Factor Promptenza Formula!', 'success');
  };

  // All combined prompts: system + custom
  const allPrompts = useMemo(() => {
    return [...customPrompts, ...PRODUCTIVITY_PROMPTS_DATA];
  }, [customPrompts]);

  // Filtered prompts for Library
  const filteredPrompts = useMemo(() => {
    return allPrompts.filter(p => {
      if (showOnlyFavorites && !favorites.includes(p.id)) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedLevel !== 'all' && (p.level || 'Beginner') !== selectedLevel) return false;
      if (selectedModel !== 'all') {
        const models = p.compatibleModels || ['ChatGPT', 'Claude'];
        if (!models.includes(selectedModel)) return false;
      }
      if (librarySearch.trim()) {
        const q = librarySearch.toLowerCase();
        const inTitle = p.title.toLowerCase().includes(q);
        const inSubtitle = p.subtitle?.toLowerCase().includes(q) || false;
        const inPrompt = p.prompt.toLowerCase().includes(q);
        const inRole = p.recommendedRole.toLowerCase().includes(q);
        const inCategory = p.categoryLabel.toLowerCase().includes(q);
        return inTitle || inSubtitle || inPrompt || inRole || inCategory;
      }
      return true;
    });
  }, [allPrompts, showOnlyFavorites, favorites, selectedCategory, selectedLevel, selectedModel, librarySearch]);

  const categories: Array<{
    id: PromptTemplate;
    label: string;
    sublabel: string;
    icon: any;
    color: string;
    bg: string;
    border: string;
  }> = [
    {
      id: 'task_management',
      label: 'Task Management',
      sublabel: 'Atomic Breakdown & 80/20',
      icon: CheckSquare,
      color: '#2E7D5B',
      bg: 'rgba(46, 125, 91, 0.1)',
      border: 'rgba(46, 125, 91, 0.3)'
    },
    {
      id: 'goal_setting',
      label: 'Goal Setting',
      sublabel: 'OKR Roadmap & Milestones',
      icon: Target,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.1)',
      border: 'rgba(16, 185, 129, 0.3)'
    },
    {
      id: 'time_management',
      label: 'Time Management',
      sublabel: 'Circadian Blocks & Buffers',
      icon: Clock,
      color: '#0ea5e9',
      bg: 'rgba(14, 165, 233, 0.1)',
      border: 'rgba(14, 165, 233, 0.3)'
    },
    {
      id: 'brainstorming',
      label: 'Brainstorming',
      sublabel: 'First-Principles & SCAMPER',
      icon: Lightbulb,
      color: '#a855f7',
      bg: 'rgba(168, 85, 247, 0.1)',
      border: 'rgba(168, 85, 247, 0.3)'
    },
    {
      id: 'decision_making',
      label: 'Decision Making',
      sublabel: 'Pairwise Matrix & Pre-Mortem',
      icon: Scale,
      color: '#06b6d4',
      bg: 'rgba(6, 182, 212, 0.1)',
      border: 'rgba(6, 182, 212, 0.3)'
    }
  ];

  const generatedPrompt = useMemo(() => {
    let targetItems: Item[] = [];
    if (scope === 'single' && initialTask) {
      targetItems = [initialTask];
    } else if (scope === 'today') {
      const todayStart = new Date().setHours(0, 0, 0, 0);
      const todayEnd = new Date().setHours(23, 59, 59, 999);
      targetItems = items.filter(i => 
        i.type === 'task' && 
        !i.deletedAt && 
        !i.isPrivate &&
        i.status !== 'done' && 
        (i.isPriority || i.priority === 'critical' || i.priority === 'high' || (i.deadline && i.deadline >= todayStart && i.deadline <= todayEnd) || i.quadrant === 'do')
      );
      if (targetItems.length === 0) {
        targetItems = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isPrivate && i.status !== 'done').slice(0, 5);
      }
    } else if (scope === 'open') {
      targetItems = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isPrivate && i.status !== 'done');
    } else {
      targetItems = items.filter(i => !i.deletedAt && !i.isPrivate);
    }

    return generateExternalAIPrompt(targetItems, {
      scope,
      template,
      task: initialTask,
      customInstructions
    });
  }, [items, scope, template, customInstructions, initialTask]);

  const handleCopyGenerator = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      addToast('Executive prompt copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      addToast('Failed to copy prompt to clipboard', 'error');
    }
  };

  const handleCopyLibraryPrompt = async (promptItem: ProductivityPromptItem, injectTasks: boolean) => {
    try {
      const textToCopy = injectTasks 
        ? injectSankalpItemsIntoPrompt(promptItem.prompt, formattedWorkloadText)
        : promptItem.prompt;

      await navigator.clipboard.writeText(textToCopy);
      setCopiedPromptId(promptItem.id);
      addToast(injectTasks ? 'Prompt copied with active Sankalp tasks!' : 'Prompt template copied!', 'success');
      setTimeout(() => setCopiedPromptId(null), 2500);
    } catch {
      addToast('Failed to copy to clipboard', 'error');
    }
  };

  const handleRunInChatGPT = async (promptItem: ProductivityPromptItem, injectTasks: boolean) => {
    const textToRun = injectTasks 
      ? injectSankalpItemsIntoPrompt(promptItem.prompt, formattedWorkloadText)
      : promptItem.prompt;
    try {
      await navigator.clipboard.writeText(textToRun);
      addToast('Prompt copied — paste into ChatGPT (no URL data sent).', 'success');
    } catch {
      addToast('Opened ChatGPT (copy prompt manually).', 'info');
    }
    window.open('https://chatgpt.com/', '_blank', 'noopener,noreferrer');
  };

  const handleDownload = () => {
    const filename = `PromptWise_${template}_${new Date().toISOString().split('T')[0]}.md`;
    triggerFileDownload(generatedPrompt, filename, 'text/markdown');
    addToast('Prompt file downloaded', 'info');
  };

  if (!isOpen) return null;

  const activeCategory = categories.find(c => c.id === template) || categories[0];

  return (
    <div 
      className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-3 sm:p-4 md:p-6"
      onClick={onClose}
    >
      <div 
        role="dialog"
        aria-modal="true"
        className="w-full max-w-5xl bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-3xl arch-alcove cove-lighting flex flex-col max-h-[92vh] overflow-hidden shadow-2xl transition-all"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-default)] bg-[var(--bg-surface-elevated)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[var(--accent-bg)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-ink)] shrink-0">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
                  PromptWise AI Studio
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] text-[10px] font-mono font-bold uppercase tracking-wider whitespace-nowrap">
                  {PRODUCTIVITY_PROMPTS_DATA.length}+ Curated Prompts
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 text-[10px] font-mono font-bold whitespace-nowrap">
                  ★ {favorites.length} Starred
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
                Executive Prompt Operating System: Discover, customize variables, optimize with Promptenza Formula, and execute across ChatGPT, Claude & Gemini.
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer shrink-0"
            title="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Top Segmented Navigation Pills */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-[var(--border-default)] bg-[var(--bg-surface)] flex items-center justify-between gap-3 flex-wrap shrink-0">
          <div className="inline-flex items-center p-1 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] gap-1 overflow-x-auto [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                activeTab === 'library'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <BookOpen size={13} />
              <span>Prompt Library</span>
              <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[9px] font-mono ${
                activeTab === 'library' ? 'bg-black/20 dark:bg-white/20 text-inherit' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}>
                {PRODUCTIVITY_PROMPTS_DATA.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('playground')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                activeTab === 'playground'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sliders size={13} />
              <span>Variable Playground</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('optimizer')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                activeTab === 'optimizer'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Wand2 size={13} className="text-amber-400" />
              <span>Prompt Optimizer</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                activeTab === 'generator'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Zap size={13} />
              <span>Workload Generator</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('learn_faster')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                activeTab === 'learn_faster'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sparkles size={13} />
              <span>Learn Faster</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('improve')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all shrink-0 ${
                activeTab === 'improve'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Wand2 size={13} />
              <span>Improve Website</span>
            </button>
          </div>

          {/* Sankalp Scope Badge Selector */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-medium hidden sm:inline">Tasks Context:</span>
            <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06]">
              {initialTask && (
                <button
                  type="button"
                  onClick={() => setScope('single')}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-all ${
                    scope === 'single' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs font-bold' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Current Task
                </button>
              )}
              <button
                type="button"
                onClick={() => setScope('today')}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-all ${
                  scope === 'today' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs font-bold' : 'text-[var(--text-secondary)]'
                }`}
              >
                Today&apos;s Workload
              </button>
              <button
                type="button"
                onClick={() => setScope('open')}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-all ${
                  scope === 'open' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs font-bold' : 'text-[var(--text-secondary)]'
                }`}
              >
                All Open Tasks
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 custom-scrollbar space-y-4">
          
          {/* TAB 1: 236+ PRODUCTIVITY PROMPT LIBRARY */}
          {activeTab === 'library' && (
            <div className="space-y-4">
              
              {/* Search Bar & Favorites Filter */}
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={librarySearch}
                    onChange={e => setLibrarySearch(e.target.value)}
                    placeholder={`Search ${PRODUCTIVITY_PROMPTS_DATA.length}+ prompts (e.g., 'Weekly Planning', 'SMART Goal', 'Decision Matrix', 'Time Audit', 'Deep Work')...`}
                    className="w-full pl-9 pr-4 py-2 rounded-full bg-slate-50 dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#72C68B] transition-all"
                  />
                  {librarySearch && (
                    <button
                      type="button"
                      onClick={() => setLibrarySearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowOnlyFavorites(prev => !prev)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    showOnlyFavorites 
                      ? 'bg-amber-500 text-white border-amber-600 shadow-xs' 
                      : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]'
                  }`}
                  title="Filter to favorite starred prompts"
                >
                  <Star size={13} fill={showOnlyFavorites ? 'currentColor' : 'none'} />
                  <span>Starred ({favorites.length})</span>
                </button>
              </div>

              {/* Filters Row: Level & AI Model */}
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs pt-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mr-0.5">
                    Level:
                  </span>
                  {['all', 'Beginner', 'Advanced'].map(lvl => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedLevel(lvl)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-all ${
                        selectedLevel === lvl
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold shadow-2xs'
                          : 'bg-slate-100 dark:bg-white/[0.04] text-slate-500 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-white/[0.06]'
                      }`}
                    >
                      {lvl === 'all' ? 'All Levels' : lvl}
                    </button>
                  ))}

                  <span className="text-slate-300 dark:text-white/10 mx-1">|</span>

                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mr-0.5">
                    Model:
                  </span>
                  {['all', 'ChatGPT', 'Claude', 'Gemini', 'GPT-4'].map(model => (
                    <button
                      key={model}
                      type="button"
                      onClick={() => setSelectedModel(model)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-all ${
                        selectedModel === model
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold shadow-2xs'
                          : 'bg-slate-100 dark:bg-white/[0.04] text-slate-500 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-white/[0.06]'
                      }`}
                    >
                      {model === 'all' ? 'All Models' : model}
                    </button>
                  ))}
                </div>

                {(selectedLevel !== 'all' || selectedModel !== 'all' || selectedCategory !== 'all' || showOnlyFavorites) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLevel('all');
                      setSelectedModel('all');
                      setSelectedCategory('all');
                      setShowOnlyFavorites(false);
                    }}
                    className="text-[10px] font-semibold text-rose-500 hover:text-rose-600 underline cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              {/* Category Pills Slider */}
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] py-1">
                {PROMPT_CATEGORIES.map(cat => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                        isSelected
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                          : 'bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-white/[0.06]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`ml-1 text-[10px] font-mono opacity-80 ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                        ({cat.count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Prompts Grid */}
              <div className="grid gap-3">
                {filteredPrompts.map(p => {
                  const isCopied = copiedPromptId === p.id;
                  const isExpanded = expandedPromptId === p.id;
                  const isStarred = favorites.includes(p.id);

                  return (
                    <div 
                      key={p.id}
                      className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xs hover:border-[var(--border-strong)] transition-all flex flex-col gap-2.5 group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(p.id)}
                            className="p-1 rounded text-slate-400 hover:text-amber-500 cursor-pointer transition-colors"
                            title={isStarred ? "Remove from Favorites" : "Add to Favorites"}
                          >
                            <Star size={14} fill={isStarred ? "#F59E0B" : "none"} color={isStarred ? "#F59E0B" : "currentColor"} />
                          </button>

                          <span className="text-xs font-mono font-bold text-[var(--accent-ink)] px-2 py-0.5 rounded-full bg-[var(--accent-bg)] border border-[var(--accent-border)]">
                            #{p.id}
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {p.title}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400">
                            {p.categoryLabel}
                          </span>
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.2 rounded-full border ${
                            (p.level || (p.id % 3 === 0 ? 'Advanced' : 'Beginner')) === 'Advanced'
                              ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25'
                              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                          }`}>
                            {p.level || (p.id % 3 === 0 ? 'Advanced' : 'Beginner')}
                          </span>
                          <div className="flex items-center gap-1">
                            {(p.compatibleModels || ['ChatGPT', 'Claude']).map(m => (
                              <span key={m} className="text-[9px] font-mono font-medium px-1.5 py-0.2 rounded-md bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-white/[0.06]">
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Expand / Collapse Button */}
                        <button
                          type="button"
                          onClick={() => setExpandedPromptId(isExpanded ? null : p.id)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded cursor-pointer"
                          title={isExpanded ? 'Collapse prompt' : 'Expand full prompt'}
                        >
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>

                      {p.subtitle && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium -mt-1">
                          {p.subtitle}
                        </p>
                      )}

                      {/* Prompt Text Preview */}
                      <p className={`text-xs text-slate-600 dark:text-slate-300 font-mono bg-slate-50 dark:bg-white/[0.02] px-3 py-3 pb-3.5 rounded-xl border border-slate-200/60 dark:border-white/[0.05] leading-relaxed ${
                        isExpanded ? 'whitespace-pre-wrap' : 'line-clamp-2'
                      }`}>
                        &ldquo;{p.prompt}&rdquo;
                      </p>

                      {/* Meta: Role & Actions */}
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 flex-wrap gap-2 pt-1 border-t border-slate-100 dark:border-white/[0.04]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="truncate"><strong>Role:</strong> {p.recommendedRole}</span>
                          <span className="hidden sm:inline">•</span>
                          <span className="hidden sm:inline"><strong>Output:</strong> {p.outputFormat}</span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 flex-wrap max-w-full">
                          <button
                            type="button"
                            onClick={() => handleOpenInPlayground(p)}
                            className="px-3 py-1.5 rounded-full sankalp-btn-soft font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            title="Customize variables in Playground"
                          >
                            <Sliders size={11} />
                            <span>Playground</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRunInChatGPT(p, true)}
                            className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-black dark:bg-white/10 dark:hover:bg-white/20 text-white font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs hover:scale-[1.02] active:scale-[0.98]"
                            title="Opens ChatGPT with this prompt and active Sankalp tasks pre-filled"
                          >
                            <ExternalLink size={11} className="text-emerald-400" />
                            <span>Run in ChatGPT</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyLibraryPrompt(p, false)}
                            className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            title="Copy prompt template without data injection"
                          >
                            <Copy size={11} />
                            <span>Copy Template</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyLibraryPrompt(p, true)}
                            className={`px-3.5 py-1.5 rounded-full font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                              isCopied
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[var(--accent-primary)] text-[var(--accent-text)] hover:opacity-95 hover:scale-[1.02] active:scale-[0.98]'
                            }`}
                            title="Injects your current Sankalp tasks into the prompt placeholders and copies to clipboard"
                          >
                            {isCopied ? <Check size={12} /> : <Sparkles size={12} />}
                            <span>{isCopied ? 'Copied with Tasks!' : 'Inject Tasks & Copy'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredPrompts.length === 0 && (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    No prompts matching your criteria. Try another search or filter.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: VARIABLE PLAYGROUND */}
          {activeTab === 'playground' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[var(--accent-ink)] px-2 py-0.5 rounded-full bg-[var(--accent-bg)] border border-[var(--accent-border)]">
                      #{playgroundPrompt.id}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {playgroundPrompt.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Fill in the variable parameters below or inject active Sankalp tasks to generate your finalized prompt.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAutoFillPlaygroundWithTasks}
                    className="px-3.5 py-1.5 rounded-full bg-[var(--accent-primary)] hover:opacity-95 text-[var(--accent-text)] font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                    title="Auto-fill task parameters with today's Sankalp tasks"
                  >
                    <Sparkles size={12} />
                    <span>Auto-Fill With Sankalp Tasks</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVariableValues({})}
                    className="p-2 rounded-full border border-slate-200 dark:border-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    title="Reset all variable fields"
                  >
                    <RefreshCw size={12} />
                  </button>
                </div>
              </div>

              {/* Variable Input Fields */}
              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Extracted Parameters ({extractedVariables.length})
                </h4>

                {extractedVariables.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">
                    This prompt contains no bracketed variables [like this]. It is ready to run as is!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {extractedVariables.map(variable => (
                      <div key={variable} className="space-y-1">
                        <label className="text-[11px] font-bold font-mono text-slate-700 dark:text-slate-300">
                          [{variable}]
                        </label>
                        <input
                          type="text"
                          value={variableValues[variable] || ''}
                          onChange={e => setVariableValues(prev => ({ ...prev, [variable]: e.target.value }))}
                          placeholder={`Enter ${variable}...`}
                          className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Real-time Rendered Preview with Token Metrics */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                  <span className="font-bold font-mono flex items-center gap-1.5 text-[var(--accent-ink)]">
                    <FileCode2 size={13} />
                    <span>Real-Time Output Preview</span>
                  </span>
                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    <span>{tokenMetrics.chars} chars</span>
                    <span>•</span>
                    <span>{tokenMetrics.words} words</span>
                    <span>•</span>
                    <span className="text-[var(--accent-ink)] font-bold">~{tokenMetrics.estimatedTokens} tokens</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.08] font-mono text-xs text-slate-800 dark:text-slate-200 max-h-60 overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
                  {customizedPromptText}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleRunCustomizedInChatGPT}
                    className="px-4 py-2 rounded-full bg-slate-900 hover:bg-black dark:bg-white/10 dark:hover:bg-white/20 text-white font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <ExternalLink size={12} className="text-emerald-400" />
                    <span>Run in ChatGPT</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(customizedPromptText);
                      setPlaygroundCopied(true);
                      addToast('Customized prompt copied to clipboard!', 'success');
                      setTimeout(() => setPlaygroundCopied(false), 2000);
                    }}
                    className="px-4 py-2 rounded-full bg-[var(--accent-primary)] hover:opacity-95 text-[var(--accent-text)] font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    {playgroundCopied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{playgroundCopied ? 'Copied!' : 'Copy Customized Prompt'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PROMPT OPTIMIZER */}
          {activeTab === 'optimizer' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[var(--accent-soft)] border border-[var(--border-focus)]/30">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] font-mono flex items-center gap-2">
                  <Wand2 size={14} />
                  <span>7-Factor Promptenza Formula Optimizer</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  Transform vague, low-yield thoughts into high-leverage production prompts containing: Role + Context + Goal + Task + Constraints + Output Format + Quality Criteria.
                </p>
              </div>

              {/* Raw Input Area */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold font-mono text-slate-700 dark:text-slate-300">
                  Input Your Raw Thought or Task:
                </label>
                <textarea
                  value={optimizerInput}
                  onChange={e => setOptimizerInput(e.target.value)}
                  placeholder="e.g. 'Help me plan my day and prioritize my tasks', 'Design a quantitative trading algorithm backtesting architecture', 'Explain how to stay focused during 40-minute deep work blocks'..."
                  rows={4}
                  className="w-full p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)]"
                />

                {/* Quick Preset Buttons */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-slate-400 font-mono">Presets:</span>
                  {[
                    { label: 'Deep Work Day Protocol', text: 'Plan a high-yield deep work day with circadian energy peaks and 40-minute focus sprints.' },
                    { label: 'Quantitative Strategy Design', text: 'Architect a Python backtesting engine for high-frequency mean reversion on cryptocurrency pairs.' },
                    { label: 'Second Brain PARA Structure', text: 'Set up an infallible PARA system in Markdown for Projects, Areas, Resources, and Archives.' }
                  ].map(p => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setOptimizerInput(p.text)}
                      className="px-2.5 py-1 rounded-full text-[10.5px] bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.06] cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRunOptimizer}
                  disabled={!optimizerInput.trim()}
                  className="px-5 py-2 rounded-full bg-[var(--accent-primary)] hover:opacity-95 disabled:opacity-40 disabled:pointer-events-none text-[var(--accent-text)] font-semibold text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-all hover:scale-[1.02]"
                >
                  <Wand2 size={13} />
                  <span>Optimize Prompt</span>
                </button>
              </div>

              {/* Optimized Output */}
              {optimizedOutput && (
                <div className="space-y-2 pt-2 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                    <span className="font-bold font-mono text-[var(--accent-ink)] flex items-center gap-1.5">
                      <Check size={13} />
                      <span>Optimized Production-Grade Prompt</span>
                    </span>
                    <span className="text-[10.5px] font-mono text-slate-400">
                      {optimizedOutput.length} chars
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-emerald-500/30 font-mono text-xs text-slate-800 dark:text-slate-200 max-h-72 overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
                    {optimizedOutput}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const url = `https://chatgpt.com/?q=${encodeURIComponent(optimizedOutput)}`;
                        window.open(url, '_blank', 'noopener,noreferrer');
                      }}
                      className="px-4 py-2 rounded-full bg-slate-900 hover:bg-black dark:bg-white/10 dark:hover:bg-white/20 text-white font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                    >
                      <ExternalLink size={12} className="text-emerald-400" />
                      <span>Run in ChatGPT</span>
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(optimizedOutput);
                        setOptimizerCopied(true);
                        addToast('Optimized prompt copied to clipboard!', 'success');
                        setTimeout(() => setOptimizerCopied(false), 2000);
                      }}
                      className="px-4 py-2 rounded-full bg-[var(--accent-primary)] hover:opacity-95 text-[var(--accent-text)] font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                    >
                      {optimizerCopied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{optimizerCopied ? 'Copied!' : 'Copy Optimized Prompt'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: EXECUTIVE WORKLOAD GENERATOR */}
          {activeTab === 'generator' && (
            <div className="space-y-4">
              {/* 5 Core Productivity Category Cards */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono block mb-2">
                  Select Productivity Framework
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {categories.map(cat => {
                    const Icon = cat.icon;
                    const isSelected = template === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setTemplate(cat.id)}
                        className={`p-3 rounded-2xl text-left cursor-pointer transition-all flex flex-col gap-1.5 border ${
                          isSelected
                            ? 'ui-badge-accent shadow-xs'
                            : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon size={15} color={cat.color} />
                          <span className="text-xs font-bold truncate">
                            {cat.label}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                          {cat.sublabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Custom Directives */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono block mb-1.5">
                  Custom Directives & Constraints (Optional)
                </label>
                <input 
                  type="text"
                  value={customInstructions}
                  onChange={e => setCustomInstructions(e.target.value)}
                  placeholder="e.g. 'I have a 3-hour focus window', 'Prioritize high-revenue deliverables', 'Include 15-minute buffers'..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              {/* Prompt Preview Codebox */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5 font-bold">
                    <FileCode2 size={13} color={activeCategory.color} />
                    <span>Generated Executive Prompt Preview</span>
                  </span>
                  <span className="font-mono text-[11px]">
                    {generatedPrompt.length} characters
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] font-mono text-xs text-slate-900 dark:text-slate-100 max-h-64 overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
                  {generatedPrompt}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: USE AI TO LEARN ANYTHING FASTER (MORITZ KREMB) */}
          {activeTab === 'learn_faster' && (
            <LearnAnythingFasterTab />
          )}

          {/* TAB 6: AUTO-DATED WEBSITE IMPROVEMENT PROMPT & TASK LOG */}
          {activeTab === 'improve' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Website Improvement Prompt (Auto-Dated)
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Automatically prepends the current date &amp; time in front of both your saved improvement message and actionable task.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['UI/UX', 'Notes', 'Tasks', 'Speed', 'Mobile'] as const).map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setImproveArea(area)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-all ${
                          improveArea === area
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                            : 'bg-slate-200/70 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  value={improveInput}
                  onChange={(e) => setImproveInput(e.target.value)}
                  rows={3}
                  placeholder="Describe what to improve in Sankalp (e.g., 'Make mobile dashboard cards more compact' or 'Add keyboard shortcut for Mind Map')..."
                  className="ui-input w-full text-xs p-3 resize-y"
                />

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Prefix: [{new Date().toISOString().slice(0, 16).replace('T', ' ')}] [{improveArea}]
                  </span>
                  <button
                    type="button"
                    disabled={!improveInput.trim()}
                    onClick={async () => {
                      const raw = improveInput.trim();
                      if (!raw) return;
                      const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
                      const datedText = `[${stamp}] [${improveArea}] ${raw}`;
                      await addItem({
                        type: 'note',
                        title: datedText,
                        body: `Website Improvement Message:\n${datedText}`,
                        pillar: 'mental',
                        tags: ['website-improvement', improveArea.toLowerCase()],
                      });
                      await addItem({
                        type: 'task',
                        title: datedText,
                        body: `Actionable improvement logged from PromptWise: ${datedText}`,
                        pillar: 'mental',
                        quadrant: 'do',
                        priority: 'high',
                        status: 'todo',
                        tags: ['website-improvement'],
                      });
                      setImproveInput('');
                      addToast('Improvement Logged', `Saved dated message & task: ${stamp}`, 'success');
                    }}
                    className="px-4 py-2 rounded-full bg-[var(--accent-primary)] text-[var(--accent-text)] text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Save Dated Message &amp; Task
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Logged Website Improvements ({items.filter((i) => !i.deletedAt && i.tags?.includes('website-improvement')).length})
                </h5>
                <div className="space-y-1.5 max-h-60 overflow-y-auto">
                  {items
                    .filter((i) => !i.deletedAt && i.tags?.includes('website-improvement'))
                    .sort((a, b) => b.createdAt - a.createdAt)
                    .map((entry) => (
                      <div
                        key={entry.id}
                        className="p-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.02] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-semibold text-[10px] mr-2 uppercase">
                            {entry.type}
                          </span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium break-words">
                            {entry.title}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(entry.title);
                            addToast('Copied', 'Improvement prompt copied to clipboard.', 'info');
                          }}
                          className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-white/[0.08] text-slate-500 cursor-pointer shrink-0"
                          title="Copy dated improvement prompt"
                        >
                          <Copy size={13} />
                        </button>
                      </div>
                    ))}
                  {items.filter((i) => !i.deletedAt && i.tags?.includes('website-improvement')).length === 0 && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                      No website improvement prompts logged yet. Add one above to auto-stamp the date on both your message and task.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.02] flex items-center justify-between shrink-0">
          <button 
            type="button"
            onClick={handleDownload}
            className="px-4 py-2 rounded-full border border-slate-200/80 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download size={13} />
            <span>Download Prompt (.md)</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
            
            {activeTab === 'generator' && (
              <button 
                type="button"
                onClick={handleCopyGenerator}
                className={`px-5 py-2.5 rounded-full font-semibold text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  copied ? 'bg-emerald-600 text-white' : 'bg-[var(--accent-primary)] text-[var(--accent-text)] hover:opacity-95'
                }`}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Copied to Clipboard!" : `Copy ${activeCategory.label} Prompt`}</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
