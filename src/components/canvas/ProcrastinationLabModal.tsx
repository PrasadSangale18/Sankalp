import React, { useState } from 'react';
import { 
  X, 
  Brain, 
  Flame, 
  Zap, 
  CheckCircle2, 
  HelpCircle, 
  Copy, 
  Check, 
  BookOpen, 
  Clock, 
  RotateCcw, 
  ShieldAlert, 
  HeartHandshake,
  Layers,
  ExternalLink,
  Target,
  ArrowRight,
  Award
} from 'lucide-react';
import type { MindMapNodeData } from './HyperMindMapView';
import { useStore } from '../../store';

export interface ProcrastinationLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadAsMindMap?: (data: MindMapNodeData) => void;
  onSaveToNotes?: (title: string, content: string) => void;
  onStartFocus?: (taskTitle: string) => void;
}

export const PROCRASTINATION_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-procrastination-science',
  text: 'Psychology of Procrastination to Productivity',
  icon: 'notion',
  pillar: 'mental',
  notes: '# Psychology of Procrastination & The Science of Productivity\n\nProcrastination is an emotion-regulation coping mechanism, not a lack of willpower or time management. Based on findings from Psychology Today, Wikipedia, Cleveland Clinic, and Verywell Mind.',
  children: [
    {
      id: 'branch-nature-definition',
      text: '1. What Procrastination Actually Is',
      arrowLabel: 'Core Definition',
      icon: 'notion',
      pillar: 'mental',
      notes: '## Nature of Procrastination\n- **Definition**: Unnecessarily delaying tasks despite expecting negative consequences.\n- **Emotion Regulation**: Driven by short-term avoidance of negative affective states (anxiety, boredom, self-doubt, fear of failure).\n- **Prevalence**: Chronically affects ~20% of adults and up to 50%+ of university students.',
      children: [
        {
          id: 'def-emotion-vs-time',
          text: 'Emotion Regulation vs Time Management',
          notes: 'Time management tools (calendars, clocks) fail because the root cause is limbic emotional resistance, not ignorance of the passage of time.'
        },
        {
          id: 'def-avoidance-cycle',
          text: 'The Avoidance Relief Loop',
          notes: 'Delaying provides immediate temporary relief, creating an operant conditioning loop that reinforces habitual avoidance.'
        },
        {
          id: 'def-consequences',
          text: 'Compounding Inaction Costs',
          notes: 'Chronic procrastination escalates guilt, sleep deprivation, health vulnerabilities, and degraded executive self-trust.'
        }
      ]
    },
    {
      id: 'branch-neuroscience-factors',
      text: '2. Brain-Based & Psychological Drivers',
      arrowLabel: 'Neurobiology',
      icon: 'notion',
      pillar: 'mental',
      notes: '## Neurobiology & Emotional Conflict\n- **Amygdala Hijack**: Emotional threat detector treats daunting tasks like physical predators, triggering fight/flight/freeze.\n- **PFC vs Limbic Tug-of-War**: The Prefrontal Cortex plans for the future; the Limbic System demands present hedonic comfort.\n- **Temporal Discounting**: Rewards in the distant future feel neurologically worthless compared to immediate relief.',
      children: [
        {
          id: 'neuro-amygdala',
          text: 'Amygdala Threat Response (Freeze/Avoid)',
          notes: 'Tasks heavy in ambiguity or high-stakes judgment trigger limbic distress, prompting escape into micro-distractions (social media, low-stakes chores).'
        },
        {
          id: 'neuro-pfc',
          text: 'Prefrontal Executive Depletion',
          notes: 'When mental energy is low, prefrontal top-down inhibition fails, allowing primal comfort systems to seize behavioral control.'
        },
        {
          id: 'neuro-anxiety-perfectionism',
          text: 'Anxiety & Perfectionism Interplay',
          notes: 'Perfectionists dread starting because an unstarted task retains ideal potential; starting forces confronting imperfect reality.'
        }
      ]
    },
    {
      id: 'branch-4-archetypes',
      text: '3. The 4 Procrastinator Archetypes',
      arrowLabel: 'Typology',
      icon: 'notion',
      pillar: 'mental',
      notes: '## The 4 Procrastinator Archetypes (Psychology Today)\n1. **The Perfectionist**: Avoids failure & flaw.\n2. **The Avoider**: Avoids anxiety, boredom, & judgment.\n3. **The Thrill-Seeker**: Dependent on last-minute cortisol/adrenaline rush.\n4. **The Overwhelmed**: Frozen by massive boulder scale & cognitive overload.',
      children: [
        {
          id: 'type-perfectionist',
          text: 'Perfectionist (Fear of Imperfection)',
          notes: 'Core belief: "If my work is imperfect, I am flawed." Antidote: The "Messy First Draft" protocol & 80% shipping standard.'
        },
        {
          id: 'type-avoider',
          text: 'Avoider (Discomfort & Evaluation Dread)',
          notes: 'Core belief: "This task feels unpleasant or exposing." Antidote: Emotional labeling & 120-second low-friction starter.'
        },
        {
          id: 'type-thrill-seeker',
          text: 'Thrill-Seeker (Urgency Addict)',
          notes: 'Core belief: "I only produce genius under panic deadlines." Antidote: Artificial micro-sprints and structured accountability checkpoints.'
        },
        {
          id: 'type-overwhelmed',
          text: 'Overwhelmed (Cognitive Saturation)',
          notes: 'Core belief: "There is too much to track; I don\'t know where to begin." Antidote: Single-atomic-action reduction (1 physical step).'
        }
      ]
    },
    {
      id: 'branch-scientific-solutions',
      text: '4. Evidence-Based Productivity Protocols',
      arrowLabel: 'Clinical Interventions',
      icon: 'notion',
      pillar: 'mental',
      notes: '## Clinical & Evidence-Based Interventions\n- **2-Minute Micro-Action**: Lower activation energy below starting threshold.\n- **Implementation Intentions (If-Then)**: Pre-commit context to bypass decision fatigue.\n- **Self-Compassion & Forgiveness**: Eliminates shame loops that trigger secondary delay.\n- **ADHD & Dopamine Scaffolds**: External structure, visual timers, and cognitive staging.',
      children: [
        {
          id: 'sol-2min-rule',
          text: 'The 2-Minute Activation Rule',
          notes: 'Shrink task into an atomic step that takes under 120 seconds. Momentum takes over once starting friction drops to zero.'
        },
        {
          id: 'sol-if-then',
          text: 'Gollwitzer Implementation Intentions',
          notes: '"IF it is [Time/Event], THEN I will [Perform Micro-Action]." Pre-deciding context eliminates in-the-moment emotional debates.'
        },
        {
          id: 'sol-compassion',
          text: 'Self-Forgiveness Protocol (Wohl et al.)',
          notes: 'Research shows self-compassion interrupts the guilt-procrastination cycle, boosting subsequent task follow-through.'
        },
        {
          id: 'sol-emotion-labeling',
          text: 'Affective Labeling ("Name It to Tame It")',
          notes: 'Acknowledging "I feel afraid of criticism" dampens amygdala reactivity by activating the right ventrolateral prefrontal cortex.'
        }
      ]
    }
  ]
};

