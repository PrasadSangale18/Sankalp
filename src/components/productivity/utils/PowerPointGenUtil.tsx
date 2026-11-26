import React, { useState } from 'react';
import { Presentation, Plus, Download, ChevronLeft, ChevronRight } from 'lucide-react';

interface Slide {
  id: string;
  title: string;
  bullets: string[];
  kpiNumber?: string;
  kpiLabel?: string;
}

const DEFAULT_SLIDES: Slide[] = [
  {
    id: 's1',
    title: 'Sankalp: The Autonomous Personal Operating System',
    bullets: ['Deterministic Local-First Architecture via Dexie & IndexedDB', 'Nature-Inspired Green Visual Language & Precision Hierarchy', '24 Integrated Browser-Native Productivity Utilities'],
    kpiNumber: '100%',
    kpiLabel: 'Offline-First Resilience'
  },
  {
    id: 's2',
    title: 'Core Architecture Pillars & System Trajectory',
    bullets: ['Physical, Mental, Relational, Spiritual, Financial Pillars', 'Eisenhower Priority Matrix with Zero-Lag Drag & Drop', 'Binaural Focus Cockpit with 40Hz Acoustic Gamma Cues'],
    kpiNumber: '24',
    kpiLabel: 'Native Utilities Built-In'
  }
];

