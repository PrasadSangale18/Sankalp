import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  Copy, 
  Check, 
  Zap, 
  Coffee, 
  Tv, 
  Headphones, 
  Plus
} from 'lucide-react';
import { useStore } from '../../store';

interface FiveMinuteBreakersTabProps {
  onStartFocus?: (taskTitle: string) => void;
  onAddTask?: (title: string) => void;
}

export const TIME_WASTERS_DATA = [
  {
    hour: 1,
    title: 'Being a Perfectionist',
    coreTrap: 'Perfection is an illusion that hinders progress & creativity.',
    antidote: 'Adopt the 80% shipping standard. Done is better than perfect. Iterate in public.',
    category: 'Ego & Standards',
    color: 'from-amber-500/20 to-orange-500/10 text-amber-500'
  },
  {
    hour: 2,
    title: 'Lack of Priorities',
    coreTrap: 'Without clear priorities, everything seems important.',
    antidote: 'Force rank tasks into Eisenhower Q1 vs Q2. Select only 1 Most Important Task (MIT) per day.',
    category: 'Execution Strategy',
    color: 'from-rose-500/20 to-pink-500/10 text-rose-500'
  },
  {
    hour: 3,
    title: 'Waiting for Inspiration',
    coreTrap: 'Inspiration is cultivated through action, not passive waiting.',
    antidote: 'Lower starting friction to 120 seconds. Action generates emotional momentum, not the reverse.',
    category: 'Motivation',
    color: 'from-orange-500/20 to-amber-500/10 text-orange-500'
  },
  {
    hour: 4,
    title: 'Doing Everything Yourself',
    coreTrap: 'Delegation is not a sign of weakness but of smart leadership.',
    antidote: 'Audit tasks with the 10x Rule: Delegate or automate anything below your highest hourly leverage.',
    category: 'Resource Management',
    color: 'from-purple-500/20 to-indigo-500/10 text-purple-500'
  },
  {
    hour: 5,
    title: 'Worrying About What People Say',
    coreTrap: 'Obsessing over external criticism paralyzes executive initiative.',
    antidote: 'Instead focus on what is good for you. Apply the 5x5 Rule: Will this critique matter in 5 years?',
    category: 'Social Anxiety',
    color: 'from-sky-500/20 to-cyan-500/10 text-sky-500'
  },
  {
    hour: 6,
    title: 'Not Living Your Life',
    coreTrap: "Every moment in others' shadow is irreplaceable time lost.",
    antidote: 'Anchor your weekly calendar to your 5 Life Pillars (Physical, Mental, Relational, Spiritual, Financial).',
    category: 'Life Alignment',
    color: 'from-blue-500/20 to-indigo-500/10 text-blue-500'
  },
  {
    hour: 7,
    title: 'Fearing Failure',
    coreTrap: 'Failure is avoided as an ego threat rather than data feedback.',
    antidote: 'Failure is a stepping stone towards success. Reframe errors as cheap hypothesis tests.',
    category: 'Mindset',
    color: 'from-indigo-500/20 to-violet-500/10 text-indigo-500'
  },
  {
    hour: 8,
    title: 'Complaining',
    coreTrap: 'Complaining drains neurochemical energy and solves nothing.',
    antidote: 'Action does. Shift from affective rumination to "What is the single physical next step?"',
    category: 'Emotional Friction',
    color: 'from-lime-500/20 to-emerald-500/10 text-lime-500'
  },
  {
    hour: 9,
    title: 'Having Unfinished Tasks',
    coreTrap: 'Each unfinished task creates Zeigarnik effect cognitive drag.',
    antidote: 'Purge or finish. Either drop the task decisively, schedule a locked slot, or execute now.',
    category: 'Cognitive Load',
    color: 'from-teal-500/20 to-emerald-500/10 text-teal-500'
  },
  {
    hour: 10,
    title: 'Trying to Please Everybody',
    coreTrap: "It is an impossible task that diverts you from your true path.",
    antidote: 'Warren Buffett 25-5 Rule: Say a firm, courteous "No" to good opportunities to defend the vital few.',
    category: 'Boundaries',
    color: 'from-emerald-500/20 to-teal-500/10 text-emerald-500'
  },
  {
    hour: 11,
    title: 'Comparing Yourself to Others',
    coreTrap: 'Comparison breeds either arrogance or crippling inadequacy.',
    antidote: 'Your journey is unique. Honour it. Track only your personal 7D velocity against your past self.',
    category: 'Internal Anchor',
    color: 'from-cyan-500/20 to-sky-500/10 text-cyan-500'
  },
  {
    hour: 12,
    title: 'Repeating the Same Mistakes',
    coreTrap: 'Repeating the same mistakes keeps you in perpetual stagnation.',
    antidote: "Apply Sakichi Toyoda 5 Whys Root Cause Analysis (RCA) immediately when an error surfaces.",
    category: 'Continuous Improvement',
    color: 'from-slate-500/20 to-zinc-500/10 text-slate-400'
  }
];