export const PROCRASTINATION_FLASHCARDS = [
  {
    question: 'Why is procrastination classified as an emotion-regulation failure rather than poor time management?',
    answer: 'Procrastination is driven by avoiding distressing emotions (anxiety, dread, fear of failure, boredom). Planners and clocks cannot fix the limbic distress triggered by a task; only emotional regulation and friction reduction can.',
    category: 'Core Psychology',
    keyTakeaway: 'Address the feeling, not just the clock.'
  },
  {
    question: 'What neurobiological conflict occurs during task procrastination?',
    answer: 'The amygdala perceives the daunting task as an emotional threat and activates avoidance behaviors, while the prefrontal cortex (responsible for long-term goals) loses control due to temporal discounting and cognitive fatigue.',
    category: 'Neuroscience',
    keyTakeaway: 'Amygdala (threat avoidance) overpowers Prefrontal Cortex.'
  },
  {
    question: 'Name the 4 primary types of procrastinators identified in psychological literature.',
    answer: '1. Perfectionist (fears mistakes/imperfection)\n2. Avoider (avoids anxiety/judgment/discomfort)\n3. Thrill-Seeker (relies on last-minute adrenaline rush)\n4. Overwhelmed (freezes when task scale exceeds working memory).',
    category: 'Typology',
    keyTakeaway: 'Each archetype requires a tailored behavioral antidote.'
  },
  {
    question: 'How do "Implementation Intentions" (If-Then plans) overcome procrastination?',
    answer: 'By specifying: "IF [Situation X occurs], THEN I will [Execute Action Y]", cognitive control is transferred to the environment. When the trigger arrives, action initiates automatically without exhausting willpower.',
    category: 'Intervention',
    keyTakeaway: 'Pre-deciding context bypasses in-the-moment emotional friction.'
  },
  {
    question: 'Why does self-compassion reduce subsequent procrastination, while guilt increases it?',
    answer: 'Self-blame and guilt add more negative emotions to the task, which triggers more avoidance. Self-compassion restores emotional balance, lowering amygdala distress so the person can re-engage with less fear.',
    category: 'Emotional Science',
    keyTakeaway: 'Forgiving past delay breaks the avoidance cycle.'
  },
  {
    question: 'How do cultural factors influence procrastination motivations?',
    answer: 'Cross-cultural research shows Western students frequently procrastinate to avoid personal underperformance (protecting individual ego), whereas non-Western students more commonly delay to avoid appearing publicly incompetent to their peer or family collective.',
    category: 'Sociocultural',
    keyTakeaway: 'Individual ego protection vs Social competence perception.'
  }
];

