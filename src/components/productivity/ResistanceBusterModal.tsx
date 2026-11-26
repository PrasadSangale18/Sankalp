import React, { useState, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, 
  X, 
  Zap, 
  Clock, 
  Brain
} from 'lucide-react';
import type { Item } from '../../types';
import { useStore } from '../../store';

const ProcrastinationLabModal = lazy(() => import('../canvas/ProcrastinationLabModal').then(m => ({ default: m.ProcrastinationLabModal })));

interface ResistanceBusterModalProps {
  task: Item | null;
  isOpen: boolean;
  onClose: () => void;
  onStartFocus?: (task: Item) => void;
  onOpenScienceLab?: () => void;
}

export type FrictionType = 'perfectionism' | 'anxiety' | 'scale' | 'thrill' | 'dependency' | 'ambiguity' | 'dread';

export const ResistanceBusterModal: React.FC<ResistanceBusterModalProps> = ({
  task,
  isOpen,
  onClose,
  onStartFocus,
  onOpenScienceLab
}) => {
  const { updateItem } = useStore();
  const [selectedFriction, setSelectedFriction] = useState<FrictionType>('scale');
  const [customMicroAction, setCustomMicroAction] = useState<string>('');
  const [showInternalLab, setShowInternalLab] = useState(false);

  if (!isOpen || !task) return null;

  // Generate behavioral micro-starter proposals based on clinical friction diagnosis
  const getProposals = (type: FrictionType, title: string) => {
    switch (type) {
      case 'perfectionism':
      case 'ambiguity':
        return {
          archetype: 'The Perfectionist',
          diagnostic: 'Fear of flaw / mistake threat. Starting forces confronting imperfect reality instead of infinite untarnished potential.',
          starter: `Draft a deliberately messy 3-bullet outline for "${title}" without editing (2 mins)`,
          prescription: 'Aim for: Good enough → Done → Improve. Progress creates momentum; perfectionism often delays it.'
        };
      case 'anxiety':
      case 'dread':
        return {
          archetype: 'The Avoider & Overthinker',
          diagnostic: 'The amygdala perceives this task as emotionally taxing. Apply The 5x5 Rule: "Will this matter in 5 years? If no, do not spend more than 5 minutes upset."',
          starter: `Apply the 5x5 Rule: Pause, ask if "${title}" will matter in 5 years, take 1 breath, write 1 line, then stop if you want (2 mins)`,
          prescription: 'Action cures anxiety. The 5x5 Rule breaks emotional overthinking instantly.'
        };
      case 'scale':
        return {
          archetype: 'The Overwhelmed',
          diagnostic: 'The task is an unmapped boulder rather than a discrete single physical step, saturating cognitive bandwidth.',
          starter: `Step 1 of "${title}": Create empty folder or doc and title it (1 min)`,
          prescription: 'Momentum is physics. Tiny micro-movements induce neurological flow.'
        };
      case 'thrill':
        return {
          archetype: 'The Thrill-Seeker',
          diagnostic: 'Low baseline stimulation. Brain relies on last-minute panic cortisol to compensate for under-arousal.',
          starter: `5-minute sprint: speed-write as many raw bullet points for "${title}" before the song ends`,
          prescription: 'Manufacture gamified micro-deadlines without deadline burnout.'
        };
      case 'dependency':
        return {
          archetype: 'Blocked by Dependency',
          diagnostic: 'You are blocked by an external party, missing credential, or unanswered question.',
          starter: `Send a 1-sentence Slack/email: "Hey, do you have the link for ${title}?"`,
          prescription: 'Convert internal guilt into external communication.'
        };
    }
  };

  const proposal = getProposals(selectedFriction, task.title);

  const handleApplyMicroStarter = (starterText: string) => {
    const finalStarter = customMicroAction.trim() || starterText;
    const mappedReason: 'ambiguity' | 'dread' | 'scale' | 'dependency' = 
      selectedFriction === 'scale' ? 'scale' :
      selectedFriction === 'dependency' ? 'dependency' :
      selectedFriction === 'perfectionism' || selectedFriction === 'ambiguity' ? 'ambiguity' : 'dread';

    updateItem(task.id, {
      resistanceReason: mappedReason,
      microStarter: finalStarter,
      title: `[2-MIN STEP] ${finalStarter}`,
      quadrant: 'do' // Move to Q1 immediate action
    });
    onClose();
  };

  const content = (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-xl bg-white dark:bg-[#0D1117] border border-cyan-500/30 rounded-3xl shadow-[0_20px_50px_rgba(6,182,212,0.15)] flex flex-col text-slate-900 dark:text-slate-100 overflow-hidden"
          >
            {/* Header Banner */}
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-cyan-500/10 via-transparent to-transparent border-b border-slate-200 dark:border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                  <Flame className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono tracking-wider text-cyan-600 dark:text-cyan-400 font-bold uppercase">
                      Resistance & Anti-Procrastination Engine
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      Emotion Regulation
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-sm mt-0.5">
                    {task.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onOpenScienceLab ? onOpenScienceLab() : setShowInternalLab(true)}
                  className="px-2.5 py-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                  title="Open full Procrastination Psychology Science Lab"
                >
                  <Brain size={12} />
                  <span>Science Lab</span>
                </button>

                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-all cursor-pointer ml-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-6 flex flex-col gap-6 max-h-[80vh] overflow-y-auto">
              
              {/* Step 1: Diagnose the friction */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">
                    1. Diagnose Your Procrastinator Archetype
                  </label>
                  <span className="text-[10px] text-slate-400">Psychology Today Framework</span>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {[
                    { id: 'scale', label: 'Overwhelmed', desc: 'Boulder / too big' },
                    { id: 'perfectionism', label: 'Perfectionist', desc: 'Fear of flaw / mistake' },
                    { id: 'anxiety', label: 'Avoider', desc: 'Anxiety & dread' },
                    { id: 'thrill', label: 'Thrill-Seeker', desc: 'Need adrenaline rush' },
                    { id: 'dependency', label: 'Blocked', desc: 'Waiting on info' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setSelectedFriction(opt.id as FrictionType);
                        setCustomMicroAction('');
                      }}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        selectedFriction === opt.id
                          ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-700 dark:text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.25)] font-bold'
                          : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/[0.18]'
                      }`}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Behavioral Diagnostic & Starter Prescription */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] flex flex-col gap-3">
                <div className="flex items-start gap-2.5">
                  <Brain className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-cyan-600 dark:text-cyan-400">Diagnostic: </span>
                    {proposal.diagnostic}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    Irresistible 2-Minute Starter
                  </span>
                  <p className="text-xs font-medium text-slate-900 dark:text-white leading-normal">
                    "{proposal.starter}"
                  </p>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 italic">
                    💡 {proposal.prescription}
                  </span>
                </div>

                {/* Optional Custom Rewrite */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-slate-500">Or customize your 2-minute starter:</span>
                  <input
                    type="text"
                    value={customMicroAction}
                    onChange={e => setCustomMicroAction(e.target.value)}
                    placeholder="e.g. Open browser tab and write the first paragraph..."
                    className="w-full bg-white dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => handleApplyMicroStarter(proposal.starter)}
                  className="flex-1 py-3 rounded-xl bg-[var(--accent-primary)] hover:opacity-95 text-[var(--accent-text)] font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  Shrink Boulder to 2-Min Action
                </button>

                {onStartFocus && (
                  <button
                    onClick={() => {
                      handleApplyMicroStarter(proposal.starter);
                      onStartFocus(task);
                    }}
                    className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.15] text-slate-700 dark:text-white font-medium text-xs flex items-center gap-2 transition-all border border-slate-200 dark:border-white/[0.1] cursor-pointer active:scale-95"
                    title="Shrink and launch Focus Cockpit"
                  >
                    <Clock className="w-4 h-4 text-emerald-500" />
                    Focus Now (2m)
                  </button>
                )}
              </div>

            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      {/* Internal Full Procrastination Science Lab Modal */}
      {showInternalLab && (
        <Suspense fallback={null}>
          <ProcrastinationLabModal
            isOpen={showInternalLab}
            onClose={() => setShowInternalLab(false)}
            onStartFocus={(txt) => {
              handleApplyMicroStarter(txt);
              if (onStartFocus) onStartFocus(task);
            }}
          />
        </Suspense>
      )}
    </>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
};