export const TO_START_EXAMPLES = [
  {
    avoidedTodo: 'Write the comprehensive article / report',
    toStartAction: 'Write the first sentence of the article',
    domain: 'Creative Writing'
  },
  {
    avoidedTodo: 'Go for a 5-mile run',
    toStartAction: 'Put on running shoes and tie the laces',
    domain: 'Physical Health'
  },
  {
    avoidedTodo: 'Record YouTube / product demo video',
    toStartAction: 'Set up the camera and sit down',
    domain: 'Content Creation'
  },
  {
    avoidedTodo: 'Clean the entire apartment',
    toStartAction: 'Clean the kitchen table',
    domain: 'Environment'
  },
  {
    avoidedTodo: 'Study 5 chapters for university exam',
    toStartAction: 'Open book to page 1 & read 1 single paragraph',
    domain: 'Academic'
  },
  {
    avoidedTodo: 'Complete quarterly tax filing',
    toStartAction: 'Download the bank statement PDF to Desktop',
    domain: 'Financial'
  }
];

export const TEMPTATION_BUNDLES = [
  {
    obligation: 'Walk on the treadmill or exercise bike',
    indulgence: 'Watch an episode of your favorite Netflix drama',
    icon: Tv,
    tag: 'Fitness'
  },
  {
    obligation: 'Fold laundry and clean the kitchen',
    indulgence: 'Listen to a gripping investigative mystery podcast',
    icon: Headphones,
    tag: 'Home Chores'
  },
  {
    obligation: 'Clear out 50 backlog emails & invoices',
    indulgence: 'Sip a premium artisanal iced matcha or pour-over coffee',
    icon: Coffee,
    tag: 'Administrative'
  }
];

export const FIVE_BY_FIVE_PRESETS = [
  {
    situation: "You're stressed over a client email",
    willMatterIn5Years: false,
    reframe: "It's one email in a multi-year journey. Respond calmly with facts and move on."
  },
  {
    situation: "You're facing a tough business setback",
    willMatterIn5Years: false,
    reframe: "Setbacks are cheap data points. The lessons persist; the immediate frustration fades."
  },
  {
    situation: "You received critical feedback on code or a project",
    willMatterIn5Years: false,
    reframe: "Ego bruised, but skill refined. Implement the improvement and archive the emotion."
  },
  {
    situation: "You missed an internal target or personal milestone",
    willMatterIn5Years: false,
    reframe: "Trajectory matters more than a single day's deviation. Reset today's next action."
  }
];