export const PROCRASTINATION_QUIZZES = [
  {
    question: 'A professional repeatedly delays beginning a quarterly financial report because they fear finding errors and being criticized. Which procrastinator archetype and intervention fits best?',
    options: [
      { id: 'A', text: 'Thrill-Seeker: Wait until 2 hours before the deadline to maximize focus.' },
      { id: 'B', text: 'Perfectionist / Avoider: Apply the "Messy First Draft" rule and an intentional 2-minute outline.' },
      { id: 'C', text: 'Overwhelmed: Buy a more expensive calendar app.' },
      { id: 'D', text: 'Passive: Accept that financial reports cannot be done without extreme suffering.' }
    ],
    correctAnswer: 'B',
    explanation: 'Fear of criticism and errors is classic Perfectionist/Avoider behavior. The evidence-based remedy is lowering the perfection threshold (Messy Draft) and shrinking the activation energy to 2 minutes.'
  },
  {
    question: 'Which brain region triggers avoidance behavior when faced with an emotionally overwhelming task?',
    options: [
      { id: 'A', text: 'The Cerebellum' },
      { id: 'B', text: 'The Occipital Lobe' },
      { id: 'C', text: 'The Amygdala' },
      { id: 'D', text: 'The Corpus Callosum' }
    ],
    correctAnswer: 'C',
    explanation: 'The amygdala detects emotional threats (like fear of failure or intense boredom) and commands the nervous system to avoid the uncomfortable stimulus.'
  },
  {
    question: 'According to empirical studies (e.g. Wohl et al.), what was the measured effect of students forgiving themselves for procrastinating on their first exam?',
    options: [
      { id: 'A', text: 'They procrastinated significantly more on the next exam.' },
      { id: 'B', text: 'They procrastinated significantly LESS on subsequent exams.' },
      { id: 'C', text: 'It had zero effect on their behavior.' },
      { id: 'D', text: 'They completely dropped out of university.' }
    ],
    correctAnswer: 'B',
    explanation: 'Self-forgiveness dissolves the guilt, shame, and self-recrimination that trigger secondary avoidance, empowering students to engage with fresh motivation.'
  }
];

