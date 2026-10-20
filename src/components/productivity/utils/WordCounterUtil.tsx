import React, { useState, useMemo } from 'react';
import { 
  Copy, 
  Check, 
  Trash2, 
  Download, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Sparkles, 
  Clock, 
  Type, 
  AlignLeft 
} from 'lucide-react';

export const WordCounterUtil: React.FC = () => {

  const [text, setText] = useState<string>(() => {
    try {
      return localStorage.getItem('sankalp_util_word_counter_text') || '';
    } catch {
      return '';
    }
  });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const handleTextChange = (newVal: string) => {
    setText(newVal);
    try {
      localStorage.setItem('sankalp_util_word_counter_text', newVal);
    } catch (e) {
      console.error(e);
    }
  };

  // Text metrics calculation
  const metrics = useMemo(() => {
    if (!text.trim()) {
      return {
        words: 0,
        characters: 0,
        charactersNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTimeMinutes: 0,
        speakingTimeMinutes: 0
      };
    }

    const wordsArray = text.trim().match(/\b[\w'-]+\b/g) || [];
    const words = wordsArray.length;
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s+/g, '').length;
    
    // Sentence count based on terminal punctuation
    const sentences = (text.match(/[^.!?]+[.!?]+(\s|$)/g) || []).length || (text.trim() ? 1 : 0);
    
    // Paragraphs
    const paragraphs = text.split(/\n+/).filter(p => p.trim().length > 0).length;

    // Reading & Speaking times (200 wpm reading, 130 wpm speaking)
    const readingTimeMinutes = Math.ceil(words / 200);
    const speakingTimeMinutes = Math.ceil(words / 130);

    return {
      words,
      characters,
      charactersNoSpaces,
      sentences,
      paragraphs,
      readingTimeMinutes,
      speakingTimeMinutes
    };
  }, [text]);

  // Case Conversion Functions
  const toUppercase = () => handleTextChange(text.toUpperCase());
  const toLowercase = () => handleTextChange(text.toLowerCase());
  
  const toTitleCase = () => {
    const formatted = text.replace(
      /\w\S*/g,
      txt => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
    handleTextChange(formatted);
  };

  const toSentenceCase = () => {
    const formatted = text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase());
    handleTextChange(formatted);
  };

  const toCamelCase = () => {
    const formatted = text
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (_m, chr) => chr.toUpperCase())
      .replace(/^[A-Z]/, c => c.toLowerCase());
    handleTextChange(formatted);
  };

  const toSnakeCase = () => {
    const formatted = text
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^\w_]/g, '');
    handleTextChange(formatted);
  };

  const toKebabCase = () => {
    const formatted = text
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '');
    handleTextChange(formatted);
  };

  // Cleanup Functions
  const removeExtraSpaces = () => {
    const cleaned = text.replace(/[ \t]+/g, ' ').replace(/\n +/g, '\n').replace(/ +\n/g, '\n');
    handleTextChange(cleaned);
  };

  const trimLines = () => {
    const cleaned = text.split('\n').map(line => line.trim()).join('\n');
    handleTextChange(cleaned);
  };

  const removeEmptyLines = () => {
    const cleaned = text.split('\n').filter(line => line.trim().length > 0).join('\n');
    handleTextChange(cleaned);
  };

  const stripHtmlTags = () => {
    const cleaned = text.replace(/<[^>]*>?/gm, '');
    handleTextChange(cleaned);
  };

  const handleCopyText = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sankalp_text_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    handleTextChange('');
  };


  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-900 dark:text-slate-100 ${
      isFullscreen ? 'fixed inset-0 z-50 p-6 bg-white dark:bg-[#0E1318] overflow-y-auto max-w-none' : ''
    }`}>
      {/* HEADER SECTION */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Type className="w-7 h-7 text-slate-200" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Word Counter &amp; Text Formatter
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Count words, characters, sentences, and paragraphs in real time. Clean whitespace, convert letter case, and format text instantly in your browser.
            </p>
          </div>

          {/* Action icon buttons */}
          <div className="flex items-center gap-1 shrink-0 self-start sm:self-auto text-slate-400">
            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title="Split View"
            >
              <Columns2 size={16} />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg hover:bg-[#1E2530] hover:text-slate-200 transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isBookmarked ? 'text-[#2E7D5B] dark:text-[#72C68B]' : 'hover:text-slate-200'
              }`}
              title="Bookmark"
            >
              <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setIsStarred(!isStarred)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isStarred ? 'text-[#2E7D5B] dark:text-[#72C68B]' : 'hover:text-slate-200'
              }`}
              title="Star"
            >
              <Star size={16} className={isStarred ? 'fill-current' : ''} />
            </button>
          </div>
        </div>

      {/* 4 PRIMARY METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] shadow-2xs text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl sm:text-3xl font-bold text-[#2E7D5B] dark:text-[#72C68B] font-sans tracking-tight">
            {metrics.words.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1 select-none">
            WORDS
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] shadow-2xs text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl sm:text-3xl font-bold text-cyan-600 dark:text-cyan-400 font-sans tracking-tight">
            {metrics.characters.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1 select-none">
            CHARACTERS
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] shadow-2xs text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 font-sans tracking-tight">
            {metrics.sentences.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1 select-none">
            SENTENCES
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] shadow-2xs text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl sm:text-3xl font-bold text-[#2E7D5B] dark:text-[#72C68B] dark:text-[#2E7D5B] dark:text-[#72C68B] font-sans tracking-tight">
            {metrics.paragraphs.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1 select-none">
            PARAGRAPHS
          </div>
        </div>
      </div>

      {/* SECONDARY INFO STRIP (Chars without spaces, Reading & Speaking time) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/80 dark:bg-[#161B22]/80 border border-slate-200 dark:border-white/[0.08] text-xs text-slate-600 dark:text-slate-400 shadow-2xs">
        <div className="flex items-center gap-4">
          <span>
            Without spaces: <strong className="text-slate-900 dark:text-slate-200">{metrics.charactersNoSpaces.toLocaleString()}</strong>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <Clock size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
            Reading time: <strong className="text-slate-200">~{metrics.readingTimeMinutes} min</strong>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <AlignLeft size={13} className="text-cyan-400" />
            Speaking time: <strong className="text-slate-200">~{metrics.speakingTimeMinutes} min</strong>
          </span>
        </div>

        <div className="flex items-center gap-1 text-emerald-400 font-medium">
          <Check size={12} className="stroke-[2.5]" />
          <span>Autosaved</span>
        </div>
      </div>

      {/* TEXT INPUT AREA */}
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Type or paste your text here to analyze and format..."
          className="w-full h-64 sm:h-72 p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] focus:border-[#2E7D5B] dark:focus:border-[#39845A] outline-none text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-sans leading-relaxed resize-y placeholder-slate-400 dark:placeholder-slate-500 shadow-2xs transition-colors"
        />
      </div>

      {/* TOOLBAR CONTROLS: FORMATTING & TRANSFORMATIONS */}
      <div className="space-y-3 p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] shadow-2xs">
        {/* Case Transformations */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Type size={13} />
            <span>Case:</span>
          </span>
          <button
            type="button"
            onClick={toSentenceCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            Sentence case
          </button>
          <button
            type="button"
            onClick={toTitleCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            Title Case
          </button>
          <button
            type="button"
            onClick={toUppercase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            UPPERCASE
          </button>
          <button
            type="button"
            onClick={toLowercase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            lowercase
          </button>
          <button
            type="button"
            onClick={toCamelCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            camelCase
          </button>
          <button
            type="button"
            onClick={toSnakeCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            snake_case
          </button>
          <button
            type="button"
            onClick={toKebabCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            kebab-case
          </button>
        </div>

        {/* Cleaners & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#414441]/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium mr-1 flex items-center gap-1">
              <Sparkles size={13} />
              <span>Clean:</span>
            </span>
            <button
              type="button"
              onClick={removeExtraSpaces}
              disabled={!text}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Extra Spaces
            </button>
            <button
              type="button"
              onClick={trimLines}
              disabled={!text}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Trim Lines
            </button>
            <button
              type="button"
              onClick={removeEmptyLines}
              disabled={!text}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Empty Lines
            </button>
            <button
              type="button"
              onClick={stripHtmlTags}
              disabled={!text}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Strip HTML
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              disabled={!text}
              className="px-3 py-1.5 rounded-lg bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 shadow-xs"
            >
              {copiedText ? <Check size={13} className="text-white" /> : <Copy size={13} />}
              <span>{copiedText ? 'Copied' : 'Copy Text'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!text}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#1E2530] dark:hover:bg-[#26303E] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Download size={13} />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={!text}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 dark:bg-[#1E2530] dark:hover:bg-rose-950/40 border border-slate-200 dark:border-white/[0.08] hover:border-rose-300 dark:hover:border-rose-500/50 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer disabled:opacity-40"
              title="Clear text"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      </div>
  );
};
