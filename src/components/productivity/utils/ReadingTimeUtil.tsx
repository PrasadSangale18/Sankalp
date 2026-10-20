import React, { useState } from 'react';
import { Clock, BookOpen, Mic, Presentation } from 'lucide-react';

const SAMPLE_TEXT = `Autonomous AI personal operating systems represent a paradigm shift in human-machine cognitive collaboration. Rather than functioning as passive storage silos, modern personal knowledge environments synthesize atomic habits, long-term strategic milestones, and real-time operational execution queues.

By maintaining offline-first local persistence via IndexedDB and synchronizing seamlessly across edge devices, users retain complete sovereign ownership of their data while experiencing zero-latency fluid responsiveness.`;

export const ReadingTimeUtil: React.FC = () => {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [readingWpm, setReadingWpm] = useState(225);

  const wordCount = (text.trim().match(/\S+/g) || []).length;
  const charCount = text.length;
  const sentenceCount = (text.match(/[\w|)][.?!]+(\s|$)/g) || []).length || 1;
  const paragraphCount = text.split(/\n+/).filter(p => p.trim().length > 0).length || 1;

  // Reading calculations
  const silentSecs = Math.round((wordCount / readingWpm) * 60);
  const speechSecs = Math.round((wordCount / 140) * 60); // 140 WPM average speaking pace
  const presentationSecs = Math.round((wordCount / 105) * 60); // 105 WPM keynote pacing

  const formatMinSec = (totalSeconds: number) => {
    if (totalSeconds < 60) return `${totalSeconds} sec`;
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}m ${s}s`;
  };

  // Simple Flesch Reading Ease estimate
  // 206.835 - 1.015 * (total words / total sentences) - 84.6 * (total syllables / total words)
  const avgWordsPerSentence = wordCount / sentenceCount;
  const readingEaseScore = Math.max(10, Math.min(100, Math.round(206.835 - 1.015 * avgWordsPerSentence - 84.6 * 1.5)));

  let readabilityLabel = 'Standard / Professional';
  if (readingEaseScore > 75) readabilityLabel = 'Easy & Accessible';
  else if (readingEaseScore < 45) readabilityLabel = 'Complex / Academic';

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#2E7D5B] dark:text-[#72C68B]" />
            <span>Reading & Presentation Time Estimator</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Accurately calculate silent reading, spoken keynote, and presentation durations</p>
        </div>

        <button
          type="button"
          onClick={() => setText('')}
          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs font-semibold self-start sm:self-auto cursor-pointer"
        >
          Clear Text
        </button>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Silent Reading</span>
            <BookOpen size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
          </div>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {formatMinSec(silentSecs)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">Paced @ {readingWpm} Words/Min</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Spoken Aloud / Speech</span>
            <Mic size={16} className="text-emerald-500" />
          </div>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {formatMinSec(speechSecs)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">Average voice pace (140 WPM)</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Slide Presentation</span>
            <Presentation size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
          </div>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {formatMinSec(presentationSecs)}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">Audience keynote (105 WPM)</span>
        </div>
      </div>

      {/* Speed Slider Adjuster */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Target Reading Speed:</span>
          <span className="font-mono text-xs font-bold text-[#2E7D5B] dark:text-[#72C68B]">{readingWpm} WPM</span>
        </div>
        <div className="flex items-center gap-3 flex-1 max-w-sm">
          <span className="text-[10px] text-slate-400 font-mono">150</span>
          <input
            type="range"
            min={120}
            max={380}
            step={5}
            value={readingWpm}
            onChange={(e) => setReadingWpm(Number(e.target.value))}
            className="w-full accent-[#2E7D5B] dark:accent-[#39845A] cursor-pointer"
          />
          <span className="text-[10px] text-slate-400 font-mono">380</span>
        </div>
      </div>

      {/* Text Area Input */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">
          Paste or Enter Text
        </label>
        <textarea
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste document, draft, speech, or chapter here..."
          className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs sm:text-sm font-mono text-slate-900 dark:text-white outline-none focus:border-[#2E7D5B] dark:focus:border-[#39845A] leading-relaxed"
        />

        {/* Text Breakdown Stats */}
        <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 font-mono pt-2 border-t border-slate-100 dark:border-white/[0.04]">
          <div className="flex items-center gap-4">
            <span>{wordCount} Words</span>
            <span>•</span>
            <span>{charCount} Characters</span>
            <span>•</span>
            <span>{sentenceCount} Sentences</span>
            <span>•</span>
            <span>{paragraphCount} Paragraphs</span>
          </div>
          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.04] text-[11px] font-bold">
            Readability: {readabilityLabel}
          </span>
        </div>
      </div>
    </div>
  );
};
