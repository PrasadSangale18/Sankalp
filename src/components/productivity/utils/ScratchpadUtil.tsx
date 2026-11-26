import React, { useState, useEffect } from 'react';
import { FileEdit, Copy, Check, Download, Trash2, Eye, Edit3 } from 'lucide-react';

export const ScratchpadUtil: React.FC = () => {
  const [content, setContent] = useState(() => {
    return localStorage.getItem('sankalp_util_scratchpad') || 
`# Quick Scratchpad
Drop ideas, code snippets, temporary clipboard fragments, or draft notes here.

- Automatically persists locally in your browser
- Instant Markdown preview
- Zero-lag keystroke capture`;
  });

  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    localStorage.setItem('sankalp_util_scratchpad', content);
  }, [content]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (format: 'md' | 'txt') => {
    const mime = format === 'md' ? 'text/markdown' : 'text/plain';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scratchpad_${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const wordCount = (content.trim().match(/\S+/g) || []).length;
  const charCount = content.length;
  const lineCount = content ? content.split('\n').length : 0;
  const readTimeMin = Math.ceil(wordCount / 200);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {/* Header and Toolbar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileEdit className="w-5 h-5 text-[var(--accent-ink)]" />
            <span>Ephemeral Scratchpad</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Instant autosaving buffer with live word count and Markdown export</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              showPreview
                ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white border-[var(--accent-primary)] dark:border-[#39845A]'
                : 'bg-slate-100 dark:bg-[#0a0a0a] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
            }`}
          >
            {showPreview ? <Edit3 size={13} /> : <Eye size={13} />}
            <span>{showPreview ? 'Edit' : 'Preview'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
            title="Copy all to clipboard"
          >
            {copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
          </button>

          <button
            type="button"
            onClick={() => handleDownload('md')}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
            title="Download as Markdown (.md)"
          >
            <Download size={15} />
          </button>

          <button
            type="button"
            onClick={() => setContent('')}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-rose-500/10 hover:text-rose-500 text-slate-400 cursor-pointer transition-colors"
            title="Clear Scratchpad"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Editor Box */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col min-h-[420px]">
        {showPreview ? (
          <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap flex-1">
            {content}
          </div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type or paste anything here... autosaves every keypress"
            className="w-full flex-1 min-h-[360px] bg-transparent border-0 outline-none resize-none text-xs sm:text-sm font-mono leading-relaxed text-slate-900 dark:text-slate-100"
          />
        )}

        {/* Live Metrics Footer */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/[0.04] flex items-center justify-between text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-4">
            <span>{wordCount} words</span>
            <span>•</span>
            <span>{charCount} characters</span>
            <span>•</span>
            <span>{lineCount} lines</span>
          </div>
          <span>~{readTimeMin} min read</span>
        </div>
      </div>
    </div>
  );
};
