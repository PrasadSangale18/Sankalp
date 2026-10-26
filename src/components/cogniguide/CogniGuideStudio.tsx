import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  UploadCloud, 
  Send, 
  FileText, 
  Sparkles, 
  Settings, 
  ChevronRight, 
  ChevronDown, 
  RotateCcw, 
  Check, 
  Copy, 
  Brain, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  ArrowLeft, 
  Compass, 
  HelpCircle, 
  X,
  BookOpen,
  Award,
  Search,
  Globe,
  GraduationCap,
  HeartPulse,
  Wallet,
  Briefcase,
  MessageSquare,
  Cpu,
  Palette
} from 'lucide-react';
import { 
  generateMindMap, 
  generateFlashcards, 
  generateQuiz, 
  convertMindMapToFlashcards, 
  convertMindMapToQuiz,
  type MindMapResult,
  type FlashcardItem,
  type QuizQuestion
} from '../../utils/cogniGuideEngine';
import { 
  MIND_MAP_HUBS, 
  MIND_MAP_TEMPLATES, 
  getFilteredTemplates, 
  templateToMindMapResult, 
  templateToFlashcardItems, 
  templateToQuizQuestions,
  type MindMapHubTemplate 
} from '../../utils/mindMapHubData';
import { useStore } from '../../store';

export type CogniGuideMode = 'mindmap' | 'flashcards' | 'quizzes' | 'hub';

