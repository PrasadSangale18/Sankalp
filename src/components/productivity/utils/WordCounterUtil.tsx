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
  Info, 
  Code2, 
  Sparkles, 
  Clock, 
  Type, 
  AlignLeft 
} from 'lucide-react';

export const WordCounterUtil: React.FC = () => {
  // Check if loaded in embed mode (?embed=1)
  const isEmbed = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('embed') === '1';
  }, []);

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
  const [copiedSnippet, setCopiedSnippet] = useState(false);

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

  const handleCopySnippet = () => {
    const snippet = `<iframe src="https://word-counter.utils.com?embed=1" style="width:100%; height:620px; border:1px solid #ccc; border-radius:8px" title="Word Counter & Text Formatter"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 ${
      isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''
    }`}>
      {/* HEADER SECTION (Hidden in Embed Mode) */}
      {!isEmbed && (
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Type className="w-7 h-7 text-slate-200" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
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
                isBookmarked ? 'text-amber-400' : 'hover:text-slate-200'
              }`}
              title="Bookmark"
            >
              <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setIsStarred(!isStarred)}
              className={`p-1.5 rounded-lg hover:bg-[#1E2530] transition-colors cursor-pointer ${
                isStarred ? 'text-amber-400' : 'hover:text-slate-200'
              }`}
              title="Star"
            >
              <Star size={16} className={isStarred ? 'fill-current' : ''} />
            </button>
          </div>
        </div>
      )}

      {/* 4 PRIMARY METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl sm:text-3xl font-bold text-blue-500 font-sans tracking-tight">
            {metrics.words.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 select-none">
            WORDS
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl sm:text-3xl font-bold text-blue-500 font-sans tracking-tight">
            {metrics.characters.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 select-none">
            CHARACTERS
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl sm:text-3xl font-bold text-blue-500 font-sans tracking-tight">
            {metrics.sentences.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 select-none">
            SENTENCES
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center flex flex-col justify-center min-h-[92px]">
          <div className="text-2xl sm:text-3xl font-bold text-blue-500 font-sans tracking-tight">
            {metrics.paragraphs.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 select-none">
            PARAGRAPHS
          </div>
        </div>
      </div>

      {/* SECONDARY INFO STRIP (Chars without spaces, Reading & Speaking time) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#141A22]/60 border border-[#414441] text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <span>
            Without spaces: <strong className="text-slate-200">{metrics.charactersNoSpaces.toLocaleString()}</strong>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <Clock size={13} className="text-indigo-400" />
            Reading time: <strong className="text-slate-200">~{metrics.readingTimeMinutes} min</strong>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <AlignLeft size={13} className="text-amber-400" />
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
          className="w-full h-64 sm:h-72 p-4 rounded-xl bg-[#141A22] border border-[#414441] focus:border-slate-500 outline-none text-slate-200 text-xs sm:text-sm font-sans leading-relaxed resize-y placeholder-slate-500 transition-colors"
        />
      </div>

      {/* TOOLBAR CONTROLS: FORMATTING & TRANSFORMATIONS */}
      <div className="space-y-3 p-4 rounded-xl bg-[#141A22] border border-[#414441]">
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
            className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            Sentence case
          </button>
          <button
            type="button"
            onClick={toTitleCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            Title Case
          </button>
          <button
            type="button"
            onClick={toUppercase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            UPPERCASE
          </button>
          <button
            type="button"
            onClick={toLowercase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            lowercase
          </button>
          <button
            type="button"
            onClick={toCamelCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            camelCase
          </button>
          <button
            type="button"
            onClick={toSnakeCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            snake_case
          </button>
          <button
            type="button"
            onClick={toKebabCase}
            disabled={!text}
            className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            kebab-case
          </button>
        </div>

        {/* Cleaners & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#414441]/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
              <Sparkles size={13} />
              <span>Clean:</span>
            </span>
            <button
              type="button"
              onClick={removeExtraSpaces}
              disabled={!text}
              className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Extra Spaces
            </button>
            <button
              type="button"
              onClick={trimLines}
              disabled={!text}
              className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Trim Lines
            </button>
            <button
              type="button"
              onClick={removeEmptyLines}
              disabled={!text}
              className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Empty Lines
            </button>
            <button
              type="button"
              onClick={stripHtmlTags}
              disabled={!text}
              className="px-2.5 py-1 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-xs text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Strip HTML
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              disabled={!text}
              className="px-3 py-1.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] text-slate-100 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 shadow-sm"
            >
              {copiedText ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              <span>{copiedText ? 'Copied' : 'Copy Text'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!text}
              className="px-3 py-1.5 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Download size={13} />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={!text}
              className="p-1.5 rounded-lg bg-[#2a2b2a] hover:bg-rose-950/40 border border-[#414441] hover:border-rose-500/50 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer disabled:opacity-40"
              title="Clear text"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) - Hidden in embed mode */}
      {!isEmbed && (
        <div className="pt-8 border-t border-[#414441] space-y-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
            <Info className="w-5 h-5 text-slate-400" />
            <span>How It Works</span>
          </div>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            The Word Counter &amp; Text Formatter analyzes text client-side in your browser. All statistics and transformations occur instantly without sending your writing to any external server. Your drafted text is automatically saved locally.
          </p>

          <div className="space-y-1.5">
            <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Metrics &amp; Reading Speeds</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Calculates total words, characters (with and without whitespace), sentences, and paragraphs. Reading time is estimated at a standard 200 words per minute (WPM), while speaking time is estimated at a comfortable speech rate of 130 WPM.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Formatting &amp; Case Transformations</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Quickly transform text between Sentence case, Title Case, UPPERCASE, lowercase, camelCase, snake_case, and kebab-case. Use the Clean buttons to normalize multiple spaces, trim trailing line whitespace, remove empty blank lines, or strip HTML formatting tags.
            </p>
          </div>

          {/* Embed This Util */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
              <Code2 className="w-4 h-4 text-slate-400" />
              <span>Embed This Util</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              You can embed this util on your own site as a widget. Adding <code className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-400 font-mono text-xs">?embed=1</code> to the URL loads a compact version with just the tool itself; no header, menu, or documentation. Paste this snippet into your HTML:
            </p>
            <div className="p-3 rounded-lg bg-[#0D1217] border border-[#414441] text-xs font-mono text-slate-300 overflow-x-auto select-all">
              &lt;iframe src=&quot;https://word-counter.utils.com?embed=1&quot; style=&quot;width:100%; height:620px; border:1px solid #ccc; border-radius:8px&quot; title=&quot;Word Counter &amp; Text Formatter&quot;&gt;&lt;/iframe&gt;
            </div>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleCopySnippet}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer flex items-center gap-1"
              >
                {copiedSnippet ? (
                  <>
                    <Check size={13} className="text-emerald-400" />
                    <span className="text-emerald-400">Copied snippet</span>
                  </>
                ) : (
                  <span>Copy snippet</span>
                )}
              </button>
              <span className="text-xs text-slate-500">Adjust the height to taste.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
