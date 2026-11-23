import { useState, useMemo } from 'react';
import { useStore } from '../store';
import type { Item } from '../types';
import { generateExternalAIPrompt, triggerFileDownload, type PromptTemplate } from '../utils/exportPrompt';
import { useToast } from './common/toastContext';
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
  ExternalLink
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

  // Tab: 'generator' | 'library' | 'learn_faster'
  const [activeTab, setActiveTab] = useState<'generator' | 'library' | 'learn_faster'>('library');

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
  const [copiedPromptId, setCopiedPromptId] = useState<number | null>(null);
  const [expandedPromptId, setExpandedPromptId] = useState<number | null>(null);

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
        i.status !== 'done' && 
        (i.isPriority || i.priority === 'critical' || i.priority === 'high' || (i.deadline && i.deadline >= todayStart && i.deadline <= todayEnd) || i.quadrant === 'do')
      );
      if (targetItems.length === 0) {
        targetItems = items.filter(i => i.type === 'task' && !i.deletedAt && i.status !== 'done').slice(0, 5);
      }
    } else if (scope === 'open') {
      targetItems = items.filter(i => i.type === 'task' && !i.deletedAt && i.status !== 'done');
    } else {
      targetItems = items.filter(i => !i.deletedAt);
    }

    if (targetItems.length === 0) return 'No active tasks found in SANKALP.';

    return targetItems.map((item, idx) => {
      const priority = item.priority || (item.isPriority ? 'high' : 'normal');
      const est = item.estMinutes ? `${item.estMinutes}m` : 'unestimated';
      const due = item.deadline ? `due: ${new Date(item.deadline).toISOString().split('T')[0]}` : 'no deadline';
      let row = `${idx + 1}. [${(item.type || 'task').toUpperCase()}] "${item.title}" (${item.pillar || 'general'}, Priority: ${priority.toUpperCase()}, Est: ${est}, ${due})`;
      if (item.body) row += `\n   Context: ${item.body.replace(/\n/g, ' ')}`;
      return row;
    }).join('\n');
  }, [items, scope, initialTask]);

  const generatedPrompt = useMemo(() => {
    return generateExternalAIPrompt(items, {
      scope: initialTask && scope === 'single' ? 'single' : scope,
      template,
      task: initialTask,
      customInstructions: customInstructions.trim() || undefined
    });
  }, [items, scope, template, initialTask, customInstructions]);

  // Filter 146+ Prompts
  const filteredPrompts = useMemo(() => {
    return PRODUCTIVITY_PROMPTS_DATA.filter(p => {
      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      if (!matchesCat) return false;

      const pLevel = p.level || (p.id % 3 === 0 ? 'Advanced' : 'Beginner');
      if (selectedLevel !== 'all' && pLevel !== selectedLevel) return false;

      const pModels = p.compatibleModels || ['ChatGPT', 'Claude', 'Gemini'];
      if (selectedModel !== 'all' && !pModels.includes(selectedModel)) return false;

      if (!librarySearch.trim()) return true;
      const q = librarySearch.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        (p.subtitle && p.subtitle.toLowerCase().includes(q)) ||
        p.prompt.toLowerCase().includes(q) ||
        p.outputFormat.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, selectedLevel, selectedModel, librarySearch]);

  if (!isOpen) return null;

  const handleCopyGenerator = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      addToast('Prompt Copied', 'Prompt copied to clipboard. Ready for ChatGPT, Claude, Gemini, or DeepSeek.', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      addToast('Copy Failed', 'Unable to copy to clipboard.', 'error');
    }
  };

  const handleRunInChatGPT = async (promptItem: ProductivityPromptItem, injectItems = true) => {
    try {
      let finalPrompt = `Act as: ${promptItem.recommendedRole}\n\n${promptItem.prompt}\n\nDesired Output Format: ${promptItem.outputFormat}`;
      if (injectItems) {
        finalPrompt = injectSankalpItemsIntoPrompt(finalPrompt, formattedWorkloadText);
      }
      await navigator.clipboard.writeText(finalPrompt);
      addToast(
        'Prompt Copied & Launching ChatGPT',
        `Prompt #${promptItem.id} copied to clipboard! Opening ChatGPT in a new tab...`,
        'success'
      );
      const url = `https://chatgpt.com/?q=${encodeURIComponent(finalPrompt)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      addToast('Launch Failed', 'Unable to copy or open ChatGPT.', 'error');
    }
  };

  const handleCopyLibraryPrompt = async (promptItem: ProductivityPromptItem, injectItems: boolean) => {
    try {
      let finalPrompt = `Act as: ${promptItem.recommendedRole}\n\n${promptItem.prompt}\n\nDesired Output Format: ${promptItem.outputFormat}`;
      if (injectItems) {
        finalPrompt = injectSankalpItemsIntoPrompt(finalPrompt, formattedWorkloadText);
      }
      await navigator.clipboard.writeText(finalPrompt);
      setCopiedPromptId(promptItem.id);
      addToast(
        injectItems ? 'SANKALP Tasks Injected & Copied' : 'Prompt Template Copied',
        `Prompt #${promptItem.id} "${promptItem.title}" is ready to paste into ChatGPT.`,
        'success'
      );
      setTimeout(() => setCopiedPromptId(null), 2500);
    } catch {
      addToast('Copy Failed', 'Unable to copy to clipboard.', 'error');
    }
  };

  const handleDownload = () => {
    const dateStr = new Date().toISOString().split('T')[0];
    triggerFileDownload(generatedPrompt, `ai-prompt-${template}-${dateStr}.md`, 'text/markdown');
    addToast('Prompt Saved', `ai-prompt-${template}-${dateStr}.md downloaded.`, 'info');
  };

  const activeCategory = categories.find(c => c.id === template) || categories[0];

  return (
    <div 
      className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-3 sm:p-4 md:p-6"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-4xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-white/[0.08] arch-alcove cove-lighting flex flex-col max-h-[92vh] overflow-hidden shadow-2xl transition-all"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.02] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#2E7D5B]/10 border border-[#2E7D5B]/30 flex items-center justify-center text-[#2E7D5B] dark:text-[#72C68B] shrink-0">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  PromptWise AI Studio
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/25 text-[10px] font-mono font-bold uppercase tracking-wider">
                  {PRODUCTIVITY_PROMPTS_DATA.length}+ Prompts
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                Battle-tested executive productivity prompts for ChatGPT, Claude, and Gemini with 1-click SANKALP item injection.
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
            title="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Top Segmented Navigation Pills */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#161B22] flex items-center justify-between gap-3 flex-wrap shrink-0">
          <div className="inline-flex items-center p-1 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'library'
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen size={13} />
              <span>Prompt Library</span>
              <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[9px] font-mono ${
                activeTab === 'library' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300'
              }`}>
                {PRODUCTIVITY_PROMPTS_DATA.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'generator'
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Zap size={13} />
              <span>Executive Workload Generator</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('learn_faster')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'learn_faster'
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sparkles size={13} />
              <span>Learn Anything Faster</span>
              <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[9px] font-mono ${
                activeTab === 'learn_faster' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300'
              }`}>
                10 AI
              </span>
            </button>
          </div>

          {/* SANKALP Scope Badge Selector */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-medium hidden sm:inline">Context:</span>
            <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06]">
              {initialTask && (
                <button
                  type="button"
                  onClick={() => setScope('single')}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-all ${
                    scope === 'single' ? 'bg-white dark:bg-[#1E2530] text-slate-900 dark:text-white shadow-2xs font-bold' : 'text-slate-500'
                  }`}
                >
                  Current Task
                </button>
              )}
              <button
                type="button"
                onClick={() => setScope('today')}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-all ${
                  scope === 'today' ? 'bg-white dark:bg-[#1E2530] text-slate-900 dark:text-white shadow-2xs font-bold' : 'text-slate-500'
                }`}
              >
                Today&apos;s Workload
              </button>
              <button
                type="button"
                onClick={() => setScope('open')}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition-all ${
                  scope === 'open' ? 'bg-white dark:bg-[#1E2530] text-slate-900 dark:text-white shadow-2xs font-bold' : 'text-slate-500'
                }`}
              >
                All Open Tasks
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 custom-scrollbar space-y-4">
          
          {/* TAB 1: 140+ PRODUCTIVITY PROMPT LIBRARY */}
          {activeTab === 'library' && (
            <div className="space-y-4">
              
              {/* Search Bar & Stats */}
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={librarySearch}
                    onChange={e => setLibrarySearch(e.target.value)}
                    placeholder={`Search ${PRODUCTIVITY_PROMPTS_DATA.length}+ prompts (e.g., 'Weekly Planning', 'SMART Goal', 'Decision Matrix', 'Time Audit', 'email')...`}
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
              </div>

              {/* Filters Row: Level & AI Model (GreatPrompts Library Architecture) */}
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
                          ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white font-bold shadow-2xs'
                          : 'bg-slate-100 dark:bg-white/[0.04] text-slate-500 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-white/[0.06]'
                      }`}
                    >
                      {model === 'all' ? 'All Models' : model}
                    </button>
                  ))}
                </div>

                {(selectedLevel !== 'all' || selectedModel !== 'all' || selectedCategory !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLevel('all');
                      setSelectedModel('all');
                      setSelectedCategory('all');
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
                          ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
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

              {/* Formula Blueprint Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50/60 dark:from-white/[0.03] dark:to-white/[0.01] border border-emerald-200/60 dark:border-white/[0.08] flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-[#2E7D5B] dark:text-[#72C68B] uppercase text-[10px] tracking-wider block font-mono">
                    Promptenza Master Formula
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5">
                    <strong>Role + Context + Goal + Task + Constraints + Output Format + Quality Criteria</strong>
                  </p>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono hidden md:inline shrink-0">
                  Showing {filteredPrompts.length} of {PRODUCTIVITY_PROMPTS_DATA.length}
                </span>
              </div>

              {/* Prompts Grid */}
              <div className="grid gap-3">
                {filteredPrompts.map(p => {
                  const isCopied = copiedPromptId === p.id;
                  const isExpanded = expandedPromptId === p.id;
                  return (
                    <div 
                      key={p.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-white/[0.08] shadow-2xs hover:border-slate-300 dark:hover:border-white/[0.18] transition-all flex flex-col gap-2.5 group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono font-bold text-[#2E7D5B] dark:text-[#72C68B] px-2 py-0.5 rounded-full bg-[#2E7D5B]/10 border border-[#2E7D5B]/25">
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
                      <p className={`text-xs text-slate-600 dark:text-slate-300 font-mono bg-slate-50 dark:bg-white/[0.02] p-3 rounded-xl border border-slate-200/60 dark:border-white/[0.05] leading-relaxed ${
                        isExpanded ? 'whitespace-pre-wrap' : 'line-clamp-2'
                      }`}>
                        &ldquo;{p.prompt}&rdquo;
                      </p>

                      {/* Meta: Role & Output */}
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 flex-wrap gap-2 pt-1 border-t border-slate-100 dark:border-white/[0.04]">
                        <div className="flex items-center gap-2">
                          <span><strong>Role:</strong> {p.recommendedRole}</span>
                          <span className="hidden sm:inline">•</span>
                          <span className="hidden sm:inline"><strong>Output:</strong> {p.outputFormat}</span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleRunInChatGPT(p, true)}
                            className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-black dark:bg-white/10 dark:hover:bg-white/20 text-white font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs hover:scale-[1.02] active:scale-[0.98]"
                            title="Opens ChatGPT with this prompt and active SANKALP tasks pre-filled"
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
                            className={`px-3.5 py-1.5 rounded-full font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                              isCopied
                                ? 'bg-[#39845A] text-white'
                                : 'bg-[#2E7D5B] text-white hover:bg-[#205C43] hover:scale-[1.02] active:scale-[0.98]'
                            }`}
                            title="Injects your current SANKALP tasks into the prompt placeholders and copies to clipboard"
                          >
                            {isCopied ? <Check size={12} /> : <Sparkles size={12} />}
                            <span>{isCopied ? 'Copied with Tasks!' : 'Inject SANKALP Tasks & Copy'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredPrompts.length === 0 && (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    No prompts matching &ldquo;{librarySearch}&rdquo;. Try another search term or select &ldquo;All Prompts&rdquo;.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: EXECUTIVE WORKLOAD GENERATOR */}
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
                            ? 'bg-[#2E7D5B]/10 border-[#2E7D5B]/40 text-slate-900 dark:text-white shadow-xs'
                            : 'bg-white dark:bg-[#161B22] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/[0.18]'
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
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#72C68B]"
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

          {/* TAB 3: USE AI TO LEARN ANYTHING FASTER (MORITZ KREMB) */}
          {activeTab === 'learn_faster' && (
            <LearnAnythingFasterTab />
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
                className={`px-5 py-2.5 rounded-full font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  copied ? 'bg-[#39845A] text-white' : 'bg-[#2E7D5B] text-white hover:bg-[#205C43]'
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