export interface CogniGuideStudioProps {
  initialMode?: CogniGuideMode;
  onOpenInCanvas?: (mindMap: MindMapResult) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const CogniGuideStudio: React.FC<CogniGuideStudioProps> = ({
  initialMode = 'flashcards',
  onOpenInCanvas,
  onClose,
  isModal = false
}) => {
  const addItem = useStore(state => state.addItem);

  // Active Mode: 'mindmap' | 'flashcards' | 'quizzes'
  const [activeMode, setActiveMode] = useState<CogniGuideMode>(initialMode);
  
  // Prompt input & File intake state
  const [promptInput, setPromptInput] = useState('');
  const [pastedNotes, setPastedNotes] = useState('');
  const [showPastedNotes, setShowPastedNotes] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; content?: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Settings: Item count / depth
  const [cardCount, setCardCount] = useState<number>(15);
  const [quizCount, setQuizCount] = useState<number>(10);
  const [branchCount, setBranchCount] = useState<number>(4);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  // Output Results State
  const [generatedMindMap, setGeneratedMindMap] = useState<MindMapResult | null>(null);
  const [generatedFlashcards, setGeneratedFlashcards] = useState<FlashcardItem[] | null>(null);
  const [generatedQuiz, setGeneratedQuiz] = useState<QuizQuestion[] | null>(null);
  
  // Flashcards Study Engine State
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [cardMasteryStats, setCardMasteryStats] = useState<{ mastered: number; learning: number; review: number }>({
    mastered: 0,
    learning: 0,
    review: 0
  });

  // Quiz Engine State
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});

  // Hub Catalog State
  const [selectedHubCategory, setSelectedHubCategory] = useState<string>('all');
  const [hubSearchQuery, setHubSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');

  // Feedback notifications
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(false);

  // Collapsed branches state for mind map tree
  const [collapsedBranches, setCollapsedBranches] = useState<Record<string, boolean>>({});

  // Keyboard shortcut handler for Flashcards
  useEffect(() => {
    if (activeMode !== 'flashcards' || !generatedFlashcards || generatedFlashcards.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsCardFlipped(prev => !prev);
      } else if (e.code === 'ArrowRight' && currentCardIndex < generatedFlashcards.length - 1) {
        e.preventDefault();
        setCurrentCardIndex(prev => prev + 1);
        setIsCardFlipped(false);
      } else if (e.code === 'ArrowLeft' && currentCardIndex > 0) {
        e.preventDefault();
        setCurrentCardIndex(prev => prev - 1);
        setIsCardFlipped(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMode, generatedFlashcards, currentCardIndex]);

  // Handle file drop & selection
  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string || '';
      setUploadedFile({
        name: file.name,
        size: `${Math.round(file.size / 1024)} KB`,
        content: content
      });
      // Pre-fill prompt if empty
      if (!promptInput.trim()) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setPromptInput(cleanName);
      }
    };
    reader.readAsText(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Execution: Trigger AI Generation
  const handleGenerate = useCallback((overrideMode?: CogniGuideMode, overridePrompt?: string) => {
    const rawMode = overrideMode || activeMode;
    const mode = rawMode === 'hub' ? 'mindmap' : rawMode;
    const rawText = uploadedFile?.content || pastedNotes || overridePrompt || promptInput;
    const topic = overridePrompt || promptInput || uploadedFile?.name || 'Knowledge Synthesis';

    if (!rawText.trim() && !topic.trim()) return;

    setIsGenerating(true);

    // Simulate AI synthesis with short natural latency
    setTimeout(() => {
      const source = rawText.trim() ? rawText : topic;

      if (mode === 'mindmap') {
        const mm = generateMindMap(source, { maxBranches: branchCount });
        setGeneratedMindMap(mm);
        if (activeMode === 'hub') setActiveMode('mindmap');
      } else if (mode === 'flashcards') {
        const fc = generateFlashcards(source, cardCount);
        setGeneratedFlashcards(fc);
        setCurrentCardIndex(0);
        setIsCardFlipped(false);
        setCardMasteryStats({ mastered: 0, learning: 0, review: 0 });
        if (activeMode === 'hub') setActiveMode('flashcards');
      } else if (mode === 'quizzes') {
        const qz = generateQuiz(source, quizCount);
        setGeneratedQuiz(qz);
        setCurrentQuizIndex(0);
        setSelectedAnswers({});
        if (activeMode === 'hub') setActiveMode('quizzes');
      }

      setIsGenerating(false);
    }, 400);
  }, [activeMode, uploadedFile, pastedNotes, promptInput, branchCount, cardCount, quizCount]);

  // Quick preset sample trigger
  const handleApplyPreset = (presetName: string) => {
    setPromptInput(presetName);
    setUploadedFile(null);
    setPastedNotes('');
    handleGenerate(activeMode, presetName);
  };

  // Spaced-repetition card rating
  const handleRateCard = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!generatedFlashcards) return;

    setCardMasteryStats(prev => ({
      ...prev,
      mastered: rating === 'easy' ? prev.mastered + 1 : prev.mastered,
      learning: rating === 'good' || rating === 'hard' ? prev.learning + 1 : prev.learning,
      review: rating === 'again' ? prev.review + 1 : prev.review
    }));

    // Auto advance to next card
    if (currentCardIndex < generatedFlashcards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setIsCardFlipped(false);
    }
  };

  // Save generated material into Sankalp Notes
  const handleSaveToNotes = () => {
    if (activeMode === 'mindmap' && generatedMindMap) {
      const markdown = `# ${generatedMindMap.centralTopic}\n\n${generatedMindMap.overview}\n\n` +
        generatedMindMap.branches.map(b => `## ${b.title}\n${b.summary || ''}\n` +
          b.subtopics.map(s => `- **${s.title}**: ${s.details || ''}`).join('\n')
        ).join('\n\n');

      addItem({
        title: `Mind Map: ${generatedMindMap.centralTopic}`,
        body: markdown,
        type: 'note',
        pillar: 'mental',
        tags: ['mindmap', 'cogniguide', 'study']
      });
      setSaveFeedback(true);
      setTimeout(() => setSaveFeedback(false), 2000);
    } else if (activeMode === 'flashcards' && generatedFlashcards) {
      const markdown = `# Active Recall Flashcards: ${promptInput || 'Study Deck'}\n\n` +
        generatedFlashcards.map((f, i) => `### Card ${i + 1}: ${f.question}\n**Answer:** ${f.answer}\n*Key Takeaway:* ${f.keyTakeaway || ''}\n`).join('\n');

      addItem({
        title: `Flashcards: ${promptInput || 'Study Deck'} (${generatedFlashcards.length} cards)`,
        body: markdown,
        type: 'note',
        pillar: 'mental',
        tags: ['flashcards', 'active-recall', 'spaced-repetition']
      });
      setSaveFeedback(true);
      setTimeout(() => setSaveFeedback(false), 2000);
    }
  };

  // Export clean Markdown to clipboard
  const handleCopyMarkdown = () => {
    let content = '';
    if (activeMode === 'mindmap' && generatedMindMap) {
      content = `# ${generatedMindMap.centralTopic}\n\n` +
        generatedMindMap.branches.map(b => `## ${b.title}\n` + b.subtopics.map(s => `  - ${s.title}: ${s.details || ''}`).join('\n')).join('\n\n');
    } else if (activeMode === 'flashcards' && generatedFlashcards) {
      content = generatedFlashcards.map(f => `Q: ${f.question}\nA: ${f.answer}\n`).join('\n---\n\n');
    } else if (activeMode === 'quizzes' && generatedQuiz) {
      content = generatedQuiz.map((q, idx) => `Question ${idx + 1}: ${q.question}\n` +
        q.options.map(o => `  [${o.id}] ${o.text}`).join('\n') + `\nCorrect Answer: ${q.correctAnswer}\nExplanation: ${q.explanation}\n`).join('\n---\n\n');
    }

    navigator.clipboard.writeText(content);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  // Convert current mind map directly to flashcards or quiz
  const handleConvertMapToFlashcards = () => {
    if (!generatedMindMap) return;
    const cards = convertMindMapToFlashcards(generatedMindMap);
    setGeneratedFlashcards(cards);
    setCurrentCardIndex(0);
    setIsCardFlipped(false);
    setActiveMode('flashcards');
  };

  const handleConvertMapToQuiz = () => {
    if (!generatedMindMap) return;
    const quiz = convertMindMapToQuiz(generatedMindMap);
    setGeneratedQuiz(quiz);
    setCurrentQuizIndex(0);
    setSelectedAnswers({});
    setActiveMode('quizzes');
  };

  // Load a curated template from Mind Map Hub
  const handleLoadTemplate = (template: MindMapHubTemplate, targetMode: 'mindmap' | 'flashcards' | 'quizzes' | 'canvas') => {
    if (targetMode === 'mindmap') {
      const mm = templateToMindMapResult(template);
      setGeneratedMindMap(mm);
      setPromptInput(template.title);
      setActiveMode('mindmap');
    } else if (targetMode === 'flashcards') {
      const fc = templateToFlashcardItems(template);
      setGeneratedFlashcards(fc);
      setCurrentCardIndex(0);
      setIsCardFlipped(false);
      setCardMasteryStats({ mastered: 0, learning: 0, review: 0 });
      setPromptInput(template.title);
      setActiveMode('flashcards');
    } else if (targetMode === 'quizzes') {
      const qz = templateToQuizQuestions(template);
      setGeneratedQuiz(qz);
      setCurrentQuizIndex(0);
      setSelectedAnswers({});
      setPromptInput(template.title);
      setActiveMode('quizzes');
    } else if (targetMode === 'canvas') {
      const mm = templateToMindMapResult(template);
      if (onOpenInCanvas) {
        onOpenInCanvas(mm);
      } else {
        setGeneratedMindMap(mm);
        setActiveMode('mindmap');
      }
    }
  };

  // Render Hub Category Lucide Icon
  const renderCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Cpu': return <Cpu size={16} />;
      case 'GraduationCap': return <GraduationCap size={16} />;
      case 'HeartPulse': return <HeartPulse size={16} />;
      case 'Wallet': return <Wallet size={16} />;
      case 'Brain': return <Brain size={16} />;
      case 'Briefcase': return <Briefcase size={16} />;
      case 'Palette': return <Palette size={16} />;
      case 'MessageSquare': return <MessageSquare size={16} />;
      default: return <Compass size={16} />;
    }
  };

  // Active placeholder depending on mode
  const currentPlaceholder = activeMode === 'mindmap'
    ? "e.g., 'Concept map of System Architecture & Microservices...'"
    : activeMode === 'flashcards'
    ? "e.g., 'Flashcards on Cognitive Biases & Thinking Fast and Slow...'"
    : "e.g., '10 practice questions on Machine Learning Foundations...'";

  const settingsLabel = activeMode === 'flashcards'
    ? `${cardCount} cards`
    : activeMode === 'quizzes'
    ? `${quizCount} questions`
    : `${branchCount} branches`;

  return (
    <div className={`w-full flex flex-col items-center justify-start ${isModal ? 'p-2 sm:p-4' : 'p-4 sm:p-6'} bg-[#F7F9F6] dark:bg-[#0A0E14] text-slate-800 dark:text-slate-100 transition-colors`}>
      
      {/* 1. TOP COGNIGUIDE STUDIO CARD (Matching the exact design of the user's reference) */}
      <div className="w-full max-w-xl rounded-3xl bg-[#0E1520] border border-[#1A2536] shadow-2xl p-5 sm:p-7 text-white relative overflow-hidden">
        
        {/* Glow halo header backdrop */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-40 bg-blue-600/15 blur-3xl pointer-events-none rounded-full" />

        {/* Modal Close Button if opened in modal */}
        {isModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
            title="Close Studio"
          >
            <X size={16} />
          </button>
        )}

        {/* Segmented Top Pill Tabs: [ Mind Map ] [ Flashcards ] [ Quizzes ] [ Template Hub 🌟 ] */}
        <div className="flex items-center justify-center mb-6">
          <div className="inline-flex items-center bg-[#131B26] border border-[#1E293B] rounded-full p-1 shadow-inner flex-wrap justify-center gap-1">
            {[
              { id: 'mindmap', label: 'Mind Map' },
              { id: 'flashcards', label: 'Flashcards' },
              { id: 'quizzes', label: 'Quizzes' },
              { id: 'hub', label: 'Template Hub 🌟' }
            ].map(tab => {
              const isActive = activeMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveMode(tab.id as CogniGuideMode);
                    // If results exist in the target mode, keep them, otherwise reset view
                  }}
                  className={`px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#0B1017] text-[#3B82F6] shadow-[0_0_12px_rgba(59,130,246,0.3)] font-bold border border-[#2563EB]/40'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Middle Upload / Dropzone Container */}
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center transition-all duration-300 ${
            isDragging 
              ? 'border-blue-500 bg-blue-500/10' 
              : 'border-[#1E2A3C] hover:border-[#2D4059] bg-[#0A1017]/80'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
            accept=".pdf,.docx,.txt,.md,.json,image/*"
            className="hidden"
          />

          {/* Cloud Upload Icon in circular gradient */}
          <div className="w-14 h-14 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <UploadCloud className="w-7 h-7 text-[#3B82F6]" />
          </div>

          {/* Upload Text */}
          <p className="text-base sm:text-lg font-bold text-slate-100 tracking-tight">
            Drop files here or{' '}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-[#3B82F6] hover:text-[#60A5FA] underline font-bold cursor-pointer"
            >
              browse
            </button>
          </p>

          <p className="text-xs text-slate-400 mt-1 font-medium">
            Support for PDF, DOCX, Images, and Markdown
          </p>

          {/* Uploaded File Pill Indicator */}
          {uploadedFile && (
            <div className="mt-4 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-300 font-mono">
              <FileText size={13} className="text-blue-400" />
              <span className="truncate max-w-[200px]">{uploadedFile.name}</span>
              <span className="text-[10px] text-blue-400/80">({uploadedFile.size})</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setUploadedFile(null);
                }}
                className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>
          )}

          {/* Or Paste Raw Notes Toggle */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowPastedNotes(!showPastedNotes)}
              className="text-[11px] text-slate-400 hover:text-slate-200 underline font-medium cursor-pointer"
            >
              {showPastedNotes ? 'Hide direct notes editor' : 'Or paste textbook / raw notes text'}
            </button>
          </div>

          {/* Collapsible Direct Paste Textarea */}
          {showPastedNotes && (
            <div className="w-full mt-3">
              <textarea
                value={pastedNotes}
                onChange={(e) => setPastedNotes(e.target.value)}
                placeholder="Paste lecture notes, study guide, textbook chapter, or bullet points here..."
                rows={4}
                className="w-full p-3 rounded-xl bg-[#0F1722] border border-[#1E293B] text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors custom-scrollbar"
              />
            </div>
          )}
        </div>

        {/* 1-Click Sample Topics for Instant Testing */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider shrink-0">Try:</span>
          {[
            'Cognitive Biases',
            'Distributed Systems',
            'Deep Work Mastery'
          ].map(preset => (
            <button
              key={preset}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="px-2.5 py-1 rounded-lg bg-[#141E2C] hover:bg-blue-900/40 border border-[#1E293B] hover:border-blue-500/40 text-[11px] text-slate-300 hover:text-blue-300 font-medium whitespace-nowrap transition-all cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Bottom Pill Action Input Bar (Exact layout of the bottom input capsule in screenshot) */}
        <div className="mt-4 flex items-center justify-between gap-2 p-1.5 pl-4 bg-[#131B26] border border-[#1E293B] rounded-full shadow-lg relative">
          
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleGenerate();
              }
            }}
            placeholder={currentPlaceholder}
            className="flex-1 bg-transparent border-0 outline-none text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 pr-2 font-medium"
          />

          {/* Settings Capsule: e.g. ⚙ 15 cards / 10 questions */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSettingsMenu(!showSettingsMenu)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#0E1520] hover:bg-[#1A2536] border border-[#1E293B] text-xs font-mono text-slate-300 hover:text-white transition-all cursor-pointer whitespace-nowrap"
            >
              <Settings size={12} className="text-slate-400" />
              <span>{settingsLabel}</span>
              <ChevronDown size={11} className="text-slate-400" />
            </button>

            {/* Settings Dropdown Popover */}
            {showSettingsMenu && (
              <div className="absolute right-0 bottom-full mb-2 w-48 rounded-2xl bg-[#0E1520] border border-[#1E293B] shadow-2xl p-2.5 z-30 animate-in fade-in zoom-in-95">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                  {activeMode === 'flashcards' ? 'Deck Size' : activeMode === 'quizzes' ? 'Questions Count' : 'Mind Map Branches'}
                </p>
                <div className="space-y-1">
                  {activeMode === 'flashcards' && [5, 10, 15, 20].map(cnt => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => { setCardCount(cnt); setShowSettingsMenu(false); }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between cursor-pointer ${
                        cardCount === cnt ? 'bg-blue-600/20 text-blue-400 font-bold' : 'text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span>{cnt} flashcards</span>
                      {cardCount === cnt && <Check size={12} />}
                    </button>
                  ))}
                  {activeMode === 'quizzes' && [3, 5, 10, 15].map(cnt => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => { setQuizCount(cnt); setShowSettingsMenu(false); }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between cursor-pointer ${
                        quizCount === cnt ? 'bg-blue-600/20 text-blue-400 font-bold' : 'text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span>{cnt} questions</span>
                      {quizCount === cnt && <Check size={12} />}
                    </button>
                  ))}
                  {activeMode === 'mindmap' && [3, 4, 5, 6].map(cnt => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => { setBranchCount(cnt); setShowSettingsMenu(false); }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between cursor-pointer ${
                        branchCount === cnt ? 'bg-blue-600/20 text-blue-400 font-bold' : 'text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span>{cnt} main branches</span>
                      {branchCount === cnt && <Check size={12} />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Blue Circular Send Button with Paper Airplane */}
          <button
            type="button"
            onClick={() => handleGenerate()}
            disabled={isGenerating || (!promptInput.trim() && !uploadedFile && !pastedNotes.trim())}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all duration-200 shadow-md shadow-blue-500/30 cursor-pointer active:scale-95 shrink-0 ${
              isGenerating ? 'animate-pulse' : 'hover:scale-105'
            }`}
            title="Generate with AI"
          >
            {isGenerating ? (
              <Brain size={17} className="animate-spin text-white" />
            ) : (
              <Send size={15} className="text-white transform translate-x-[-1px] translate-y-[-1px]" />
            )}
          </button>
        </div>

      </div>

      {/* 2. DYNAMIC OUTPUT WORKSPACE SECTION */}
      <div className="w-full max-w-4xl mt-6">
        
        {/* ============================================================ */}
        {/* OUTPUT VIEW 1: ACTIVE RECALL FLASHCARDS DECK (Interactive) */}
        {/* ============================================================ */}
        {activeMode === 'flashcards' && generatedFlashcards && generatedFlashcards.length > 0 && (
          <div className="w-full rounded-3xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1A2536] shadow-xl p-5 sm:p-7">
            
            {/* Flashcard Header Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-[#1E293B]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    Spaced Repetition Deck
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    Card {currentCardIndex + 1} of {generatedFlashcards.length}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {generatedFlashcards[currentCardIndex]?.category || 'Active Recall Deck'}
                </h3>
              </div>

              {/* Deck Actions: Copy & Save */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {copyFeedback ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  <span>{copyFeedback ? 'Copied' : 'Export'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveToNotes}
                  className="px-3 py-1.5 rounded-xl bg-[#2E7D5B]/15 hover:bg-[#2E7D5B]/25 text-[#2E7D5B] dark:text-[#72C68B] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {saveFeedback ? <Check size={13} className="text-emerald-500" /> : <BookOpen size={13} />}
                  <span>{saveFeedback ? 'Saved!' : 'Save to Notes'}</span>
                </button>
              </div>
            </div>

            {/* Study Progress Bar */}
            <div className="w-full bg-slate-100 dark:bg-[#1A2536] h-1.5 rounded-full overflow-hidden mt-4">
              <div 
                className="bg-blue-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.round(((currentCardIndex + 1) / generatedFlashcards.length) * 100)}%` }}
              />
            </div>

            {/* The Interactive 3D Flip Flashcard */}
            <div className="my-6 flex justify-center">
              <div
                onClick={() => setIsCardFlipped(!isCardFlipped)}
                className={`w-full max-w-xl min-h-[260px] sm:min-h-[300px] p-6 sm:p-8 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col justify-between shadow-lg relative ${
                  isCardFlipped
                    ? 'bg-blue-50/60 dark:bg-[#121B2B] border-blue-300 dark:border-blue-500/40 text-slate-900 dark:text-slate-100'
                    : 'bg-slate-50 dark:bg-[#101824] border-slate-200 dark:border-[#223046] hover:border-blue-400 dark:hover:border-blue-500/30'
                }`}
              >
                {/* Front / Back Label */}
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  <span>{isCardFlipped ? 'ANSWER & SYNTHESIS' : 'PROMPT / CHALLENGE'}</span>
                  <span className="text-[10px] bg-white/60 dark:bg-white/[0.08] px-2 py-0.5 rounded-md">
                    Click card or press [Space] to flip
                  </span>
                </div>

                {/* Question or Answer Text */}
                <div className="my-auto py-4">
                  {!isCardFlipped ? (
                    <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
                      {generatedFlashcards[currentCardIndex]?.question}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                        {generatedFlashcards[currentCardIndex]?.answer}
                      </p>
                      {generatedFlashcards[currentCardIndex]?.keyTakeaway && (
                        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-700 dark:text-blue-300">
                          <span className="font-bold">Key Takeaway: </span>
                          {generatedFlashcards[currentCardIndex]?.keyTakeaway}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Hint */}
                <div className="text-right text-[11px] text-slate-400 font-mono">
                  Card {currentCardIndex + 1} • {isCardFlipped ? 'Flipped (Answer)' : 'Hidden (Question)'}
                </div>
              </div>
            </div>

            {/* Spaced-Repetition Difficulty Rating Buttons (When flipped) */}
            {isCardFlipped ? (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-2">
                <button
                  type="button"
                  onClick={() => handleRateCard('again')}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
                >
                  Again (&lt; 1 min)
                </button>
                <button
                  type="button"
                  onClick={() => handleRateCard('hard')}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer"
                >
                  Hard (12h)
                </button>
                <button
                  type="button"
                  onClick={() => handleRateCard('good')}
                  className="px-3.5 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-xs font-bold transition-all cursor-pointer"
                >
                  Good (1 day)
                </button>
                <button
                  type="button"
                  onClick={() => handleRateCard('easy')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer"
                >
                  Easy (4 days)
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between py-2">
                <button
                  type="button"
                  disabled={currentCardIndex === 0}
                  onClick={() => {
                    setCurrentCardIndex(prev => Math.max(0, prev - 1));
                    setIsCardFlipped(false);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCardFlipped(true)}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Show Answer (Space)
                </button>
                <button
                  type="button"
                  disabled={currentCardIndex === generatedFlashcards.length - 1}
                  onClick={() => {
                    setCurrentCardIndex(prev => Math.min(generatedFlashcards.length - 1, prev + 1));
                    setIsCardFlipped(false);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            )}

            {/* Study Mastery Diagnostic Ticker */}
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-[#1E293B] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Award size={14} className="text-amber-500" />
                <span>Mastered: {cardMasteryStats.mastered}</span>
              </span>
              <span>Needs Review: {cardMasteryStats.review}</span>
              <button
                type="button"
                onClick={() => {
                  setCurrentCardIndex(0);
                  setIsCardFlipped(false);
                  setCardMasteryStats({ mastered: 0, learning: 0, review: 0 });
                }}
                className="hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Restart Deck</span>
              </button>
            </div>

          </div>
        )}

        {/* ============================================================ */}
        {/* OUTPUT VIEW 2: AI MIND MAP TREE (Interactive Branching)    */}
        {/* ============================================================ */}
        {activeMode === 'mindmap' && generatedMindMap && (
          <div className="w-full rounded-3xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1A2536] shadow-xl p-5 sm:p-7">
            
            {/* Mind Map Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-[#1E293B]">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Concept Map Hierarchy
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  {generatedMindMap.centralTopic}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {generatedMindMap.overview}
                </p>
              </div>

              {/* Action Buttons: Open in Canvas, Study, Export */}
              <div className="flex flex-wrap items-center gap-2">
                {onOpenInCanvas && (
                  <button
                    type="button"
                    onClick={() => onOpenInCanvas(generatedMindMap)}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                    title="Open on 2D Infinite Canvas"
                  >
                    <Compass size={13} />
                    <span>Open in Canvas</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleConvertMapToFlashcards}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <BookOpen size={13} />
                  <span>Flashcards</span>
                </button>
                <button
                  type="button"
                  onClick={handleConvertMapToQuiz}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <HelpCircle size={13} />
                  <span>Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="p-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  title="Copy Outline"
                >
                  {copyFeedback ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            {/* Tree Branch Visualizer */}
            <div className="mt-5 space-y-4">
              {generatedMindMap.branches.map((branch, bIdx) => {
                const isCollapsed = collapsedBranches[branch.id];
                return (
                  <div
                    key={branch.id}
                    className="rounded-2xl border border-slate-200/80 dark:border-[#1E293B] bg-slate-50/60 dark:bg-[#121A26] overflow-hidden transition-all"
                  >
                    {/* Branch Header */}
                    <div
                      onClick={() => setCollapsedBranches(prev => ({ ...prev, [branch.id]: !prev[branch.id] }))}
                      className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-100 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span 
                          className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                          style={{ backgroundColor: branch.color || '#2E7D5B' }}
                        />
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {bIdx + 1}. {branch.title}
                          </h4>
                          {branch.summary && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {branch.summary}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded bg-white dark:bg-black/30 border border-slate-200/60 dark:border-white/[0.06]">
                          {branch.subtopics.length} nodes
                        </span>
                        {isCollapsed ? <ChevronRight size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                      </div>
                    </div>

                    {/* Subtopic Leaf Nodes */}
                    {!isCollapsed && (
                      <div className="p-3.5 pt-0 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {branch.subtopics.map(sub => (
                          <div
                            key={sub.id}
                            className="p-3 rounded-xl bg-white dark:bg-[#0E1520] border border-slate-200/70 dark:border-[#1A2536] text-xs shadow-2xs"
                          >
                            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                              <span>{sub.title}</span>
                            </p>
                            {sub.details && (
                              <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed text-[11.5px]">
                                {sub.details}
                              </p>
                            )}
                            {sub.examples && sub.examples.length > 0 && (
                              <p className="text-[10.5px] text-slate-400 mt-1.5 italic">
                                Example: {sub.examples.join(', ')}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Save Action */}
            <div className="mt-5 pt-3 border-t border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                CogniGuide Structured Synthesis • Ready for review & spatial mapping
              </span>
              <button
                type="button"
                onClick={handleSaveToNotes}
                className="px-3.5 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                {saveFeedback ? <Check size={13} /> : <BookOpen size={13} />}
                <span>{saveFeedback ? 'Saved in Notes' : 'Save as Note'}</span>
              </button>
            </div>

          </div>
        )}

        {/* ============================================================ */}
        {/* OUTPUT VIEW 3: PRACTICE QUIZZES RUNNER (Interactive Test)   */}
        {/* ============================================================ */}
        {activeMode === 'quizzes' && generatedQuiz && generatedQuiz.length > 0 && (
          <div className="w-full rounded-3xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1A2536] shadow-xl p-5 sm:p-7">
            
            {/* Quiz Header Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-[#1E293B]">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  Concept Mastery Practice
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  Question {currentQuizIndex + 1} of {generatedQuiz.length}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.06] px-2.5 py-1 rounded-lg">
                  Score: {Object.entries(selectedAnswers).filter(([idx, ans]) => generatedQuiz[Number(idx)]?.correctAnswer === ans).length} / {generatedQuiz.length}
                </span>
              </div>
            </div>

            {/* Question Card */}
            <div className="my-5">
              <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                {generatedQuiz[currentQuizIndex]?.question}
              </p>

              {/* 4 Selectable Option Cards (A, B, C, D) */}
              <div className="mt-5 space-y-2.5">
                {generatedQuiz[currentQuizIndex]?.options.map(opt => {
                  const currentSelected = selectedAnswers[currentQuizIndex];
                  const isSelected = currentSelected === opt.id;
                  const isCorrect = opt.id === generatedQuiz[currentQuizIndex]?.correctAnswer;
                  const hasAnswered = !!currentSelected;

                  let optionClass = 'bg-slate-50 dark:bg-[#121B2A] border-slate-200 dark:border-[#1E2A3C] text-slate-800 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500/40';

                  if (hasAnswered) {
                    if (isCorrect) {
                      optionClass = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-800 dark:text-emerald-300 font-semibold';
                    } else if (isSelected && !isCorrect) {
                      optionClass = 'bg-rose-500/15 border-rose-500/60 text-rose-800 dark:text-rose-300';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => {
                        setSelectedAnswers(prev => ({ ...prev, [currentQuizIndex]: opt.id }));
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-200 flex items-center justify-between cursor-pointer ${optionClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-mono font-bold text-xs ${
                          hasAnswered && isCorrect
                            ? 'bg-emerald-500 text-white'
                            : hasAnswered && isSelected && !isCorrect
                            ? 'bg-rose-500 text-white'
                            : 'bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
                        }`}>
                          {opt.id}
                        </span>
                        <span className="text-xs sm:text-sm">{opt.text}</span>
                      </div>

                      {hasAnswered && isCorrect && <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />}
                      {hasAnswered && isSelected && !isCorrect && <XCircle size={16} className="text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Instant Explanation Box (when answered) */}
              {selectedAnswers[currentQuizIndex] && (
                <div className="mt-4 p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/40 text-xs text-blue-950 dark:text-blue-200 animate-in fade-in duration-200">
                  <div className="font-bold flex items-center gap-1.5 mb-1 text-blue-700 dark:text-blue-300">
                    <Sparkles size={13} />
                    <span>Concept Rationale:</span>
                  </div>
                  <p className="leading-relaxed">
                    {generatedQuiz[currentQuizIndex]?.explanation}
                  </p>
                </div>
              )}
            </div>

            {/* Quiz Navigation Controls */}
            <div className="pt-3 border-t border-slate-200 dark:border-[#1E293B] flex items-center justify-between">
              <button
                type="button"
                disabled={currentQuizIndex === 0}
                onClick={() => setCurrentQuizIndex(prev => Math.max(0, prev - 1))}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft size={13} />
                <span>Previous</span>
              </button>

              <button
                type="button"
                disabled={currentQuizIndex === generatedQuiz.length - 1}
                onClick={() => setCurrentQuizIndex(prev => Math.min(generatedQuiz.length - 1, prev + 1))}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1"
              >
                <span>Next Question</span>
                <ArrowRight size={13} />
              </button>
            </div>

          </div>
        )}

        {/* ============================================================ */}
        {/* OUTPUT VIEW 4: AI MIND MAP HUB & PROGRAMMATIC LANDINGS       */}
        {/* ============================================================ */}
        {activeMode === 'hub' && (
          <div className="w-full space-y-6">
            
            {/* 1. Hub Header Card */}
            <div className="w-full rounded-3xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1A2536] shadow-xl p-5 sm:p-7 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center gap-1.5">
                      <Sparkles size={11} />
                      AI Mind Map Hub
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      8 Topic Hubs • Multi-Language
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">
                    AI Mind Map Templates & Programmatic Landings
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                    Browse CogniGuide’s AI mind map landing pages by topic. Upload files or prompts to generate visual outlines, then edit, export, or convert to flashcards.
                  </p>
                </div>
              </div>

              {/* Search & Language Filters Bar */}
              <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Search input */}
                <div className="flex-1 relative">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={hubSearchQuery}
                    onChange={(e) => setHubSearchQuery(e.target.value)}
                    placeholder="Search mind maps by topic (e.g., Raft, Biology, Investing, UX)..."
                    className="w-full pl-9 pr-8 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#131B26] border border-slate-200 dark:border-[#1E293B] text-xs sm:text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  {hubSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setHubSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {/* Language Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 custom-scrollbar">
                  {[
                    { id: 'all', label: 'All Languages' },
                    { id: 'en', label: '🇬🇧 EN' },
                    { id: 'it', label: '🇮🇹 IT' },
                    { id: 'fr', label: '🇫🇷 FR' }
                  ].map(lang => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => setSelectedLanguage(lang.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        selectedLanguage === lang.id
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-[#131B26] border border-slate-200 dark:border-[#1E293B] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hub Category Pill Row */}
              <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1.5 custom-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedHubCategory('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedHubCategory === 'all'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-[#131B26] border border-slate-200 dark:border-[#1E293B] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  All Hubs ({MIND_MAP_TEMPLATES.length})
                </button>
                {MIND_MAP_HUBS.map(hub => {
                  const isSelected = selectedHubCategory === hub.id;
                  const tplCount = MIND_MAP_TEMPLATES.filter(t => t.hubId === hub.id).length;
                  return (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => setSelectedHubCategory(hub.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-blue-600 text-white font-bold shadow-sm'
                          : 'bg-slate-100 dark:bg-[#131B26] border border-slate-200 dark:border-[#1E293B] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <span>{hub.title}</span>
                      <span className="text-[10px] opacity-75 font-mono">({tplCount})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. 8 Subhub Programmatic Landing Cards (User's Official Request) */}
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Featured Topic Hubs & Programmatic Outlines
                </h3>
                {selectedHubCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedHubCategory('all')}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                  >
                    View All Categories
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {MIND_MAP_HUBS.map(hub => {
                  const isSelected = selectedHubCategory === hub.id;
                  const tplCount = MIND_MAP_TEMPLATES.filter(t => t.hubId === hub.id).length;
                  return (
                    <div
                      key={hub.id}
                      onClick={() => setSelectedHubCategory(hub.id)}
                      className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                        isSelected
                          ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-500 shadow-md ring-1 ring-blue-500/30'
                          : 'bg-white dark:bg-[#0E1520] border-slate-200 dark:border-[#1A2536] hover:border-blue-400 dark:hover:border-blue-500/40 hover:shadow-md'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <div 
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-sm"
                            style={{ backgroundColor: hub.color }}
                          >
                            {renderCategoryIcon(hub.iconName)}
                          </div>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400">
                            {tplCount} {tplCount === 1 ? 'map' : 'maps'}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {hub.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {hub.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                        <span>Explore subhubs</span>
                        <ChevronRight size={13} className="transform group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Curated Templates Grid with Instant 1-Click Launchers */}
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Ready-to-Study Curated Mind Maps ({getFilteredTemplates(selectedHubCategory, hubSearchQuery, selectedLanguage).length})
                </h3>
              </div>

              {getFilteredTemplates(selectedHubCategory, hubSearchQuery, selectedLanguage).length === 0 ? (
                <div className="w-full rounded-2xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1A2536] p-8 text-center">
                  <Brain size={32} className="mx-auto text-slate-400 mb-2 opacity-50" />
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    No mind map templates found
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Try adjusting your search terms or clearing category / language filters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedHubCategory('all');
                      setHubSearchQuery('');
                      setSelectedLanguage('all');
                    }}
                    className="mt-3 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getFilteredTemplates(selectedHubCategory, hubSearchQuery, selectedLanguage).map(tpl => {
                    const hub = MIND_MAP_HUBS.find(h => h.id === tpl.hubId);
                    return (
                      <div
                        key={tpl.id}
                        className="rounded-2xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1A2536] shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between"
                      >
                        <div>
                          {/* Template Badge Header */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span 
                              className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase text-white shadow-xs"
                              style={{ backgroundColor: hub?.color || '#2563EB' }}
                            >
                              {hub?.title || 'Knowledge'}
                            </span>
                            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] font-semibold text-slate-700 dark:text-slate-300">
                                {tpl.languageLabel}
                              </span>
                              <span>•</span>
                              <span>{tpl.nodeCount} nodes</span>
                              <span>•</span>
                              <span>~{tpl.estMinutes}m</span>
                            </div>
                          </div>

                          {/* Title & Subtitle */}
                          <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                            {tpl.title}
                          </h4>
                          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                            {tpl.subtitle}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                            {tpl.description}
                          </p>

                          {/* Branch Tags Preview */}
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {tpl.tags.map(t => (
                              <span
                                key={t}
                                className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-[#131B26] border border-slate-200 dark:border-[#1E293B] text-[10px] font-medium text-slate-600 dark:text-slate-400"
                              >
                                #{t}
                              </span>
                            ))}
                          </div>

                          {/* Branches Structural Mini Preview */}
                          <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-[#131B26] border border-slate-200/60 dark:border-[#1E293B]/60 text-xs">
                            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1 font-bold">
                              Branch Structure ({tpl.data.branches.length} branches):
                            </span>
                            <div className="space-y-1">
                              {tpl.data.branches.map((b, bIdx) => (
                                <div key={bIdx} className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: b.color || hub?.color || '#3B82F6' }} />
                                  <span className="font-semibold">{b.title}:</span>
                                  <span className="text-slate-500 dark:text-slate-400 truncate">{b.summary}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* 4 One-Click Action Buttons */}
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <button
                            type="button"
                            onClick={() => handleLoadTemplate(tpl, 'mindmap')}
                            className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                            title="Open interactive Mind Map tree"
                          >
                            <span>🗺 Mind Map</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLoadTemplate(tpl, 'flashcards')}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-800 dark:text-white text-xs font-semibold border border-slate-200 dark:border-white/[0.08] transition-all flex items-center justify-center gap-1 cursor-pointer"
                            title="Launch active recall flashcards"
                          >
                            <span>🃏 Flashcards</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLoadTemplate(tpl, 'quizzes')}
                            className="px-2.5 py-1.5 rounded-xl bg-purple-600/15 hover:bg-purple-600/25 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer"
                            title="Take practice quiz"
                          >
                            <span>🎯 Quiz</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLoadTemplate(tpl, 'canvas')}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer"
                            title="Open in 2D Spatial Canvas"
                          >
                            <span>📥 Canvas</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 4. Multilingual Programmatic Landing Links & Related Tools */}
            <div className="w-full rounded-2xl bg-slate-100 dark:bg-[#131B26] border border-slate-200 dark:border-[#1E293B] p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Languages Navigation */}
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    <Globe size={14} className="text-blue-500" />
                    <span>Mind maps in your language:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { code: 'en', label: 'English (en)' },
                      { code: 'it', label: 'Italiano (it)' },
                      { code: 'fr', label: 'Français (fr)' },
                      { code: 'es', label: 'Español (es)' },
                      { code: 'de', label: 'Deutsch (de)' }
                    ].map(lang => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setSelectedLanguage(lang.code)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          selectedLanguage === lang.code
                            ? 'bg-blue-600 text-white font-bold'
                            : 'bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1E293B] text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Related Mind Mapping Tools */}
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    <Sparkles size={14} className="text-amber-500" />
                    <span>Related Mind Mapping Tools:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveMode('mindmap')}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1E293B] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>Concept Map Generator</span>
                      <ArrowRight size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMode('flashcards')}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1E293B] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>AI Flashcard Generator</span>
                      <ArrowRight size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMode('quizzes')}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0E1520] border border-slate-200 dark:border-[#1E293B] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>Practice Quizzes</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* Empty State when no results are generated yet in non-hub modes */}
        {activeMode !== 'hub' && (
          ((activeMode === 'mindmap' && !generatedMindMap) ||
           (activeMode === 'flashcards' && !generatedFlashcards) ||
           (activeMode === 'quizzes' && !generatedQuiz)) && (
            <div className="w-full rounded-3xl bg-white/70 dark:bg-[#0E1520]/70 border border-slate-200/80 dark:border-[#1A2536]/80 p-6 sm:p-8 text-center backdrop-blur-sm">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center mx-auto mb-3 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
                <Brain size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {activeMode === 'mindmap' && 'Ready to Generate Your Mind Map'}
                {activeMode === 'flashcards' && 'Ready to Generate Active Recall Flashcards'}
                {activeMode === 'quizzes' && 'Ready to Generate Practice Questions'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
                Type any topic or upload notes in the studio card above, or explore curated pre-built outlines in the Template Hub.
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveMode('hub')}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles size={13} />
                  <span>Explore Template Hub (8 Categories)</span>
                </button>
              </div>
            </div>
          )
        )}

      </div>
    </div>
  );
};
