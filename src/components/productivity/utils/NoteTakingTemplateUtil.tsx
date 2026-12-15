import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  FileText, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Plus, 
  Pencil, 
  Trash2, 
  Cloud, 
  Eye, 
  EyeOff, 
  Copy, 
  Download, 
  Check, 
  ChevronDown, 
  RotateCcw,
  PlusCircle,
  Sparkles
} from 'lucide-react';
import { useToast } from '../../common/toastContext';

export type NoteMethod = 'cornell' | 'outline' | 'mindmap' | 'charting' | 'feynman';

interface CornellData {
  topic: string;
  cues: string;
  notes: string;
  summary: string;
}

interface OutlineData {
  topic: string;
  content: string;
}

interface MindMapBranch {
  id: string;
  title: string;
  items: string[];
}

interface MindMapData {
  topic: string;
  branches: MindMapBranch[];
}

interface ChartingData {
  topic: string;
  headers: string[];
  rows: string[][];
}


interface FeynmanData {
  topic: string;
  brainDump?: string;
  simpleExplanation: string;
  knowledgeGaps: string;
  analogy: string;
  refinedSummary: string;
}

interface ClassNotesData {
  cornell: CornellData;
  outline: OutlineData;
  mindmap: MindMapData;
  charting: ChartingData;
  feynman: FeynmanData;
}

const DEFAULT_CORNELL: CornellData = {
  topic: 'Introduction to Systems Architecture',
  cues: 'What is local-first?\nWhy Dexie?\nOffline resilience?',
  notes: '- Local-first systems store authoritative data client-side in IndexedDB.\n- IndexedDB provides asynchronous zero-lag reads and writes without waiting for a server roundtrip.\n- Background sync queues handle network reconciliation gracefully.\n- Result: Instant UI transitions and complete privacy.',
  summary: 'Local-first architecture decouples application performance from network latency, guaranteeing 100% data access and user control.'
};

const DEFAULT_OUTLINE: OutlineData = {
  topic: 'Cell Biology & Energy Production',
  content: `# Cellular Respiration Overview
- Glycolysis
  - Occurs in cytoplasm
  - Does not require oxygen (anaerobic)
  - Net yield: 2 ATP + 2 NADH
- Krebs Cycle (Citric Acid Cycle)
  - Located in mitochondrial matrix
  - Releases CO2
  - Generates electron carriers: NADH and FADH2
- Electron Transport Chain (ETC)
  - Inner mitochondrial membrane
  - Uses oxygen as final electron acceptor
  - Yields ~32 to 34 ATP via ATP synthase`
};

const DEFAULT_MINDMAP: MindMapData = {
  topic: 'Full-Stack Modern Web App',
  branches: [
    {
      id: '1',
      title: 'Frontend Tier',
      items: ['React 19 + TypeScript', 'Tailwind CSS v4', 'Vite Bundler', 'Workbox PWA']
    },
    {
      id: '2',
      title: 'Data & Persistence',
      items: ['Dexie (IndexedDB)', 'LocalStorage Cache', 'Sync Outbox Queue']
    },
    {
      id: '3',
      title: 'Deployment & Edge',
      items: ['Vercel Edge CDN', 'Zero-Config Routing', 'Web Audio & APIs']
    }
  ]
};

const DEFAULT_CHARTING: ChartingData = {
  topic: 'Comparative Analysis: Data Storage Engines',
  headers: ['Storage Engine', 'Capacity', 'Access Speed', 'Offline Support', 'Primary Use Case'],
  rows: [
    ['LocalStorage', '~5MB', 'Synchronous (Fast)', 'Yes (Browser)', 'User preferences, active tokens'],
    ['IndexedDB', 'Gigabytes (>50% disk)', 'Asynchronous (High-throughput)', 'Yes (Native)', 'Complex objects, second-brain databases'],
    ['Cache API', 'Managed by browser', 'Optimized for HTTP blobs', 'Yes (ServiceWorker)', 'Static assets, offline fonts, media']
  ]
};


const DEFAULT_FEYNMAN: FeynmanData = {
  topic: 'Asynchronous Event Loop in JavaScript',
  brainDump: 'JS is single-threaded. It has a call stack. If an alert() triggers it freezes the UI. But setTimeout and fetch() don\'t freeze the browser, so how does concurrency actually work under the hood?',
  simpleExplanation: 'Imagine a restaurant with one busy waiter (the single thread). When a customer orders a pizza that takes 20 minutes to bake, the waiter does not freeze in place. He hands the ticket to the kitchen (Web APIs/Background) and continues serving drinks to other tables. When the oven timer dings, the kitchen puts a pickup ticket on the counter (Callback Queue). When the waiter finishes his current table (Call Stack empty), he picks up the ticket and serves the pizza.',
  knowledgeGaps: 'Initially struggled to explain microtasks vs macrotasks. Key distinction: Microtasks (Promises/queueMicrotask) always cut the queue and resolve BEFORE the next macrotask (setTimeout).',
  analogy: 'A restaurant waiter who never stops serving tables while food is baking in the background kitchen.',
  refinedSummary: 'Non-blocking single-threaded concurrency achieved by delegating I/O and polling the task queue whenever the execution call stack becomes idle.'
};

