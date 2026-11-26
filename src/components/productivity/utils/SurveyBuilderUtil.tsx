import React, { useState } from 'react';
import { FormInput, Plus, Trash2, Eye, Edit3, Download, CheckCircle, Star } from 'lucide-react';

type QuestionType = 'choice' | 'checkbox' | 'text' | 'rating' | 'yesno';

interface SurveyQuestion {
  id: string;
  type: QuestionType;
  title: string;
  options: string[];
  required: boolean;
}

const DEFAULT_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'q1',
    type: 'choice',
    title: 'How frequently do you leverage offline personal operating systems?',
    options: ['Every day for primary workflow', 'A few times weekly', 'Only when traveling without internet', 'Exploring for the first time'],
    required: true
  },
  {
    id: 'q2',
    type: 'rating',
    title: 'Rate your satisfaction with zero-latency local-first software architecture:',
    options: ['1', '2', '3', '4', '5'],
    required: true
  },
  {
    id: 'q3',
    type: 'text',
    title: 'What single productivity utility or feature brings you the highest cognitive leverage?',
    options: [],
    required: false
  }
];

export const SurveyBuilderUtil: React.FC = () => {
  const [surveyTitle, setSurveyTitle] = useState('User Workflow & Cognitive Velocity Survey');
  const [description, setDescription] = useState('Please share your feedback to help optimize Sankalp Life OS.');
  const [questions, setQuestions] = useState<SurveyQuestion[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_survey_builder');
      return saved ? JSON.parse(saved) : DEFAULT_QUESTIONS;
    } catch {
      return DEFAULT_QUESTIONS;
    }
  });

  const [isPreview, setIsPreview] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState<Record<string, any>>({});
  const [previewSubmitted, setPreviewSubmitted] = useState(false);

  const saveQuestions = (newQ: SurveyQuestion[]) => {
    setQuestions(newQ);
    localStorage.setItem('sankalp_util_survey_builder', JSON.stringify(newQ));
  };

  const handleAddQuestion = () => {
    const newQ: SurveyQuestion = {
      id: Date.now().toString(),
      type: 'choice',
      title: 'New Survey Question Title?',
      options: ['Option A', 'Option B', 'Option C'],
      required: true
    };
    saveQuestions([...questions, newQ]);
  };

  const updateQuestion = (id: string, fields: Partial<SurveyQuestion>) => {
    saveQuestions(questions.map(q => q.id === id ? { ...q, ...fields } : q));
  };

  const deleteQuestion = (id: string) => {
    saveQuestions(questions.filter(q => q.id !== id));
  };

  const addOption = (questionId: string) => {
    const q = questions.find(item => item.id === questionId);
    if (!q) return;
    updateQuestion(questionId, { options: [...q.options, `Option ${q.options.length + 1}`] });
  };

  const updateOptionText = (questionId: string, optIdx: number, text: string) => {
    const q = questions.find(item => item.id === questionId);
    if (!q) return;
    const newOpts = [...q.options];
    newOpts[optIdx] = text;
    updateQuestion(questionId, { options: newOpts });
  };

  const removeOption = (questionId: string, optIdx: number) => {
    const q = questions.find(item => item.id === questionId);
    if (!q || q.options.length <= 1) return;
    updateQuestion(questionId, { options: q.options.filter((_, i) => i !== optIdx) });
  };

  const handleExportJSON = () => {
    const surveySchema = {
      title: surveyTitle,
      description,
      questions
    };
    const blob = new Blob([JSON.stringify(surveySchema, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survey_${surveyTitle.toLowerCase().replace(/\s+/g, '_').slice(0, 30)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header and Toolbar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FormInput className="w-5 h-5 text-[var(--accent-ink)]" />
            <span>Interactive Survey & Form Builder</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Design multi-question surveys with live interactive preview and JSON export</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setIsPreview(!isPreview); setPreviewSubmitted(false); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              isPreview
                ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white border-[var(--accent-primary)] dark:border-[#39845A]'
                : 'bg-slate-100 dark:bg-[#0a0a0a] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300'
            }`}
          >
            {isPreview ? <Edit3 size={13} /> : <Eye size={13} />}
            <span>{isPreview ? 'Edit Form' : 'Test Preview'}</span>
          </button>

          {!isPreview && (
            <button
              type="button"
              onClick={handleAddQuestion}
              className="px-3.5 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus size={14} />
              <span>Add Question</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportJSON}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Export Schema JSON"
          >
            <Download size={15} />
          </button>
        </div>
      </div>

      {/* Main Survey Area */}
      {isPreview ? (
        /* LIVE PREVIEW MODE */
        <div className="p-8 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-6">
          <div className="border-b border-slate-100 dark:border-white/[0.06] pb-4">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{surveyTitle}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{description}</p>
          </div>

          {previewSubmitted ? (
            <div className="p-8 text-center space-y-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
              <h4 className="text-base font-bold text-slate-900 dark:text-white">Survey Response Recorded</h4>
              <p className="text-xs text-slate-400">All questions answered successfully in preview mode.</p>
              <button
                type="button"
                onClick={() => { setPreviewSubmitted(false); setPreviewAnswers({}); }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer"
              >
                Reset Response
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {questions.map((q, idx) => (
                <div key={q.id} className="p-5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-100 dark:border-white/[0.04] space-y-3">
                  <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span className="text-[var(--accent-ink)] font-mono">{idx + 1}.</span>
                    <span>{q.title}</span>
                    {q.required && <span className="text-rose-500">*</span>}
                  </div>

                  {q.type === 'choice' && (
                    <div className="space-y-1.5">
                      {q.options.map(opt => (
                        <label key={opt} className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer p-1.5 hover:bg-slate-100 dark:hover:bg-white/[0.02] rounded-lg">
                          <input
                            type="radio"
                            name={q.id}
                            checked={previewAnswers[q.id] === opt}
                            onChange={() => setPreviewAnswers({ ...previewAnswers, [q.id]: opt })}
                            className="accent-[#2E7D5B] dark:accent-[#39845A] cursor-pointer"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {q.type === 'checkbox' && (
                    <div className="space-y-1.5">
                      {q.options.map(opt => {
                        const selected: string[] = previewAnswers[q.id] || [];
                        const isChecked = selected.includes(opt);
                        return (
                          <label key={opt} className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer p-1.5 hover:bg-slate-100 dark:hover:bg-white/[0.02] rounded-lg">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                const next = isChecked ? selected.filter(s => s !== opt) : [...selected, opt];
                                setPreviewAnswers({ ...previewAnswers, [q.id]: next });
                              }}
                              className="accent-[#2E7D5B] dark:accent-[#39845A] cursor-pointer"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'text' && (
                    <input
                      type="text"
                      value={previewAnswers[q.id] || ''}
                      onChange={(e) => setPreviewAnswers({ ...previewAnswers, [q.id]: e.target.value })}
                      placeholder="Type your response..."
                      className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
                    />
                  )}

                  {q.type === 'rating' && (
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPreviewAnswers({ ...previewAnswers, [q.id]: val })}
                          className={`p-2 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                            (previewAnswers[q.id] || 0) >= val
                              ? 'bg-[#2E7D5B]/10 border-[var(--accent-primary)]/30 dark:border-[#39845A]/30 text-[var(--accent-ink)]'
                              : 'bg-white dark:bg-[#191a19] border-slate-200 dark:border-white/[0.06] text-slate-400'
                          }`}
                        >
                          <Star size={18} className={(previewAnswers[q.id] || 0) >= val ? 'fill-current' : ''} />
                        </button>
                      ))}
                    </div>
                  )}

                  {q.type === 'yesno' && (
                    <div className="flex items-center gap-3">
                      {['Yes', 'No'].map(choice => (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setPreviewAnswers({ ...previewAnswers, [q.id]: choice })}
                          className={`px-4 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            previewAnswers[q.id] === choice
                              ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white border-[var(--accent-primary)] dark:border-[#39845A]'
                              : 'bg-white dark:bg-[#191a19] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {choice}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={() => setPreviewSubmitted(true)}
                className="w-full py-3 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs cursor-pointer shadow-sm transition-colors"
              >
                Submit Survey
              </button>
            </div>
          )}
        </div>
      ) : (
        /* BUILDER / EDITOR MODE */
        <div className="space-y-4">
          {/* Survey Metadata Editor */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Survey Title</label>
              <input
                type="text"
                value={surveyTitle}
                onChange={(e) => setSurveyTitle(e.target.value)}
                className="w-full text-base font-bold text-slate-900 dark:text-white bg-transparent border-0 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Description / Subtitle</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs text-slate-600 dark:text-slate-400 bg-transparent border-0 outline-none"
              />
            </div>
          </div>

          {/* Question Cards */}
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-white/[0.04]">
                <span className="text-xs font-mono font-bold text-[var(--accent-ink)]">
                  Question #{idx + 1}
                </span>

                <div className="flex items-center gap-3">
                  <select
                    value={q.type}
                    onChange={(e) => updateQuestion(q.id, { type: e.target.value as QuestionType })}
                    className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none"
                  >
                    <option value="choice">Multiple Choice</option>
                    <option value="checkbox">Multi-Checkboxes</option>
                    <option value="text">Short Text</option>
                    <option value="rating">Rating (1-5)</option>
                    <option value="yesno">Yes / No</option>
                  </select>

                  <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) => updateQuestion(q.id, { required: e.target.checked })}
                      className="accent-[#2E7D5B] dark:accent-[#39845A]"
                    />
                    <span>Required</span>
                  </label>

                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteQuestion(q.id)}
                      className="text-slate-300 hover:text-rose-500 cursor-pointer p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Title input */}
              <input
                type="text"
                value={q.title}
                onChange={(e) => updateQuestion(q.id, { title: e.target.value })}
                placeholder="Question title or prompt..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
              />

              {/* Options list for choice/checkbox */}
              {(q.type === 'choice' || q.type === 'checkbox') && (
                <div className="space-y-1.5 pl-2">
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOptionText(q.id, optIdx, e.target.value)}
                        className="flex-1 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.06] text-xs text-slate-900 dark:text-white outline-none"
                      />
                      {q.options.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeOption(q.id, optIdx)}
                          className="text-slate-300 hover:text-rose-500 text-xs px-1 cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addOption(q.id)}
                    className="text-xs text-[var(--accent-ink)] font-semibold cursor-pointer pt-1 block"
                  >
                    + Add Option
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