export const ProcrastinationLabModal: React.FC<ProcrastinationLabModalProps> = ({
  isOpen,
  onClose,
  onLoadAsMindMap,
  onSaveToNotes,
  onStartFocus
}) => {
  const { items, updateItem, addItem } = useStore();
  const [activeTab, setActiveTab] = useState<'neuroscience' | 'archetypes' | 'converter' | 'study'>('neuroscience');
  const [copiedNote, setCopiedNote] = useState(false);
  const [selectedArchetype, setSelectedArchetype] = useState<'perfectionist' | 'avoider' | 'thrill' | 'overwhelmed'>('perfectionist');

  // Interactive Boulder-to-Action State
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [customTaskTitle, setCustomTaskTitle] = useState<string>('');
  const [selectedFrictionVector, setSelectedFrictionVector] = useState<'anxiety' | 'perfectionism' | 'boredom' | 'scale'>('perfectionism');
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [revealedQuiz, setRevealedQuiz] = useState<Record<number, boolean>>({});

  // Flashcard flip states
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  if (!isOpen) return null;

  const activeTasks = items.filter(i => i.type === 'task' && i.status !== 'done' && !i.completedAt);

  // Derive active task title
  const targetTaskTitle = selectedTaskId 
    ? (items.find(i => i.id === selectedTaskId)?.title || '') 
    : customTaskTitle || 'Complete Important Project';

  // Dynamic scientific prescriptions based on friction vector
  const getPrescription = (friction: typeof selectedFrictionVector, title: string) => {
    switch (friction) {
      case 'perfectionism':
        return {
          archetype: 'The Perfectionist',
          diagnostic: 'Starting feels risky because an unfinished task retains ideal perfection. Imperfection feels like a threat to self-worth.',
          starter: `Write a deliberately ugly 3-bullet messy outline for "${title}" (2 mins)`,
          ifThen: `IF I open my workspace for "${title}", THEN I give myself permission to write draft-zero without editing.`,
          mantra: 'Done is better than perfect. Perfectionism is fear in high heels.'
        };
      case 'anxiety':
        return {
          archetype: 'The Avoider',
          diagnostic: 'The amygdala perceives judgment or fear of failure, triggering escape into low-friction comfort activities.',
          starter: `Set a timer for 120 seconds, open the file for "${title}", and write exactly one sentence.`,
          ifThen: `IF I notice anxiety rising around "${title}", THEN I take one deep breath and do 120 seconds before deciding to stop.`,
          mantra: 'Action cures anxiety. Emotion follows physical momentum.'
        };
      case 'scale':
        return {
          archetype: 'The Overwhelmed',
          diagnostic: 'The task is a monumental boulder saturating cognitive bandwidth. Working memory cannot visualize all steps.',
          starter: `Create an empty folder or blank document and title it: "${title}" (1 min)`,
          ifThen: `IF "${title}" feels too massive, THEN I only execute Step 1 and ignore all downstream dependencies.`,
          mantra: 'Momentum is physics. Tiny micro-movements induce neurological flow.'
        };
      case 'boredom':
        return {
          archetype: 'The Thrill-Seeker / Low Dopamine',
          diagnostic: 'Task lacks immediate sensory stimulation or deadline urgency. Brain seeks instant dopamine elsewhere.',
          starter: `Do an intense 5-minute speed run: how many bullet points can you generate for "${title}" before the song ends?`,
          ifThen: `IF "${title}" feels dull, THEN I pair it with instrumental synthwave or an artificial 10-minute micro-sprint.`,
          mantra: 'Manufacture urgency through gamified sprint intervals.'
        };
    }
  };

  const prescription = getPrescription(selectedFrictionVector, targetTaskTitle);

  const handleApplyToTask = async () => {
    if (selectedTaskId) {
      updateItem(selectedTaskId, {
        title: `[2-MIN ACTION] ${prescription.starter}`,
        quadrant: 'do',
        microStarter: prescription.starter,
        resistanceReason: selectedFrictionVector === 'scale' ? 'scale' : selectedFrictionVector === 'perfectionism' ? 'ambiguity' : 'dread'
      });
      setAppliedSuccess(true);
      setTimeout(() => setAppliedSuccess(false), 2500);
    } else if (customTaskTitle.trim()) {
      await addItem({
        title: `[2-MIN ACTION] ${prescription.starter}`,
        type: 'task',
        quadrant: 'do',
        pillar: 'mental',
        microStarter: prescription.starter,
        resistanceReason: selectedFrictionVector === 'scale' ? 'scale' : selectedFrictionVector === 'perfectionism' ? 'ambiguity' : 'dread'
      });
      setAppliedSuccess(true);
      setTimeout(() => setAppliedSuccess(false), 2500);
    }
  };

  const generateMarkdownReport = () => {
    let md = `# Psychology of Procrastination & Science of Productivity\n\n`;
    md += `*Grounded in research from Wikipedia, Psychology Today, Cleveland Clinic, and Verywell Mind.*\n\n`;
    md += `## 1. What Procrastination Actually Is\n`;
    md += `- **Definition**: Unnecessarily delaying tasks despite knowing negative consequences will follow.\n`;
    md += `- **Root Cause**: An emotion-regulation issue, NOT a time-management deficit. It is the tactical avoidance of anxiety, boredom, fear of failure, or vulnerability.\n`;
    md += `- **Neurobiology**: Amygdala threat response triggers avoidance when tasks feel overwhelming, creating conflict with the prefrontal cortex.\n\n`;
    md += `## 2. The 4 Procrastinator Archetypes\n`;
    md += `1. **The Perfectionist**: Fears flaw or criticism. Holds work hostage to unattainable ideals.\n`;
    md += `2. **The Avoider**: Fears emotional discomfort, exposure, or judgment.\n`;
    md += `3. **The Thrill-Seeker**: Urgency addict; depends on last-minute cortisol panic to feel stimulated.\n`;
    md += `4. **The Overwhelmed**: Saturated working memory; freezes before monumental un-sliced boulders.\n\n`;
    md += `## 3. Evidence-Based Productivity Strategies\n`;
    md += `- **2-Minute Activation Rule**: Shrink entry threshold so momentum carries you across the activation energy barrier.\n`;
    md += `- **Implementation Intentions (If-Then)**: Pre-commit conditions ("IF it is 9:00 AM, THEN I open the file and write 1 line").\n`;
    md += `- **Self-Compassion Protocol**: Studies prove self-forgiveness halts secondary shame spirals and dramatically boosts follow-through.\n`;
    md += `- **Affective Labeling**: Name the avoided emotion directly ("I am experiencing fear of inadequacy") to down-regulate amygdala firing.\n\n`;
    md += `## 4. Personal Procrastination Reframing Protocol\n`;
    md += `- **Active Focus**: ${targetTaskTitle}\n`;
    md += `- **Identified Archetype**: ${prescription.archetype}\n`;
    md += `- **Cognitive Diagnostic**: ${prescription.diagnostic}\n`;
    md += `- **Irresistible 2-Min Action**: "${prescription.starter}"\n`;
    md += `- **If-Then Implementation**: "${prescription.ifThen}"\n`;
    md += `- **Anchoring Mantra**: *${prescription.mantra}*\n\n`;
    md += `## 5. Primary Literature & Research Citations\n`;
    md += `- [Wikipedia: Procrastination & Avoidance Coping](https://en.wikipedia.org/wiki/Procrastination)\n`;
    md += `- [Psychology Today: The Psychology of Procrastination](https://www.psychologytoday.com/us/basics/procrastination)\n`;
    md += `- [Cleveland Clinic: Evidence-Based Anti-Procrastination Strategies](https://health.clevelandclinic.org/how-to-stop-procrastinating)\n`;
    md += `- [Verywell Mind: Understanding The Emotional Roots of Delay](https://www.verywellmind.com/the-psychology-of-procrastination-2795944)\n`;
    return md;
  };

  const handleCopyNote = () => {
    navigator.clipboard.writeText(generateMarkdownReport());
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white dark:bg-[#0D1117] border border-emerald-500/30 rounded-3xl shadow-[0_25px_60px_rgba(16,185,129,0.18)] flex flex-col text-slate-900 dark:text-slate-100 overflow-hidden max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border-b border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/30">
              <Flame size={20} className="fill-current animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Procrastination to Productivity Science Lab
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30">
                  Emotion Regulation Engine
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Break emotional avoidance, neutralize limbic friction, and convert boulders into effortless momentum
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onLoadAsMindMap && (
              <button
                type="button"
                onClick={() => onLoadAsMindMap(PROCRASTINATION_MINDMAP_DATA)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-xs"
                title="Load full scientific architecture into the Mind Map canvas"
              >
                <Layers size={13} />
                <span>Load Mind Map</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyNote}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-xs font-semibold transition-all cursor-pointer active:scale-95"
              title="Copy executive Markdown study report with literature citations"
            >
              {copiedNote ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              <span>{copiedNote ? 'Copied MD' : 'Copy Report'}</span>
            </button>

            {onSaveToNotes && (
              <button
                type="button"
                onClick={() => onSaveToNotes('Psychology of Procrastination & Productivity Science', generateMarkdownReport())}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-sm shadow-[#2E7D5B]/30"
              >
                <BookOpen size={13} />
                <span>Save Note</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-all cursor-pointer ml-1"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.01]">
          {[
            { id: 'neuroscience', label: '1. Neuroscience & Why We Delay', icon: Brain },
            { id: 'archetypes', label: '2. The 4 Procrastinator Archetypes', icon: Target },
            { id: 'converter', label: '3. Boulder-to-Action Converter', icon: Zap },
            { id: 'study', label: '4. Flashcards & Self-Test Quiz', icon: HelpCircle }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer select-none ${
                  isActive
                    ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-white dark:bg-[#0D1117] rounded-t-xl shadow-xs'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-emerald-500' : 'text-slate-400'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* TAB 1: NEUROSCIENCE & EMOTION REGULATION */}
          {activeTab === 'neuroscience' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Highlight Callout */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/30 flex items-start gap-3.5">
                <Brain className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    The Groundbreaking Insight: It is an Emotion-Regulation Problem, NOT Laziness
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    Research from <em>Psychology Today</em> and <em>Wikipedia</em> shows procrastination is linked to 
                    anxiety, perfectionism, low self-esteem, and emotional avoidance. When a task triggers fear of failure 
                    or discomfort, your <strong>amygdala</strong> commands behavioral avoidance, causing a temporary sigh of relief that reinforces the habit loop.
                  </p>
                </div>
              </div>

              {/* Anatomy Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02]">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-500 mb-3">
                    <ShieldAlert size={16} />
                  </div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Limbic System (Amygdala)
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Evaluates daunting tasks as physical threats. Triggers fight, flight, or <strong>freeze</strong> (procrastination) to escape immediate emotional discomfort.
                  </p>
                  <div className="mt-3 text-[11px] font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2 py-1 rounded-lg">
                    Dominates during high stress & ambiguity
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02]">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-500 mb-3">
                    <Brain size={16} />
                  </div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Prefrontal Cortex (PFC)
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Houses long-term executive planning, delayed gratification, and rational goals. Depletes rapidly when fatigued or overloaded with monolithic tasks.
                  </p>
                  <div className="mt-3 text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-1 rounded-lg">
                    Requires low activation threshold to engage
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02]">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 mb-3">
                    <HeartHandshake size={16} />
                  </div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Self-Compassion Circuit
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    Studies (Wohl et al.) prove self-forgiveness halts secondary guilt loops. Punishing yourself for past procrastination creates more anxiety, driving further delay.
                  </p>
                  <div className="mt-3 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg">
                    Interrupts guilt & restarts action
                  </div>
                </div>
              </div>

              {/* Cultural & Sociocultural Factors */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] flex flex-col gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-500">
                  Cross-Cultural & Psychological Context
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="p-3 rounded-xl bg-white dark:bg-black/30 border border-slate-200/80 dark:border-white/[0.05]">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">Western Individualist Context:</span>
                    <p className="mt-1">Students delay to protect self-concept and avoid personal underperformance (protecting ego from judgment).</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-black/30 border border-slate-200/80 dark:border-white/[0.05]">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">Non-Western Collectivist Context:</span>
                    <p className="mt-1">Procrastination more frequently stems from avoiding appearing publicly incompetent to the family or peer group.</p>
                  </div>
                </div>
              </div>

              {/* External Citations */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-500">
                <span className="font-semibold">Primary Literature:</span>
                <a 
                  href="https://en.wikipedia.org/wiki/Procrastination" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-emerald-500 underline"
                >
                  Wikipedia <ExternalLink size={11} />
                </a>
                <span>•</span>
                <a 
                  href="https://www.psychologytoday.com/us/basics/procrastination" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-emerald-500 underline"
                >
                  Psychology Today <ExternalLink size={11} />
                </a>
                <span>•</span>
                <a 
                  href="https://health.clevelandclinic.org/how-to-stop-procrastinating" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-emerald-500 underline"
                >
                  Cleveland Clinic <ExternalLink size={11} />
                </a>
                <span>•</span>
                <a 
                  href="https://www.verywellmind.com/the-psychology-of-procrastination-2795944" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-emerald-500 underline"
                >
                  Verywell Mind <ExternalLink size={11} />
                </a>
              </div>
            </div>
          )}

          {/* TAB 2: THE 4 PROCRASTINATOR ARCHETYPES */}
          {activeTab === 'archetypes' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Clinical psychology categorizes chronic delay into 4 distinct archetypes. Click each to inspect its psychological root and targeted antidote:
              </div>

              {/* 4 Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    id: 'perfectionist',
                    title: '1. The Perfectionist',
                    subtitle: 'Avoids Imperfection',
                    fear: 'Fear of flaw / self-worth damage',
                    antidote: 'Messy First Draft & 80% Rule',
                    color: 'purple'
                  },
                  {
                    id: 'avoider',
                    title: '2. The Avoider',
                    subtitle: 'Avoids Anxiety & Discomfort',
                    fear: 'Emotional friction / vulnerability',
                    antidote: 'Affective Labeling & 120s Starter',
                    color: 'amber'
                  },
                  {
                    id: 'thrill',
                    title: '3. The Thrill-Seeker',
                    subtitle: 'Urgency Addict',
                    fear: 'Low stimulation & under-arousal',
                    antidote: 'Artificial Sprints & Gamification',
                    color: 'rose'
                  },
                  {
                    id: 'overwhelmed',
                    title: '4. The Overwhelmed',
                    subtitle: 'Task Scale Freeze',
                    fear: 'Cognitive saturation & ambiguity',
                    antidote: 'Single Atomic Action Reduction',
                    color: 'cyan'
                  }
                ].map(arc => (
                  <button
                    key={arc.id}
                    onClick={() => setSelectedArchetype(arc.id as any)}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      selectedArchetype === arc.id
                        ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                        : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/[0.18]'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{arc.title}</div>
                      <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">{arc.subtitle}</div>
                      <div className="text-[11px] text-slate-500 mt-2"><strong>Root:</strong> {arc.fear}</div>
                    </div>
                    <div className="mt-4 pt-2 border-t border-slate-200/60 dark:border-white/[0.06] text-[10px] font-mono text-emerald-700 dark:text-emerald-300">
                      ⚡ {arc.antidote}
                    </div>
                  </button>
                ))}
              </div>

              {/* Detailed Breakdown Panel for Selected Archetype */}
              <div className="p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white capitalize">
                      Deep Dive: The {selectedArchetype} Archetype
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    Targeted Prescription
                  </span>
                </div>

                {selectedArchetype === 'perfectionist' && (
                  <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <p>
                      <strong>The Psychological Trap:</strong> You equate your performance directly with your human value. As long as you delay starting, the work maintains infinite, untarnished potential. Starting forces you into reality, where mistakes might reveal imperfection.
                    </p>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.08] flex flex-col gap-1.5">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">Clinical Protocol:</span>
                      <p>
                        Apply the <strong>"Permission to Make Junk"</strong> protocol. Tell yourself: <em>"My first pass is allowed to be absolute garbage; its only job is to exist."</em> Once words or code are on paper, editing is low-threat.
                      </p>
                    </div>
                  </div>
                )}

                {selectedArchetype === 'avoider' && (
                  <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <p>
                      <strong>The Psychological Trap:</strong> The task triggers visceral feelings of discomfort, boredom, or potential social judgment. You escape into productive procrastination (cleaning desk, organizing tabs, reorganizing folders) to seek fast emotional relief.
                    </p>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.08] flex flex-col gap-1.5">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">Clinical Protocol:</span>
                      <p>
                        <strong>Affective Labeling + 120-Second Rule:</strong> Say out loud: <em>"I feel anxious about this email."</em> Neuroimaging shows labeling the emotion dials down amygdala activity. Then open the draft for 120 seconds with unconditional permission to quit.
                      </p>
                    </div>
                  </div>
                )}

                {selectedArchetype === 'thrill' && (
                  <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <p>
                      <strong>The Psychological Trap:</strong> You believe you "work best under pressure." In reality, you rely on extreme panic cortisol to compensate for low baseline dopamine motivation. This causes extreme sleep deprivation, chronic health erosion, and error-prone rush work.
                    </p>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.08] flex flex-col gap-1.5">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">Clinical Protocol:</span>
                      <p>
                        <strong>Manufactured Micro-Deadlines:</strong> Create external accountability or gamified 10-minute sprints. Pair the task with high-tempo audio and commitment contracts with colleagues.
                      </p>
                    </div>
                  </div>
                )}

                {selectedArchetype === 'overwhelmed' && (
                  <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <p>
                      <strong>The Psychological Trap:</strong> The project is framed as an un-sliced boulder (e.g., "Build marketing engine" or "Write thesis"). The working memory buffer overflows, causing executive paralysis and brain freeze.
                    </p>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.08] flex flex-col gap-1.5">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">Clinical Protocol:</span>
                      <p>
                        <strong>Atomic Step Reduction:</strong> Discard all thoughts of step 2 through 100. Identify the immediate physical action: <em>"Open Google Docs and write the title."</em> Take that single step and stop.
                      </p>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSelectedFrictionVector(selectedArchetype === 'thrill' ? 'boredom' : selectedArchetype === 'overwhelmed' ? 'scale' : selectedArchetype === 'avoider' ? 'anxiety' : 'perfectionism');
                    setActiveTab('converter');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 cursor-pointer transition-all active:scale-95 shadow-sm shadow-emerald-600/30"
                >
                  <span>Apply This Antidote to an Active Task</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: INTERACTIVE BOULDER-TO-ACTION CONVERTER */}
          {activeTab === 'converter' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Task Selection Section */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02] space-y-3">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Target size={14} className="text-emerald-500" />
                  <span>Select or Enter the Task You Are Procrastinating On:</span>
                </label>

                {activeTasks.length > 0 ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={selectedTaskId}
                      onChange={e => {
                        setSelectedTaskId(e.target.value);
                        setCustomTaskTitle('');
                      }}
                      className="flex-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="">-- Choose from your active Sankalp tasks --</option>
                      {activeTasks.slice(0, 15).map(t => (
                        <option key={t.id} value={t.id}>{t.title}</option>
                      ))}
                    </select>
                    <span className="text-xs text-slate-400 self-center">or</span>
                    <input
                      type="text"
                      placeholder="Type custom task title..."
                      value={customTaskTitle}
                      onChange={e => {
                        setCustomTaskTitle(e.target.value);
                        setSelectedTaskId('');
                      }}
                      className="flex-1 bg-white dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    placeholder="e.g. Write quarterly tax report, start workout routine, draft email..."
                    value={customTaskTitle}
                    onChange={e => setCustomTaskTitle(e.target.value)}
                    className="w-full bg-white dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                )}
              </div>

              {/* Friction Vector Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  What is the underlying emotional avoidance trigger?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'perfectionism', label: 'Perfectionism', desc: 'Fear of flaw / judgment' },
                    { id: 'anxiety', label: 'Anxiety / Dread', desc: 'Discomfort & vulnerability' },
                    { id: 'scale', label: 'Overwhelmed', desc: 'Too massive to visualize' },
                    { id: 'boredom', label: 'Low Stimulation', desc: 'Need artificial adrenaline' },
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFrictionVector(f.id as any)}
                      className={`p-3 rounded-xl border text-left flex flex-col transition-all cursor-pointer ${
                        selectedFrictionVector === f.id
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shadow-sm font-bold'
                          : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <span className="text-xs">{f.label}</span>
                      <span className="text-[10px] text-slate-400 mt-1">{f.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Transformation Panel */}
              <div className="p-5 rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                    <Zap size={14} className="fill-current" />
                    Evidence-Based Productivity Prescription
                  </span>
                  <span className="text-[10px] font-mono bg-white dark:bg-black/40 px-2 py-0.5 rounded-full border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                    {prescription.archetype}
                  </span>
                </div>

                {/* Irresistible 2-Minute Action */}
                <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] space-y-2">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    1. Irresistible 2-Minute Starter
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    "{prescription.starter}"
                  </div>
                  <div className="text-[11px] text-slate-500 italic">
                    💡 Permission to stop after 120 seconds drops activation resistance to near zero.
                  </div>
                </div>

                {/* Implementation Intention */}
                <div className="p-4 rounded-xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/[0.08] space-y-2">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    2. Gollwitzer Implementation Intention (If-Then Plan)
                  </div>
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    "{prescription.ifThen}"
                  </div>
                  <div className="text-[11px] text-slate-500 italic">
                    💡 Cognitive science proves contextual pre-commitments bypass in-the-moment willpower depletion.
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleApplyToTask}
                    className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/30 transition-all cursor-pointer active:scale-95"
                  >
                    {appliedSuccess ? (
                      <>
                        <Check size={16} />
                        <span>Prescription Applied to Sankalp!</span>
                      </>
                    ) : (
                      <>
                        <Zap size={16} className="fill-current" />
                        <span>Shrink Boulder to 2-Min Action in Dashboard</span>
                      </>
                    )}
                  </button>

                  {onStartFocus && (
                    <button
                      type="button"
                      onClick={() => {
                        handleApplyToTask();
                        onStartFocus(prescription.starter);
                        onClose();
                      }}
                      className="py-3 px-5 rounded-xl border border-emerald-500/40 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer active:scale-95"
                    >
                      <Clock size={16} />
                      <span>Launch 2-Min Focus Blast</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: FLASHCARDS & QUIZ */}
          {activeTab === 'study' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Flashcards Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <BookOpen size={14} className="text-emerald-500" />
                    <span>Scientific Flashcard Deck (Click Card to Flip & Reveal Answer)</span>
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">
                    6 Active Clinical Cards
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {PROCRASTINATION_FLASHCARDS.map((card, idx) => {
                    const isFlipped = !!flippedCards[idx];
                    return (
                      <div
                        key={idx}
                        onClick={() => setFlippedCards(prev => ({ ...prev, [idx]: !prev[idx] }))}
                        className={`min-h-[170px] p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer select-none ${
                          isFlipped
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-slate-900 dark:text-white shadow-sm'
                            : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] hover:border-emerald-500/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-mono uppercase font-bold text-emerald-600 dark:text-emerald-400">
                              {card.category}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {isFlipped ? 'Answer' : 'Question'}
                            </span>
                          </div>
                          <div className="text-xs font-medium leading-relaxed">
                            {isFlipped ? card.answer : card.question}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200/50 dark:border-white/[0.06] text-[10px] text-slate-500 flex items-center justify-between">
                          <span>{isFlipped ? `💡 ${card.keyTakeaway}` : 'Click to flip'}</span>
                          <RotateCcw size={11} className="opacity-60" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quiz Section */}
              <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <Award size={14} className="text-emerald-500" />
                    <span>Interactive Self-Regulation Diagnostic Quiz</span>
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">
                    3 Evidence-Based Scenarios
                  </span>
                </div>

                <div className="space-y-4">
                  {PROCRASTINATION_QUIZZES.map((q, qIdx) => {
                    const selected = quizAnswers[qIdx];
                    const isRevealed = revealedQuiz[qIdx];
                    const isCorrect = selected === q.correctAnswer;

                    return (
                      <div
                        key={qIdx}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02] space-y-3"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {qIdx + 1}. {q.question}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map(opt => {
                            const isSelected = selected === opt.id;
                            let btnStyle = 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-black/30 hover:border-slate-300';
                            if (isRevealed) {
                              if (opt.id === q.correctAnswer) {
                                btnStyle = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold';
                              } else if (isSelected) {
                                btnStyle = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 font-bold';
                              }
                            } else if (isSelected) {
                              btnStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold';
                            }

                            return (
                              <button
                                key={opt.id}
                                onClick={() => {
                                  setQuizAnswers(prev => ({ ...prev, [qIdx]: opt.id }));
                                  setRevealedQuiz(prev => ({ ...prev, [qIdx]: true }));
                                }}
                                className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-start gap-2 ${btnStyle}`}
                              >
                                <span className="font-mono font-bold shrink-0">{opt.id}.</span>
                                <span>{opt.text}</span>
                              </button>
                            );
                          })}
                        </div>

                        {isRevealed && (
                          <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                            isCorrect 
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30' 
                              : 'bg-amber-500/10 text-amber-800 dark:text-amber-200 border border-amber-500/30'
                          }`}>
                            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold">{isCorrect ? 'Correct!' : 'Incorrect.'} </span>
                              <span>{q.explanation}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default ProcrastinationLabModal;