const DEFAULT_CLASS_DATA: ClassNotesData = {
  cornell: DEFAULT_CORNELL,
  outline: DEFAULT_OUTLINE,
  mindmap: DEFAULT_MINDMAP,
  charting: DEFAULT_CHARTING,
  feynman: DEFAULT_FEYNMAN
};

export const NoteTakingTemplateUtil: React.FC = () => {
  const { addToast } = useToast();
  const [copiedPromptIndex, setCopiedPromptIndex] = useState<number | null>(null);
  // Classes list
  const [classes, setClasses] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_notetemplate_classes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return ['General'];
  });

  const [activeClass, setActiveClass] = useState<string>(() => {
    return localStorage.getItem('sankalp_util_notetemplate_active_class') || 'General';
  });

  const [newClassName, setNewClassName] = useState('');
  const [isRenamingClass, setIsRenamingClass] = useState(false);
  const [renameValue, setRenameValue] = useState('');

  // Active Method Tab
  const [activeMethod, setActiveMethod] = useState<NoteMethod>('cornell');

  // Notes data store: Record<className, ClassNotesData>
  const [allNotes, setAllNotes] = useState<Record<string, ClassNotesData>>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_notetemplate_data');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return { General: DEFAULT_CLASS_DATA };
  });

  // UI state
  const [showPreview, setShowPreview] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [savedIndicator, setSavedIndicator] = useState(false);

  // Top header button toggles
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [hideNotesTestMode, setHideNotesTestMode] = useState(false);
  const [archivedFeedback, setArchivedFeedback] = useState(false);

  // Current active note data for the selected class
  const currentData: ClassNotesData = allNotes[activeClass] || DEFAULT_CLASS_DATA;

  // Save all notes to localStorage
  const saveAllNotes = (updated: Record<string, ClassNotesData>) => {
    setAllNotes(updated);
    try {
      localStorage.setItem('sankalp_util_notetemplate_data', JSON.stringify(updated));
      setSavedIndicator(true);
      setTimeout(() => setSavedIndicator(false), 1500);
    } catch (e) {
      console.error(e);
    }
  };

  // Save classes list
  const saveClasses = (newClasses: string[]) => {
    setClasses(newClasses);
    try {
      localStorage.setItem('sankalp_util_notetemplate_classes', JSON.stringify(newClasses));
    } catch (e) {
      console.error(e);
    }
  };

  // Add a class
  const handleAddClass = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newClassName.trim();
    if (!trimmed || classes.includes(trimmed)) return;
    const updatedClasses = [...classes, trimmed];
    saveClasses(updatedClasses);
    setActiveClass(trimmed);
    localStorage.setItem('sankalp_util_notetemplate_active_class', trimmed);

    // Initialize blank notes for this class if not exists
    if (!allNotes[trimmed]) {
      const initial: ClassNotesData = {
        cornell: { topic: '', cues: '', notes: '', summary: '' },
        outline: { topic: '', content: '' },
        mindmap: { topic: '', branches: [{ id: Date.now().toString(), title: 'Main Branch', items: ['Point 1'] }] },
        charting: { topic: '', headers: ['Category', 'Key Points', 'Remarks'], rows: [['', '', '']] },
        feynman: { topic: '', simpleExplanation: '', knowledgeGaps: '', analogy: '', refinedSummary: '' }
      };
      saveAllNotes({ ...allNotes, [trimmed]: initial });
    }
    setNewClassName('');
  };

  // Rename current class
  const handleRenameClass = () => {
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === activeClass || classes.includes(trimmed)) {
      setIsRenamingClass(false);
      return;
    }
    const updatedClasses = classes.map(c => c === activeClass ? trimmed : c);
    const updatedNotes = { ...allNotes };
    if (updatedNotes[activeClass]) {
      updatedNotes[trimmed] = updatedNotes[activeClass];
      delete updatedNotes[activeClass];
    }
    saveClasses(updatedClasses);
    saveAllNotes(updatedNotes);
    setActiveClass(trimmed);
    localStorage.setItem('sankalp_util_notetemplate_active_class', trimmed);
    setIsRenamingClass(false);
  };

  // Delete current class
  const handleDeleteClass = () => {
    if (classes.length <= 1) {
      addToast('Cannot Delete', 'You must have at least one class.', 'info');
      return;
    }
    if (window.confirm(`Delete class "${activeClass}" and all its notes?`)) {
      const updatedClasses = classes.filter(c => c !== activeClass);
      const nextActive = updatedClasses[0];
      const updatedNotes = { ...allNotes };
      delete updatedNotes[activeClass];
      saveClasses(updatedClasses);
      saveAllNotes(updatedNotes);
      setActiveClass(nextActive);
      localStorage.setItem('sankalp_util_notetemplate_active_class', nextActive);
    }
  };

  // Update specific method data for active class
  const updateMethodData = (method: NoteMethod, data: any) => {
    const updatedClassNotes: ClassNotesData = {
      ...(allNotes[activeClass] || DEFAULT_CLASS_DATA),
      [method]: data
    };
    saveAllNotes({
      ...allNotes,
      [activeClass]: updatedClassNotes
    });
  };

  // Clear current method's note
  const handleClearNote = () => {
    if (!window.confirm(`Clear the ${activeMethod} note for class "${activeClass}"?`)) return;
    if (activeMethod === 'cornell') {
      updateMethodData('cornell', { topic: '', cues: '', notes: '', summary: '' });
    } else if (activeMethod === 'outline') {
      updateMethodData('outline', { topic: '', content: '' });
    } else if (activeMethod === 'mindmap') {
      updateMethodData('mindmap', { topic: '', branches: [] });
    } else {
      updateMethodData('charting', { topic: '', headers: ['Category', 'Details', 'Notes'], rows: [['', '', '']] });
    }
  };

  // Generate complete Markdown text for active note
  const generateMarkdown = (): string => {
    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    let md = `# [${activeClass}] ${activeMethod.toUpperCase()} Notes\n*Date: ${dateStr}*\n\n`;

    if (activeMethod === 'cornell') {
      const c = currentData.cornell;
      md += `## Topic: ${c.topic || 'Untitled'}\n\n`;
      md += `### Cues & Questions\n${c.cues || '*(None)*'}\n\n`;
      md += `### Lecture & Study Notes\n${c.notes || '*(None)*'}\n\n`;
      md += `### Summary\n${c.summary || '*(None)*'}\n`;
    } else if (activeMethod === 'outline') {
      const o = currentData.outline;
      md += `## Topic: ${o.topic || 'Untitled'}\n\n`;
      md += `${o.content || '*(No outline content)*'}\n`;
    } else if (activeMethod === 'mindmap') {
      const m = currentData.mindmap;
      md += `## Central Topic: ${m.topic || 'Untitled'}\n\n`;
      m.branches.forEach((b, idx) => {
        md += `### ${idx + 1}. ${b.title}\n`;
        b.items.forEach(it => {
          md += `- ${it}\n`;
        });
        md += '\n';
      });
    } else {
      const ch = currentData.charting;
      md += `## Topic: ${ch.topic || 'Untitled'}\n\n`;
      md += `| ${ch.headers.join(' | ')} |\n`;
      md += `| ${ch.headers.map(() => ':---').join(' | ')} |\n`;
      ch.rows.forEach(r => {
        md += `| ${r.join(' | ')} |\n`;
      });
    }
    return md;
  };

  // Copy Markdown
  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(generateMarkdown());
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  // Download Markdown file
  const handleDownloadMarkdown = () => {
    const md = generateMarkdown();
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notes_${activeClass.toLowerCase().replace(/\s+/g, '_')}_${activeMethod}_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#141A22] p-6 overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <FileText className="w-8 h-8 text-slate-300 shrink-0" strokeWidth={1.8} />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Note-Taking Template
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Take structured notes with the Cornell, outline, mind map or charting method; write in Markdown and see a live preview. Notes save automatically per class in your browser.
          </p>
        </div>

        {/* Top-right utility action icons */}
        <div className="flex items-center gap-1 text-slate-400 self-end sm:self-start">
          <button 
            type="button"
            className="p-1.5 hover:text-slate-200 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer"
            title="Split view"
          >
            <Columns2 size={16} />
          </button>
          <button 
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 hover:text-slate-200 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button 
            type="button"
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isBookmarked ? 'text-[var(--accent-ink)]' : 'hover:text-slate-200'}`}
            title="Bookmark"
          >
            <Bookmark size={16} className={isBookmarked ? 'fill-[#2E7D5B] dark:fill-[#72C68B]' : ''} />
          </button>
          <button 
            type="button"
            onClick={() => setIsStarred(!isStarred)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isStarred ? 'text-[var(--accent-ink)]' : 'hover:text-slate-200'}`}
            title="Star"
          >
            <Star size={16} className={isStarred ? 'fill-[#2E7D5B] dark:fill-[#72C68B]' : ''} />
          </button>
        </div>
      </div>

      {/* CLASS / SUBJECT & ADD CLASS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Class / Subject Selector */}
        <div className="space-y-1.5">
          <label className="text-xs text-slate-400 block font-medium">Class / Subject</label>
          {isRenamingClass ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                autoFocus
                className="flex-1 px-3 py-2 rounded-lg bg-[#2a2b2a] border border-[var(--accent-primary)] dark:border-[#72C68B] text-xs text-slate-100 outline-none"
              />
              <button
                type="button"
                onClick={handleRenameClass}
                className="px-3 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsRenamingClass(false)}
                className="px-2.5 py-2 rounded-lg text-slate-400 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="relative">
              <select
                value={activeClass}
                onChange={(e) => {
                  setActiveClass(e.target.value);
                  localStorage.setItem('sankalp_util_notetemplate_active_class', e.target.value);
                }}
                className="w-full appearance-none px-3.5 py-2.5 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-medium text-slate-200 outline-none cursor-pointer pr-9 focus:border-slate-400"
              >
                {classes.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          )}
        </div>

        {/* Add Class Input */}
        <div className="space-y-1.5">
          <label className="text-xs text-slate-400 block font-medium">Add a class</label>
          <form onSubmit={handleAddClass} className="flex items-center gap-2">
            <input
              type="text"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="e.g. Biology 101"
              className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-slate-400"
            />
            <button
              type="submit"
              disabled={!newClassName.trim()}
              className="px-4 py-2.5 rounded-lg bg-[#414441] hover:bg-[#414441] text-slate-200 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              + Add
            </button>
          </form>
        </div>
      </div>

      {/* SUB-ROW: RENAME, DELETE CLASS & SAVED STATUS */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsRenamingClass(true);
              setRenameValue(activeClass);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-[#414441] bg-[#2a2b2a] hover:bg-[#414441] text-slate-300 text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Pencil size={12} />
            <span>Rename</span>
          </button>

          {classes.length > 1 && (
            <button
              type="button"
              onClick={handleDeleteClass}
              className="px-2.5 py-1.5 rounded-lg border border-[#414441] bg-[#2a2b2a] hover:bg-[#414441] hover:text-rose-400 text-slate-300 text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Trash2 size={12} />
              <span>Delete class</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 select-none">
          <Cloud size={14} className={savedIndicator ? 'text-emerald-400' : 'text-slate-400'} />
          <span>Saved locally</span>
        </div>
      </div>

      {/* METHOD TABS */}
      <div className="border-b border-[#414441] flex items-center gap-6">
        {[
          { id: 'cornell', label: 'Cornell' },
          { id: 'outline', label: 'Outline' },
          { id: 'mindmap', label: 'Mind Map' },
          { id: 'charting', label: 'Charting' },
          { id: 'feynman', label: '🧠 Feynman (10x Learn)' }
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setActiveMethod(t.id as NoteMethod);
              setShowPreview(false);
            }}
            className={`pb-2.5 text-sm font-medium transition-colors cursor-pointer relative ${
              activeMethod === t.id
                ? 'text-slate-100 font-semibold border-b-2 border-slate-200'
                : 'text-slate-400 hover:text-slate-200 border-b-2 border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* METHOD 1: CORNELL METHOD */}
      {activeMethod === 'cornell' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 block font-medium">Topic / Lecture Title</label>
            <input
              type="text"
              value={currentData.cornell.topic}
              onChange={(e) => updateMethodData('cornell', { ...currentData.cornell, topic: e.target.value })}
              placeholder="Topic"
              className="w-full px-3.5 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-sm text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </div>

          {showPreview ? (
            <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] space-y-4 text-xs sm:text-sm text-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-[#414441] pb-4">
                <div className="md:col-span-1 border-r border-[#414441] pr-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">Cues / Questions</div>
                  <div className="prose prose-invert prose-xs max-w-none">
                    <ReactMarkdown>{currentData.cornell.cues || '*(Empty)*'}</ReactMarkdown>
                  </div>
                </div>
                <div className="md:col-span-2 pl-1">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">Notes</div>
                  <div className="prose prose-invert prose-xs max-w-none">
                    <ReactMarkdown>{currentData.cornell.notes || '*(Empty)*'}</ReactMarkdown>
                  </div>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">Summary</div>
                <div className="prose prose-invert prose-xs max-w-none">
                  <ReactMarkdown>{currentData.cornell.summary || '*(Empty)*'}</ReactMarkdown>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* 2-Column Cues & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Cues column */}
                <div className="sm:col-span-1 space-y-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                    CUES / QUESTIONS
                  </label>
                  <textarea
                    rows={10}
                    value={currentData.cornell.cues}
                    onChange={(e) => updateMethodData('cornell', { ...currentData.cornell, cues: e.target.value })}
                    placeholder="Keywords, questions, prompts..."
                    className="w-full p-3 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-slate-400 resize-y leading-relaxed"
                  />
                </div>

                {/* Notes column */}
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                    NOTES
                  </label>
                  <textarea
                    rows={10}
                    value={currentData.cornell.notes}
                    onChange={(e) => updateMethodData('cornell', { ...currentData.cornell, notes: e.target.value })}
                    placeholder="Main notes during class..."
                    className="w-full p-3 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-slate-400 resize-y leading-relaxed"
                  />
                </div>
              </div>

              {/* Summary full width box */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                  SUMMARY
                </label>
                <textarea
                  rows={4}
                  value={currentData.cornell.summary}
                  onChange={(e) => updateMethodData('cornell', { ...currentData.cornell, summary: e.target.value })}
                  placeholder="Summarize the key points in your own words..."
                  className="w-full p-3 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-slate-400 resize-y leading-relaxed"
                />
              </div>
            </>
          )}

          {/* Toggle Preview Button */}
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="px-3 py-1.5 rounded-lg border border-[#414441] bg-[#2a2b2a] hover:bg-[#414441] text-xs text-slate-300 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {showPreview ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{showPreview ? 'Hide preview' : 'Show preview'}</span>
          </button>
        </div>
      )}

      {/* METHOD 2: OUTLINE METHOD */}
      {activeMethod === 'outline' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 block font-medium">Topic / Lecture Title</label>
            <input
              type="text"
              value={currentData.outline.topic}
              onChange={(e) => updateMethodData('outline', { ...currentData.outline, topic: e.target.value })}
              placeholder="Topic"
              className="w-full px-3.5 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-sm text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </div>

          {showPreview ? (
            <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-xs sm:text-sm text-slate-200 min-h-[300px]">
              <div className="prose prose-invert prose-xs max-w-none">
                <ReactMarkdown>{currentData.outline.content || '*(No outline content yet)*'}</ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>HIERARCHICAL OUTLINE (MARKDOWN SUPPORTED)</span>
                <span>Use `-` or indentation for levels</span>
              </div>
              <textarea
                rows={14}
                value={currentData.outline.content}
                onChange={(e) => updateMethodData('outline', { ...currentData.outline, content: e.target.value })}
                placeholder={`# Main Heading\n- First major concept\n  - Sub-point A\n  - Sub-point B\n- Second major concept...`}
                className="w-full p-3 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-slate-400 resize-y leading-relaxed"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="px-3 py-1.5 rounded-lg border border-[#414441] bg-[#2a2b2a] hover:bg-[#414441] text-xs text-slate-300 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {showPreview ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{showPreview ? 'Hide preview' : 'Show preview'}</span>
          </button>
        </div>
      )}

      {/* METHOD 3: MIND MAP METHOD */}
      {activeMethod === 'mindmap' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 block font-medium">Topic / Central Idea</label>
            <input
              type="text"
              value={currentData.mindmap.topic}
              onChange={(e) => updateMethodData('mindmap', { ...currentData.mindmap, topic: e.target.value })}
              placeholder="Central Topic / Idea"
              className="w-full px-3.5 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-sm text-slate-100 font-semibold focus:outline-none focus:border-slate-400"
            />
          </div>

          {/* Branches Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Branches &amp; Sub-Branches
              </span>
              <button
                type="button"
                onClick={() => {
                  const newBranch: MindMapBranch = {
                    id: Date.now().toString(),
                    title: `Branch ${currentData.mindmap.branches.length + 1}`,
                    items: ['Sub-concept']
                  };
                  updateMethodData('mindmap', {
                    ...currentData.mindmap,
                    branches: [...currentData.mindmap.branches, newBranch]
                  });
                }}
                className="px-2.5 py-1 rounded bg-[#414441] hover:bg-[#414441] text-slate-200 text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus size={13} />
                <span>Add Branch</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentData.mindmap.branches.map(b => (
                <div key={b.id} className="p-3.5 rounded-xl bg-[#2a2b2a] border border-[#414441] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={b.title}
                      onChange={(e) => {
                        const updatedBranches = currentData.mindmap.branches.map(x => x.id === b.id ? { ...x, title: e.target.value } : x);
                        updateMethodData('mindmap', { ...currentData.mindmap, branches: updatedBranches });
                      }}
                      className="px-2 py-1 rounded bg-[#12161A] border border-[#414441] text-xs font-semibold text-[var(--accent-ink)] outline-none flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = currentData.mindmap.branches.filter(x => x.id !== b.id);
                        updateMethodData('mindmap', { ...currentData.mindmap, branches: updated });
                      }}
                      className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                      title="Delete branch"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                  {/* Sub-items */}
                  <div className="space-y-1.5 pl-2 border-l-2 border-[var(--accent-primary)]/30 dark:border-[#39845A]/30">
                    {b.items.map((it, itIdx) => (
                      <div key={itIdx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={it}
                          onChange={(e) => {
                            const newItems = [...b.items];
                            newItems[itIdx] = e.target.value;
                            const updatedBranches = currentData.mindmap.branches.map(x => x.id === b.id ? { ...x, items: newItems } : x);
                            updateMethodData('mindmap', { ...currentData.mindmap, branches: updatedBranches });
                          }}
                          className="px-2 py-0.5 rounded bg-[#12161A] border border-transparent hover:border-[#414441] focus:border-[#414441] text-xs text-slate-200 outline-none flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newItems = b.items.filter((_, idx) => idx !== itIdx);
                            const updatedBranches = currentData.mindmap.branches.map(x => x.id === b.id ? { ...x, items: newItems } : x);
                            updateMethodData('mindmap', { ...currentData.mindmap, branches: updatedBranches });
                          }}
                          className="text-slate-500 hover:text-rose-400 cursor-pointer text-xs px-1"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const newItems = [...b.items, ''];
                        const updatedBranches = currentData.mindmap.branches.map(x => x.id === b.id ? { ...x, items: newItems } : x);
                        updateMethodData('mindmap', { ...currentData.mindmap, branches: updatedBranches });
                      }}
                      className="text-[11px] text-slate-400 hover:text-[#205C43] dark:hover:text-[#4CAF50] flex items-center gap-1 pt-1 cursor-pointer"
                    >
                      <PlusCircle size={11} />
                      <span>Add sub-item</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* METHOD 4: CHARTING METHOD */}
      {activeMethod === 'charting' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 block font-medium">Topic / Lecture Title</label>
            <input
              type="text"
              value={currentData.charting.topic}
              onChange={(e) => updateMethodData('charting', { ...currentData.charting, topic: e.target.value })}
              placeholder="Topic"
              className="w-full px-3.5 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-sm text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </div>

          {/* Table Container */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Comparative Chart
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const newHeaders = [...currentData.charting.headers, `Column ${currentData.charting.headers.length + 1}`];
                    const newRows = currentData.charting.rows.map(r => [...r, '']);
                    updateMethodData('charting', { ...currentData.charting, headers: newHeaders, rows: newRows });
                  }}
                  className="px-2.5 py-1 rounded bg-[#414441] hover:bg-[#414441] text-slate-200 text-xs font-medium cursor-pointer"
                >
                  + Add Column
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const newRow = currentData.charting.headers.map(() => '');
                    updateMethodData('charting', { ...currentData.charting, rows: [...currentData.charting.rows, newRow] });
                  }}
                  className="px-2.5 py-1 rounded bg-[#414441] hover:bg-[#414441] text-slate-200 text-xs font-medium cursor-pointer"
                >
                  + Add Row
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#414441] bg-[#2a2b2a] overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#414441] bg-[#12161A]/80">
                    {currentData.charting.headers.map((h, hIdx) => (
                      <th key={hIdx} className="p-2 text-left min-w-[140px]">
                        <input
                          type="text"
                          value={h}
                          onChange={(e) => {
                            const newHeaders = [...currentData.charting.headers];
                            newHeaders[hIdx] = e.target.value;
                            updateMethodData('charting', { ...currentData.charting, headers: newHeaders });
                          }}
                          className="w-full bg-transparent font-semibold text-slate-200 outline-none focus:text-[var(--accent-ink)]"
                        />
                      </th>
                    ))}
                    <th className="w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#414441]">
                  {currentData.charting.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#1E2530] transition-colors">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-2">
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => {
                              const newRows = currentData.charting.rows.map((r, i) => {
                                if (i !== rIdx) return r;
                                const updatedRow = [...r];
                                updatedRow[cIdx] = e.target.value;
                                return updatedRow;
                              });
                              updateMethodData('charting', { ...currentData.charting, rows: newRows });
                            }}
                            placeholder="..."
                            className="w-full bg-transparent text-slate-300 outline-none"
                          />
                        </td>
                      ))}
                      <td className="p-2 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            const newRows = currentData.charting.rows.filter((_, i) => i !== rIdx);
                            updateMethodData('charting', { ...currentData.charting, rows: newRows });
                          }}
                          className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          title="Delete row"
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      
      {/* METHOD 5: FEYNMAN TECHNIQUE (Elevated Path 4-Step Framework) */}
      {activeMethod === 'feynman' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-gradient-to-r from-sky-500/10 via-indigo-500/5 to-emerald-500/10 border border-sky-500/20 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sky-400 flex items-center gap-1.5">
                <Sparkles size={15} />
                <span>The Feynman Technique • How to Learn Anything Faster</span>
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 font-bold">
                Richard Feynman • Elevated Path
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              True understanding comes from being able to <strong>break down ideas into their simplest form</strong>. No jargon, no fluff. This forces deep understanding rather than simple memorization.
            </p>
          </div>

          {/* STEP 1: CHOOSE A CONCEPT & BRAIN DUMP */}
          <div className="p-4 rounded-xl bg-[#202120] border border-[#3e423e] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 uppercase">Step 1</span>
                <label className="text-xs text-slate-200 font-bold">Choose a Concept & Brain Dump</label>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Dump existing knowledge</span>
            </div>
            <input
              type="text"
              value={currentData.feynman?.topic ?? ''}
              onChange={(e) => updateMethodData('feynman', { ...(currentData.feynman || DEFAULT_FEYNMAN), topic: e.target.value })}
              placeholder="Write chosen topic at the top (e.g. Asynchronous Event Loop in JavaScript)"
              className="w-full px-3.5 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-sm text-slate-100 focus:outline-none focus:border-sky-400 font-medium"
            />
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Quick Brain Dump (Everything you know about it already without filtering)</label>
              <textarea
                rows={2}
                value={currentData.feynman?.brainDump ?? ''}
                onChange={(e) => updateMethodData('feynman', { ...(currentData.feynman || DEFAULT_FEYNMAN), brainDump: e.target.value })}
                placeholder="Quickly brain dump all thoughts, fragments, and associations..."
                className="w-full p-2.5 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs text-slate-200 focus:outline-none focus:border-sky-400 font-sans"
              />
            </div>
          </div>

          {/* STEP 2: TEACH IT SIMPLY */}
          <div className="p-4 rounded-xl bg-[#202120] border border-[#3e423e] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 uppercase">Step 2</span>
                <label className="text-xs text-slate-200 font-bold">Teach It Simply (To a 10-Year-Old Child)</label>
              </div>
              <span className="text-[10px] text-amber-400/90 font-mono">Plain language • Spot clarity gaps</span>
            </div>
            <textarea
              rows={4}
              value={currentData.feynman?.simpleExplanation ?? ''}
              onChange={(e) => updateMethodData('feynman', { ...(currentData.feynman || DEFAULT_FEYNMAN), simpleExplanation: e.target.value })}
              placeholder="Write out an explanation as if teaching it to a 10-year-old child. Use plain, simple language. Any time you struggle to make it clear, you have found a gap."
              className="w-full p-3 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-amber-400 leading-relaxed font-sans"
            />
          </div>

          {/* STEP 3 & 4 GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* STEP 3: FILL IN THE GAPS */}
            <div className="p-4 rounded-xl bg-[#202120] border border-[#3e423e] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 uppercase">Step 3</span>
                  <label className="text-xs text-slate-200 font-bold">3. Fill In The Gaps</label>
                </div>
                <span className="text-[10px] text-rose-400 font-mono">Return to Source</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Go back through your explanation. Which parts were unclear? Return to source material, study those areas, and rewrite them in simpler terms.
              </p>
              <textarea
                rows={3}
                value={currentData.feynman?.knowledgeGaps ?? ''}
                onChange={(e) => updateMethodData('feynman', { ...(currentData.feynman || DEFAULT_FEYNMAN), knowledgeGaps: e.target.value })}
                placeholder="Where did you hesitate? Which concepts did you look up again? Rewrite them in plain terms..."
                className="w-full p-2.5 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs text-slate-100 focus:outline-none focus:border-rose-400 leading-relaxed font-sans"
              />
            </div>

            {/* STEP 4: TEST & ARCHIVE */}
            <div className="p-4 rounded-xl bg-[#202120] border border-[#3e423e] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 uppercase">Step 4</span>
                  <label className="text-xs text-slate-200 font-bold">4. Test &amp; Archive</label>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono">No Notes Test</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Test yourself by explaining the concept to someone else without looking at your notes. If you can't do it smoothly, go back and refine.
              </p>
              <textarea
                rows={3}
                value={currentData.feynman?.analogy ?? ''}
                onChange={(e) => updateMethodData('feynman', { ...(currentData.feynman || DEFAULT_FEYNMAN), analogy: e.target.value })}
                placeholder="Formulate vivid analogies and simple metaphors (e.g. A busy restaurant waiter serving tables while food is baking in the kitchen...)"
                className="w-full p-2.5 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs text-slate-100 focus:outline-none focus:border-emerald-400 leading-relaxed font-sans"
              />
            </div>
          </div>

          {/* FINAL REFINED SYNTHESIS & ARCHIVE CONTROLS */}
          <div className="p-4 rounded-xl bg-[#202120] border border-[#3e423e] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <label className="text-xs text-slate-200 block font-bold">Refined Crystal-Clear Summary</label>
                <span className="text-[10px] text-slate-400">Once satisfied, archive your explanation and review as needed.</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHideNotesTestMode(!hideNotesTestMode)}
                  className={"px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer " + (hideNotesTestMode ? "bg-amber-600 text-white" : "bg-[#2a2b2a] border border-[#414441] text-slate-300 hover:text-white")}
                >
                  {hideNotesTestMode ? '👁️ Exit Test Mode' : '🙈 Test Yourself (Hide Notes)'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const md = "# Feynman Technique: " + (currentData.feynman?.topic || "Untitled") + "\n\n## 1. Quick Brain Dump\n" + (currentData.feynman?.brainDump || "") + "\n\n## 2. Teach Simply (To 10-Year-Old)\n" + (currentData.feynman?.simpleExplanation || "") + "\n\n## 3. Knowledge Gaps & Source Review\n" + (currentData.feynman?.knowledgeGaps || "") + "\n\n## 4. Analogy & Real-World Metaphor\n" + (currentData.feynman?.analogy || "") + "\n\n## Crystal Summary\n" + (currentData.feynman?.refinedSummary || "");
                    navigator.clipboard.writeText(md);
                    setArchivedFeedback(true);
                    setTimeout(() => setArchivedFeedback(false), 2000);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold transition-all cursor-pointer"
                >
                  {archivedFeedback ? '✓ Archived to Clipboard!' : '📥 Archive Explanation'}
                </button>
              </div>
            </div>
            <textarea
              rows={2}
              value={currentData.feynman?.refinedSummary ?? ''}
              onChange={(e) => updateMethodData('feynman', { ...(currentData.feynman || DEFAULT_FEYNMAN), refinedSummary: e.target.value })}
              placeholder="One or two sentences synthesizing the breakthrough insight without any fluff..."
              className="w-full p-2.5 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs text-slate-100 focus:outline-none focus:border-emerald-400 leading-relaxed font-sans"
            />

            {/* This Can Be Used For Pill Bar (Elevated Path Infographic) */}
            <div className="pt-2 border-t border-[#3e423e] flex flex-wrap items-center gap-2 text-[10.5px]">
              <span className="font-mono text-slate-500 font-bold uppercase">This can be used for:</span>
              {[
                '📖 Learning a book chapter',
                '⚡ Mastering a new skill',
                '🧠 Remembering a concept',
                '🎓 Preparing for an exam',
                '🧩 Simplifying complex ideas'
              ].map((useCase, uIdx) => (
                <span key={uIdx} className="px-2.5 py-0.5 rounded-full bg-[#2a2b2a] border border-[#414441] text-slate-300">
                  {useCase}
                </span>
              ))}
              <span className="text-emerald-400 font-mono italic ml-auto hidden sm:inline">
                "Keep it simple, make it stick."
              </span>
            </div>
          </div>

          {/* MORITZ KREMB'S 10 AI ACCELERATED LEARNING PROMPTS */}
          <div className="pt-4 border-t border-[#414441] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-sky-400 uppercase tracking-wider">
                  <Sparkles size={13} />
                  <span>AI Learning Acceleration • Moritz Kremb Framework</span>
                </div>
                <h4 className="text-sm font-bold text-slate-100">
                  10 AI Prompts to Learn Anything Faster
                </h4>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20 self-start sm:self-auto">
                Topic-Aware One-Click Copy
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  id: 1,
                  title: "1. Explain Like I'm 5",
                  desc: "Break down tough ideas so even a kid could get it.",
                  template: (t: string) => `Explain ${t || '[insert concept or topic]'} as if you were talking to a 5-year-old child. Use simple language and everyday examples.`
                },
                {
                  id: 2,
                  title: "2. Examples & Analogies",
                  desc: "Get real-world examples that make abstract ideas click.",
                  template: (t: string) => `Explain ${t || '[insert concept or topic]'} using three different real-world examples or analogies that would be easy for a beginner to understand.`
                },
                {
                  id: 3,
                  title: "3. Motivation",
                  desc: "Practical strategies to stay consistent when learning gets tough.",
                  template: (t: string) => `I'm struggling to stay motivated while learning ${t || '[insert subject or skill]'}. Provide me with 5 practical strategies to boost my motivation and maintain consistency in my studies.`
                },
                {
                  id: 4,
                  title: "4. Role-Play",
                  desc: "Act out realistic scenarios to practice what you've learned.",
                  template: (t: string) => `Let's role-play a scenario where I'm [insert role] and you're [insert another role]. We'll practice ${t || '[insert skill or situation]'}. Begin the scenario, and I'll respond accordingly.`
                },
                {
                  id: 5,
                  title: "5. Study Plan",
                  desc: "Map out your journey from start to finish without overwhelm.",
                  template: (t: string) => `Create a detailed study plan for learning ${t || '[insert subject or skill]'} over the course of [insert time frame]. Include specific goals, resources, and milestones.`
                },
                {
                  id: 6,
                  title: "6. Quiz",
                  desc: "Practice questions to verify you have actually mastered it.",
                  template: (t: string) => `Generate a 10-question quiz on ${t || '[insert topic]'}, including a mix of multiple-choice, true/false, and short-answer questions. Provide answers and brief explanations for each question.`
                },
                {
                  id: 7,
                  title: "7. Mindmap",
                  desc: "Sketch out thoughts to see how every branch connects.",
                  template: (t: string) => `Create a detailed mind map for the topic ${t || '[insert topic]'}. Include main branches, sub-branches, and key concepts or ideas for each.`
                },
                {
                  id: 8,
                  title: "8. Expert Roundtable",
                  desc: "Simulate a discussion between 3 world-class specialists.",
                  template: (t: string) => `Simulate a roundtable discussion with me and three experts in this field discussing ${t || '[insert topic or question]'}. Present their different viewpoints and any potential areas of agreement or disagreement.`
                },
                {
                  id: 9,
                  title: "9. Mental Associations",
                  desc: "Clever mnemonic tricks to lock facts into long-term memory.",
                  template: (t: string) => `Help me create mental associations or mnemonic devices to remember key information about ${t || '[insert topic or concept]'}.`
                },
                {
                  id: 10,
                  title: "10. Improve What You Have",
                  desc: "Critical feedback and polishing to elevate your drafts.",
                  template: (t: string) => `Here's something I've written/created about ${t || '[insert work]'}: [paste work here]. Please provide specific suggestions to improve it, focusing on clarity, structure, and persuasiveness. Explain why each change would make it better.`
                }
              ].map(prompt => {
                const topic = currentData.feynman?.topic?.trim() || '';
                const generatedPrompt = prompt.template(topic);
                const isCopied = copiedPromptIndex === prompt.id;

                return (
                  <div key={prompt.id} className="p-3 rounded-xl bg-[#202120] border border-[#3e423e] flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-200">{prompt.title}</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-400 font-bold">#{prompt.id}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">{prompt.desc}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedPrompt);
                        setCopiedPromptIndex(prompt.id);
                        setTimeout(() => setCopiedPromptIndex(null), 2500);
                      }}
                      className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isCopied 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-[#2a2b2a] hover:bg-[#383a38] text-slate-200 border border-[#414441]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check size={13} />
                          <span>Copied Prompt!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} className="text-sky-400" />
                          <span>Copy Prompt Template</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM ACTION BUTTONS */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          {/* Copy as Markdown */}
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="px-3.5 py-2 rounded-lg bg-[#333D4D] hover:bg-[#3D4A5C] text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedMarkdown ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span>{copiedMarkdown ? 'Copied' : 'Copy as Markdown'}</span>
          </button>

          {/* Download .md */}
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-2 rounded-lg bg-[#333D4D] hover:bg-[#3D4A5C] text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download size={13} />
            <span>Download .md</span>
          </button>
        </div>

        {/* Clear this note */}
        <button
          type="button"
          onClick={handleClearNote}
          className="px-3.5 py-2 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] hover:text-rose-400 border border-[#414441] text-slate-400 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw size={13} />
          <span>Clear this note</span>
        </button>
      </div>

      </div>
  );
};