export const PowerPointGenUtil: React.FC = () => {
  const [deckTitle, setDeckTitle] = useState('Executive Architecture Briefing');
  const [slides, setSlides] = useState<Slide[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_presentation_deck');
      return saved ? JSON.parse(saved) : DEFAULT_SLIDES;
    } catch {
      return DEFAULT_SLIDES;
    }
  });

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const saveSlides = (newSlides: Slide[]) => {
    setSlides(newSlides);
    localStorage.setItem('sankalp_util_presentation_deck', JSON.stringify(newSlides));
  };

  const handleAddSlide = () => {
    const newSlide: Slide = {
      id: Date.now().toString(),
      title: 'New Strategic Slide Title',
      bullets: ['Key takeaway or technical achievement', 'Supporting data point and operational validation'],
      kpiNumber: '99.9%',
      kpiLabel: 'Execution Velocity'
    };
    saveSlides([...slides, newSlide]);
    setActiveSlideIdx(slides.length);
  };

  const handleDeleteSlide = (idx: number) => {
    if (slides.length <= 1) return;
    const updated = slides.filter((_, i) => i !== idx);
    saveSlides(updated);
    setActiveSlideIdx(Math.max(0, idx - 1));
  };

  const updateActiveSlide = (fields: Partial<Slide>) => {
    const updated = slides.map((s, i) => i === activeSlideIdx ? { ...s, ...fields } : s);
    saveSlides(updated);
  };

  const handleDownloadDeck = () => {
    // Generate clean, self-contained standalone presentation deck in HTML with slide deck viewer
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${deckTitle}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0a0a0a; color: #fff; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .slide-container { width: 960px; height: 540px; background: #191a19; border: 1px solid #414441; border-radius: 20px; padding: 48px; display: flex; flex-direction: column; justify-content: space-between; position: relative; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
    h1 { font-size: 32px; font-weight: 800; color: #fff; line-height: 1.2; margin-bottom: 24px; }
    ul { list-style: none; space-y: 16px; }
    li { font-size: 18px; color: #cbd5e1; margin-bottom: 12px; display: flex; align-items: center; }
    li:before { content: "•"; color: #6366f1; font-size: 28px; margin-right: 12px; }
    .kpi { display: flex; flex-direction: column; border-top: 1px solid #414441; padding-top: 16px; margin-top: auto; }
    .kpi-num { font-size: 40px; font-weight: 900; color: #6366f1; font-family: monospace; }
    .kpi-lbl { font-size: 13px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.1em; }
    .deck-nav { margin-top: 24px; display: flex; gap: 12px; }
    button { padding: 8px 16px; border-radius: 8px; border: 1px solid #334155; background: #414441; color: #fff; cursor: pointer; font-weight: 600; }
  </style>
</head>
<body>
  ${slides.map((s, idx) => `
  <div class="slide-container" id="slide-${idx}" style="display: ${idx === 0 ? 'flex' : 'none'};">
    <div>
      <div style="font-size: 12px; color: #6366f1; font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">Slide ${idx + 1} of ${slides.length} • ${deckTitle}</div>
      <h1>${s.title}</h1>
      <ul>
        ${s.bullets.map(b => `<li>${b}</li>`).join('')}
      </ul>
    </div>
    ${s.kpiNumber ? `
    <div class="kpi">
      <div class="kpi-num">${s.kpiNumber}</div>
      <div class="kpi-lbl">${s.kpiLabel || ''}</div>
    </div>` : ''}
  </div>
  `).join('')}

  <div class="deck-nav">
    <button onclick="changeSlide(-1)">Previous</button>
    <button onclick="changeSlide(1)">Next</button>
    <button onclick="window.print()">Print / Export PDF</button>
  </div>

  <script>
    let cur = 0;
    const total = ${slides.length};
    function changeSlide(d) {
      document.getElementById('slide-' + cur).style.display = 'none';
      cur = (cur + d + total) % total;
      document.getElementById('slide-' + cur).style.display = 'flex';
    }
  </script>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deckTitle.toLowerCase().replace(/\s+/g, '_')}_presentation.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const currentSlide = slides[activeSlideIdx] || slides[0];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header and Download */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Presentation className="w-5 h-5 text-[var(--accent-ink)]" />
            <input
              type="text"
              value={deckTitle}
              onChange={(e) => setDeckTitle(e.target.value)}
              placeholder="Presentation Deck Title..."
              className="bg-transparent border-0 outline-none text-lg font-bold text-slate-900 dark:text-white"
            />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Build 16:9 presentation slides and export standalone deck file</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddSlide}
            className="px-3.5 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus size={14} />
            <span>Add Slide</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadDeck}
            className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download size={14} />
            <span>Export Deck</span>
          </button>
        </div>
      </div>

      {/* 16:9 Interactive Slide Preview Canvas */}
      <div className="p-8 rounded-2xl bg-[#0a0a0a] border border-slate-800 text-white shadow-xl aspect-video flex flex-col justify-between relative overflow-hidden">
        <div>
          <div className="flex items-center justify-between text-xs font-mono text-[var(--accent-ink)] font-bold uppercase tracking-wider mb-2">
            <span>Slide {activeSlideIdx + 1} of {slides.length}</span>
            <span>{deckTitle}</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-4">
            {currentSlide.title}
          </h3>
          <ul className="space-y-2">
            {currentSlide.bullets.map((b, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B] dark:bg-[#39845A] shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {currentSlide.kpiNumber && (
          <div className="pt-4 border-t border-white/10 flex items-baseline gap-3">
            <span className="text-4xl font-mono font-black text-[var(--accent-ink)]">{currentSlide.kpiNumber}</span>
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">{currentSlide.kpiLabel}</span>
          </div>
        )}

        {/* Carousel Prev/Next Buttons */}
        <div className="absolute bottom-4 right-4 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveSlideIdx(Math.max(0, activeSlideIdx - 1))}
            disabled={activeSlideIdx === 0}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white disabled:opacity-20 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => setActiveSlideIdx(Math.min(slides.length - 1, activeSlideIdx + 1))}
            disabled={activeSlideIdx === slides.length - 1}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white disabled:opacity-20 cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Slide Editor Form */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono">
            Edit Slide #{activeSlideIdx + 1}
          </h4>
          {slides.length > 1 && (
            <button
              type="button"
              onClick={() => handleDeleteSlide(activeSlideIdx)}
              className="text-xs text-rose-500 hover:text-rose-600 cursor-pointer"
            >
              Delete Slide
            </button>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Slide Title</label>
          <input
            type="text"
            value={currentSlide.title}
            onChange={(e) => updateActiveSlide({ title: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Bullets (one per line)</label>
          <textarea
            rows={3}
            value={currentSlide.bullets.join('\n')}
            onChange={(e) => updateActiveSlide({ bullets: e.target.value.split('\n').filter(b => b.trim().length > 0) })}
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Callout Stat / KPI</label>
            <input
              type="text"
              value={currentSlide.kpiNumber || ''}
              onChange={(e) => updateActiveSlide({ kpiNumber: e.target.value })}
              placeholder="e.g. 10x or 99.9%"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Stat Label</label>
            <input
              type="text"
              value={currentSlide.kpiLabel || ''}
              onChange={(e) => updateActiveSlide({ kpiLabel: e.target.value })}
              placeholder="e.g. Performance Improvement"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