export const FiveMinuteBreakersTab: React.FC<FiveMinuteBreakersTabProps> = ({
  onStartFocus,
  onAddTask
}) => {
  const { addItem } = useStore();

  // Sub-navigation within Breakers tab
  const [subSection, setSubSection] = useState<'protocols' | 'timewasters'>('protocols');

  // Protocol 1: To-Start List Generator State
  const [todoInput, setTodoInput] = useState('');
  const [toStartResult, setToStartResult] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Protocol 2: Temptation Bundling State
  const [customHaveTo, setCustomHaveTo] = useState('');
  const [customWantTo, setCustomWantTo] = useState('');
  const [activeBundleFeedback, setActiveBundleFeedback] = useState(false);

  // Protocol 3: 5-Minute Timer State
  const [secondsLeft, setSecondsLeft] = useState(300); // 5 min
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      setTimerFinished(true);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, secondsLeft]);

  const handleToggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
    setTimerFinished(false);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setSecondsLeft(300);
    setTimerFinished(false);
  };

  const handleAddFiveMin = () => {
    setSecondsLeft(prev => prev + 300);
  };

  // Protocol 4: Do Nothing State
  const [isDoNothingActive, setIsDoNothingActive] = useState(false);
  const [doNothingSeconds, setDoNothingSeconds] = useState(0);

  useEffect(() => {
    let timer: any = null;
    if (isDoNothingActive) {
      timer = setInterval(() => {
        setDoNothingSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isDoNothingActive]);

  // Protocol 5: Accountability State
  const [accountabilityTask, setAccountabilityTask] = useState('');
  const [accountabilityFriend, setAccountabilityFriend] = useState('');
  const [copiedAccountability, setCopiedAccountability] = useState(false);

  // Protocol 6: The 5x5 Rule State (Perspective & Emotional Control)
  const [fiveSituation, setFiveSituation] = useState('');
  const [fiveAnswer, setFiveAnswer] = useState<'yes' | 'no' | null>(null);
  const [fiveCooldownSecs, setFiveCooldownSecs] = useState(300); // 5 min cooldown
  const [isFiveCooldownRunning, setIsFiveCooldownRunning] = useState(false);
  const [fiveReframeText, setFiveReframeText] = useState('');
  const [fiveMovedOn, setFiveMovedOn] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isFiveCooldownRunning && fiveCooldownSecs > 0) {
      interval = setInterval(() => {
        setFiveCooldownSecs(prev => prev - 1);
      }, 1000);
    } else if (fiveCooldownSecs === 0 && isFiveCooldownRunning) {
      setIsFiveCooldownRunning(false);
    }
    return () => clearInterval(interval);
  }, [isFiveCooldownRunning, fiveCooldownSecs]);

  // Time Wasters Audit State
  const [activeTraps, setActiveTraps] = useState<number[]>([]);

  const toggleTrap = (hour: number) => {
    setActiveTraps(prev => 
      prev.includes(hour) ? prev.filter(h => h !== hour) : [...prev, hour]
    );
  };

  // Generate To-Start from input
  const handleGenerateToStart = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!todoInput.trim()) return;

    const trimmed = todoInput.trim();
    let start = '';
    const lower = trimmed.toLowerCase();

    if (lower.includes('write') || lower.includes('draft') || lower.includes('article') || lower.includes('blog')) {
      start = `Write the very first sentence of: "${trimmed}"`;
    } else if (lower.includes('read') || lower.includes('study') || lower.includes('chapter')) {
      start = `Open the first page and read 1 single paragraph of: "${trimmed}"`;
    } else if (lower.includes('run') || lower.includes('gym') || lower.includes('workout')) {
      start = `Put on workout clothes and sneakers for: "${trimmed}"`;
    } else if (lower.includes('clean') || lower.includes('organize') || lower.includes('declutter')) {
      start = `Clear 1 single flat surface (table/desk) for: "${trimmed}"`;
    } else if (lower.includes('code') || lower.includes('build') || lower.includes('feature')) {
      start = `Open IDE and write 1 function skeleton comment for: "${trimmed}"`;
    } else if (lower.includes('email') || lower.includes('call') || lower.includes('message')) {
      start = `Open communication window and type greeting: "${trimmed}"`;
    } else {
      start = `Take the 60-second physical preparation step for: "${trimmed}"`;
    }

    setToStartResult(start);
  };

  const handlePushToStartTask = async () => {
    if (!toStartResult) return;
    try {
      if (onAddTask) {
        onAddTask(toStartResult);
      } else {
        await addItem({
          title: `[TO-START] ${toStartResult}`,
          type: 'task',
          quadrant: 'do',
          pillar: 'mental',
          microStarter: toStartResult
        });
      }
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  const getAccountabilityMessage = () => {
    const friend = accountabilityFriend.trim() || 'friend';
    const task = accountabilityTask.trim() || 'my primary task';
    return `Hey ${friend}! I'm starting ${task} right now. Can you check in on my progress in exactly 1 hour? If I haven't made measurable headway, I owe you a coffee! ☕`;
  };

  const handleCopyAccountability = () => {
    navigator.clipboard.writeText(getAccountabilityMessage());
    setCopiedAccountability(true);
    setTimeout(() => setCopiedAccountability(false), 2000);
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Protocol Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30 uppercase">
              Elevated Path &amp; Véronique Barrot
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              HOW TO Beat Procrastination (In Less Than 5 Minutes)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Overcome limbic friction, neutralize executive overwhelm, and diagnose the 12 psychological time wasters.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] shrink-0">
          <button
            type="button"
            onClick={() => setSubSection('protocols')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              subSection === 'protocols'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            6 Rapid Breakers (Elevated Path)
          </button>
          <button
            type="button"
            onClick={() => setSubSection('timewasters')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              subSection === 'timewasters'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>12 Time Wasters Clock</span>
            {activeTraps.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-bold">
                {activeTraps.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: 5 RAPID PROCRASTINATION BREAKERS (ELEVATED PATH) */}
      {/* ========================================================================= */}
      {subSection === 'protocols' && (
        <div className="space-y-6">
          {/* SMARTER NEURAL DESIGN (Elevated Path Master Neurobiology Principle) */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/30 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] flex items-center justify-center">
                  <Zap size={20} className="fill-current" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">
                      Neural Architecture
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      Elevated Path • Behavior Science
                    </span>
                  </div>
                  <h4 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                    Better Habits Are Built Through Smarter Neural Design
                  </h4>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium italic border-l-2 border-emerald-500 pl-3">
              "When you work with the nervous system instead of against it, behavior change becomes sustainable, and performance improves naturally."
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 font-mono">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>1. Control the Cue</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Clear visual clutter. Eliminate secondary tabs, place phone out of sight, and prime your workspace with only the active asset.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-300 font-mono">
                  <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />
                  <span>2. Reduce Friction</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Make the desired action zero-latency. Have files open, bookmarks ready, and eliminate every unnecessary pre-start decision.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300 font-mono">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                  <span>3. Lower Threat Level</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Shrink the boulder into a 60-second micro-start. Give your amygdala permission to stop after 5 minutes so threat dissolves.
                </p>
              </div>
            </div>
          </div>

          {/* PROTOCOL 1: THE TO-START LIST */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12161E] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs font-mono">
                  #1
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    The "To-Start" List
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Take your list of overwhelming tasks and break them down into their simplest first step.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-500">
                Friction: Zero
              </span>
            </div>

            {/* Visual Comparison Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06]">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 font-mono">
                  <span>❌ Traditional To-Do List (Daunting)</span>
                </div>
                <ul className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400">
                  <li className="flex items-center gap-2 line-through opacity-75">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                    <span>Write the article</span>
                  </li>
                  <li className="flex items-center gap-2 line-through opacity-75">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                    <span>Go for a run</span>
                  </li>
                  <li className="flex items-center gap-2 line-through opacity-75">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                    <span>Record video</span>
                  </li>
                  <li className="flex items-center gap-2 line-through opacity-75">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                    <span>Clean apartment</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  <span>✅ The To-Start List (Irresistible)</span>
                </div>
                <ul className="text-xs space-y-1.5 text-slate-800 dark:text-slate-200 font-medium">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Write the first sentence of the article</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Put on running shoes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Set up the camera</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Clean the kitchen table</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Interactive To-Start Converter */}
            <form onSubmit={handleGenerateToStart} className="space-y-2.5 pt-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                Convert Any Boulder Task Into A 60-Second Physical Start:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={todoInput}
                  onChange={(e) => setTodoInput(e.target.value)}
                  placeholder="e.g. Write business proposal, clean entire garage, do tax filing..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={!todoInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer disabled:opacity-40 shrink-0"
                >
                  Decompose to Start
                </button>
              </div>

              {toStartResult && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-150">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                      Physical Starting Action:
                    </span>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {toStartResult}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePushToStartTask}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      {addedFeedback ? <Check size={13} /> : <Plus size={13} />}
                      <span>{addedFeedback ? 'Added to Q1!' : 'Add to Q1 Do'}</span>
                    </button>
                    {onStartFocus && (
                      <button
                        type="button"
                        onClick={() => onStartFocus(toStartResult)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Zap size={13} />
                        <span>Start Now</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* PROTOCOL 2: TEMPTATION BUNDLING */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12161E] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs font-mono">
                  #2
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Temptation Bundling (Dr. Katy Milkman)
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Pair the thing you <strong>HAVE</strong> to do with the thing you <strong>WANT</strong> to do.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 font-bold">
                Dopamine Coupling
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              You teach your brain to crave tough tasks by locking the high-dopamine indulgence so it can <em>only</em> be accessed while performing the avoided obligation.
            </p>

            {/* Curated Bundles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TEMPTATION_BUNDLES.map((bundle, bIdx) => {
                const BIcon = bundle.icon;
                return (
                  <div key={bIdx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06] space-y-2">
                    <div className="flex items-center justify-between">
                      <BIcon size={16} className="text-purple-500" />
                      <span className="text-[9.5px] font-mono font-bold text-purple-500 bg-purple-500/10 px-2 py-0.5 rounded">
                        {bundle.tag}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Obligation: </span>
                      {bundle.obligation}
                    </div>
                    <div className="text-[11px] text-slate-800 dark:text-slate-200 font-medium">
                      <span className="font-bold text-purple-600 dark:text-purple-400">Reward: </span>
                      {bundle.indulgence}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Custom Bundle Creator */}
            <div className="p-3.5 rounded-xl bg-purple-500/[0.04] border border-purple-500/20 space-y-2.5">
              <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider font-mono">
                Create Your Personal Inviolable Bundle:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customHaveTo}
                  onChange={(e) => setCustomHaveTo(e.target.value)}
                  placeholder="Task I HAVE to do (e.g. treadmill, data entry)"
                  className="px-3 py-2 rounded-lg bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-white outline-none focus:border-purple-500"
                />
                <input
                  type="text"
                  value={customWantTo}
                  onChange={(e) => setCustomWantTo(e.target.value)}
                  placeholder="Indulgence I WANT (e.g. Netflix drama, true crime pod)"
                  className="px-3 py-2 rounded-lg bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-white outline-none focus:border-purple-500"
                />
              </div>
              {customHaveTo && customWantTo && (
                <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 pt-1">
                  <span>
                    <strong>Rule:</strong> I only enjoy <em>{customWantTo}</em> while doing <em>{customHaveTo}</em>.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveBundleFeedback(true);
                      setTimeout(() => setActiveBundleFeedback(false), 2000);
                    }}
                    className="px-2.5 py-1 rounded bg-purple-600 text-white font-bold text-[11px] cursor-pointer"
                  >
                    {activeBundleFeedback ? 'Locked In!' : 'Lock In Bundle'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* PROTOCOL 3: THE 5-MINUTE RULE */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12161E] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold text-xs font-mono">
                  #3
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    The 5-Minute Rule
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Starting is the hardest part. Work for 5 minutes; stop if you want. <strong>95% of the time, you'll want to keep going.</strong>
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 font-bold">
                Momentum Override
              </span>
            </div>

            {/* Interactive 5-Minute Sprint Timer */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-sky-500/[0.08] to-blue-500/[0.04] border border-sky-500/25 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="text-3xl sm:text-4xl font-extrabold font-mono text-sky-500 tracking-tight tabular-nums">
                  {formatTimer(secondsLeft)}
                </div>
                <div className="space-y-0.5 text-left">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {timerFinished ? '🎉 5 Minutes Completed!' : isTimerRunning ? 'Sprint in progress...' : 'Ready for 5-minute activation'}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {timerFinished ? 'You broke through the starting barrier. Keep riding momentum or take a bow.' : 'Commit to just 300 seconds of low-pressure effort.'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                    isTimerRunning
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-sky-600 hover:bg-sky-700 text-white'
                  }`}
                >
                  {isTimerRunning ? <Pause size={14} /> : <Play size={14} />}
                  <span>{isTimerRunning ? 'Pause' : 'Start 5 Min'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  className="p-2 rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Reset to 5:00"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleAddFiveMin}
                  className="px-2.5 py-2 rounded-xl border border-sky-500/30 text-sky-500 hover:bg-sky-500/10 text-xs font-mono font-bold transition-colors cursor-pointer"
                  title="Add 5 minutes"
                >
                  +5m
                </button>
                {onStartFocus && (
                  <button
                    type="button"
                    onClick={() => onStartFocus('5-Minute Rule Sprint')}
                    className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap size={13} />
                    <span>Cockpit</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* PROTOCOL 4: THE "DO NOTHING" PRINCIPLE */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12161E] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-xs font-mono">
                  #4
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    The "Do Nothing" Principle (Raymond Chandler Rule)
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Want to get something done? Give yourself 2 options: <strong>1. Do the task</strong>, or <strong>2. Do NOTHING (literally)</strong>.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/10 text-teal-400 font-bold">
                Boredom Catalyst
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              When avoiding a task, you almost never sit in pure silence; you escape into social media, news, or snacks. If you forbid secondary stimulation and sit in silence, your nervous system experiences healthy boredom, and the task suddenly looks deeply appealing.
            </p>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {isDoNothingActive ? `Sitting in pure silence for ${formatTimer(doNothingSeconds)}` : 'Enter Raymond Chandler Zen Silence'}
                </div>
                <div className="text-[10px] text-slate-500">
                  No tabs, no phone, no music. Stare at your screen or out the window until dopamine drives you to write.
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isDoNothingActive) {
                    setIsDoNothingActive(false);
                    setDoNothingSeconds(0);
                  } else {
                    setIsDoNothingActive(true);
                  }
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isDoNothingActive 
                    ? 'bg-rose-600 hover:bg-rose-700 text-white' 
                    : 'bg-teal-600 hover:bg-teal-700 text-white shadow-xs'
                }`}
              >
                {isDoNothingActive ? 'End Silence' : 'Start "Do Nothing" Mode'}
              </button>
            </div>
          </div>

          {/* PROTOCOL 5: ADD ACCOUNTABILITY */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12161E] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs font-mono">
                  #5
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Add Accountability (Social Commitment Device)
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tell a friend you're starting the task. Ask them to <strong>check in on your progress in an hour</strong>.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold">
                External Commitment
              </span>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 font-medium block mb-1">Friend / Colleague Name</label>
                  <input
                    type="text"
                    value={accountabilityFriend}
                    onChange={(e) => setAccountabilityFriend(e.target.value)}
                    placeholder="e.g. Alex, Maya, Rahul"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-medium block mb-1">Task Committed To</label>
                  <input
                    type="text"
                    value={accountabilityTask}
                    onChange={(e) => setAccountabilityTask(e.target.value)}
                    placeholder="e.g. Write Section 1, finish math set, debug auth endpoint"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Generated Message Pill with 1-click copy */}
              <div className="p-3.5 rounded-xl bg-indigo-500/[0.06] border border-indigo-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-mono text-slate-800 dark:text-slate-200 italic">
                  "{getAccountabilityMessage()}"
                </p>
                <button
                  type="button"
                  onClick={handleCopyAccountability}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs active:scale-95 transition-all"
                >
                  {copiedAccountability ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedAccountability ? 'Copied Message!' : 'Copy to Text/WhatsApp'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* PROTOCOL 6: THE 5x5 RULE (ELEVATED PATH MASTER SERIES #7) */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12161E] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs font-mono">
                  #6
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>The 5x5 Rule</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 font-bold">
                      Elevated Path #7
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    A simple framework for <strong>perspective and emotional control</strong>. Helps you focus energy on what actually matters.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 font-bold">
                Emotional Stoicism
              </span>
            </div>

            {/* Core Golden Rule Callout */}
            <blockquote className="p-3.5 rounded-xl bg-gradient-to-r from-rose-500/10 via-amber-500/5 to-transparent border border-rose-500/20 text-xs text-slate-800 dark:text-slate-200">
              <span className="font-bold text-rose-500 dark:text-rose-400 block mb-0.5 font-mono uppercase text-[10px]">
                The Core Postulate:
              </span>
              "If it won't matter in <strong>5 years</strong>, don't spend more than <strong>5 minutes</strong> being upset about it."
            </blockquote>

            {/* 5-Step Protocol Sequence */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1">
                <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/[0.1] text-slate-700 dark:text-slate-300 mx-auto flex items-center justify-center font-mono text-[10px] font-bold">1</span>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">Pause</span>
                <span className="text-[9.5px] text-slate-400">Before reacting</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1">
                <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/[0.1] text-slate-700 dark:text-slate-300 mx-auto flex items-center justify-center font-mono text-[10px] font-bold">2</span>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">Ask 5x5</span>
                <span className="text-[9.5px] text-slate-400">Matter in 5 yrs?</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1">
                <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/[0.1] text-slate-700 dark:text-slate-300 mx-auto flex items-center justify-center font-mono text-[10px] font-bold">3</span>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">Act</span>
                <span className="text-[9.5px] text-slate-400">Don't overthink</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1">
                <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/[0.1] text-slate-700 dark:text-slate-300 mx-auto flex items-center justify-center font-mono text-[10px] font-bold">4</span>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">Reframe</span>
                <span className="text-[9.5px] text-slate-400">Instantly</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-1 col-span-2 sm:col-span-1">
                <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/[0.1] text-slate-700 dark:text-slate-300 mx-auto flex items-center justify-center font-mono text-[10px] font-bold">5</span>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block">Repeat Daily</span>
                <span className="text-[9.5px] text-slate-400">Rewire amygdala</span>
              </div>
            </div>

            {/* Quick-Preset Trigger Pills */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                Quick-Load Common Daily Triggers:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FIVE_BY_FIVE_PRESETS.map((p, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    onClick={() => {
                      setFiveSituation(p.situation);
                      setFiveAnswer('no');
                      setFiveReframeText(p.reframe);
                      setFiveMovedOn(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.04] hover:bg-rose-500/10 hover:text-rose-500 text-[11px] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/[0.06] transition-all cursor-pointer"
                  >
                    {p.situation}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Situation De-escalator */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">
                  What situation, email, or setback is causing stress right now?
                </label>
                <input
                  type="text"
                  value={fiveSituation}
                  onChange={(e) => {
                    setFiveSituation(e.target.value);
                    setFiveMovedOn(false);
                  }}
                  placeholder="e.g. Critical client email, rejected pull request, server outage glitch..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-white outline-none focus:border-rose-500"
                />
              </div>

              {fiveSituation.trim() && (
                <div className="space-y-3 pt-1 animate-in fade-in">
                  <div className="p-3 rounded-xl bg-white dark:bg-[#181d26] border border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-rose-500 font-bold uppercase">Step 2: The 5-Year Question</span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        "Will this matter in 5 years?"
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFiveAnswer('no');
                          if (!fiveReframeText) {
                            setFiveReframeText("This is a temporary friction point. In 5 years it won't exist. I acknowledge the emotion, let it go, and act on my highest priority.");
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          fiveAnswer === 'no' 
                            ? 'bg-emerald-600 text-white shadow-xs' 
                            : 'bg-slate-200 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        No → Move on! (99%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setFiveAnswer('yes')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          fiveAnswer === 'yes' 
                            ? 'bg-amber-600 text-white shadow-xs' 
                            : 'bg-slate-200 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Yes (Strategic)
                      </button>
                    </div>
                  </div>

                  {fiveAnswer === 'no' && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                          <Check size={14} />
                          <span>Result: No → Move on. Max 5 minutes upset allowed.</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setIsFiveCooldownRunning(!isFiveCooldownRunning)}
                            className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold font-mono cursor-pointer"
                          >
                            {isFiveCooldownRunning ? 'Pause Cooldown' : `5-Min Cooldown: ${formatTimer(fiveCooldownSecs)}`}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsFiveCooldownRunning(false);
                              setFiveCooldownSecs(300);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-200"
                            title="Reset 5-min timer"
                          >
                            <RotateCcw size={12} />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-bold block mb-1">
                          Instant Reframe (Write to wire neural path):
                        </label>
                        <input
                          type="text"
                          value={fiveReframeText}
                          onChange={(e) => setFiveReframeText(e.target.value)}
                          placeholder="What is the calm, constructive perspective?"
                          className="w-full px-3 py-2 rounded-lg bg-white dark:bg-black/30 border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-slate-500 font-mono">
                          Useful for: Business stress, difficult conversations, overcoming overthinking.
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setFiveMovedOn(true);
                            if (onStartFocus) onStartFocus('Primary Priority (Post-5x5 Reframe)');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          {fiveMovedOn ? <Check size={13} /> : <Zap size={13} />}
                          <span>{fiveMovedOn ? 'Emotion Released & Ready!' : 'Reframe & Move On to Focus'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {fiveAnswer === 'yes' && (
                    <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-2">
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                        Strategic Pivot Required:
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        If this truly impacts your 5-year trajectory, convert anxiety into a <strong>First Principles Root Cause Analysis</strong> in Systems Thinking Lab, or schedule an executive decision block.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2: 12 TIME WASTERS CLOCK (VÉRONIQUE BARROT - LINKED & LIFT) */}
      {/* ========================================================================= */}
      {subSection === 'timewasters' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12161E] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-500" />
                  <span>The 12 Time Wasters Clock</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Based on Véronique Barrot's framework. Check off any of the 12 behavioral traps draining your cognitive energy today.
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Leakage Audit</span>
                <span className={`text-xs font-bold font-mono ${
                  activeTraps.length === 0 ? 'text-emerald-500' : activeTraps.length > 4 ? 'text-rose-500' : 'text-amber-500'
                }`}>
                  {activeTraps.length} / 12 Active Traps
                </span>
              </div>
            </div>

            {/* Audit Status Bar */}
            {activeTraps.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between text-xs">
                <span className="text-amber-800 dark:text-amber-200 font-medium">
                  Identified <strong>{activeTraps.length} time wasters</strong> active in your workflow today. Review their targeted scientific antidotes below.
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTraps([])}
                  className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* 12 Wasters Grid (Numbered 1 through 12 Clockwise) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {TIME_WASTERS_DATA.map(tw => {
                const isSelected = activeTraps.includes(tw.hour);
                return (
                  <div
                    key={tw.hour}
                    onClick={() => toggleTrap(tw.hour)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-2 relative select-none ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/[0.08] shadow-xs'
                        : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/[0.15]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300 font-mono text-[10px] font-bold flex items-center justify-center">
                          {tw.hour}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {tw.title}
                        </span>
                      </div>
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                        isSelected 
                          ? 'border-amber-500 bg-amber-500 text-white' 
                          : 'border-slate-300 dark:border-white/[0.2] bg-white dark:bg-black/30'
                      }`}>
                        {isSelected && <Check size={11} strokeWidth={3} />}
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                      "{tw.coreTrap}"
                    </p>

                    <div className="pt-1 border-t border-slate-200/60 dark:border-white/[0.06]">
                      <span className="text-[9.5px] font-mono uppercase font-bold text-emerald-600 dark:text-emerald-400 block mb-0.5">
                        Scientific Antidote:
                      </span>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
                        {tw.antidote}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
