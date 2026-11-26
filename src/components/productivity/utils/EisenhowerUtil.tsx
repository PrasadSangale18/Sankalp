import React, { useState, useMemo } from 'react';
import { 
  Grid, 
  Plus, 
  Check, 
  Trash2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Download, 
  Clock, 
  Copy, 
  Briefcase, 
  User, 
  Sparkles,
  Inbox,
  ArrowRight,
  ArrowUpRight,
  ShieldAlert,
  HelpCircle,
  X
} from 'lucide-react';
import { useStore } from '../../../store';
import { useToast } from '../../common/toastContext';

export type MatrixQuadrantId = 'q1' | 'q2' | 'q3' | 'q4';
export type TaskDomain = 'work' | 'personal';

export interface MatrixTask {
  id: string;
  title: string;
  quadrant: MatrixQuadrantId;
  isCompleted: boolean;
  domain?: TaskDomain;
  isParetoLever?: boolean; // 20% high impact driving 80% results
  estMinutes?: number;     // 15, 30, 45, 60, 90, 120
  createdAt: number;
}

export interface BrainDumpItem {
  id: string;
  title: string;
  domain?: TaskDomain;
  createdAt: number;
}

const STORAGE_KEY_TASKS = 'sankalp_util_eisenhower_matrix_v2';
const STORAGE_KEY_BRAIN_DUMP = 'sankalp_util_eisenhower_brain_dump';

export const QUADRANT_CONFIGS: Record<MatrixQuadrantId, {
  label: string;
  sub: string;
  actionText: string;
  borderColor: string;
  textColor: string;
  badgeBg: string;
  accentHex: string;
  description: string;
}> = {
  q1: {
    label: 'Q1 · DO FIRST',
    sub: 'Urgent & Important',
    actionText: 'Act Immediately — Strategic execution without rushing',
    borderColor: 'border-emerald-500/40',
    textColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    accentHex: '#10b981',
    description: 'Critical events, major client issues, compliance deadlines. Tackle your Frog here first.'
  },
  q2: {
    label: 'Q2 · SCHEDULE',
    sub: 'Important, Not Urgent',
    actionText: 'Schedule Dedicated Focus — Pivotal strategic growth',
    borderColor: 'border-sky-500/40',
    textColor: 'text-sky-400',
    badgeBg: 'bg-sky-500/10 border-sky-500/30 text-sky-300',
    accentHex: '#38bdf8',
    description: 'Long-term planning, retrospectives, upskilling, automation. Block time or it will never happen.'
  },
  q3: {
    label: 'Q3 · DELEGATE',
    sub: 'Urgent, Not Important',
    actionText: 'Delegate to Team — High dependency, hand off ownership',
    borderColor: 'border-[var(--accent-primary)]/40 dark:border-[#39845A]/40',
    textColor: 'text-[var(--accent-ink)]',
    badgeBg: 'bg-[#2E7D5B]/10 border-[var(--accent-primary)]/30 dark:border-[#39845A]/30 text-[var(--accent-ink)]',
    accentHex: '#818cf8',
    description: 'Administrative tasks, vendor replies, dependency updates. Trust others to execute.'
  },
  q4: {
    label: 'Q4 · ELIMINATE',
    sub: 'Not Urgent & Not Important',
    actionText: 'Eliminate or Decline — Ruthlessly drop thankless busywork',
    borderColor: 'border-rose-500/40',
    textColor: 'text-rose-400',
    badgeBg: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
    accentHex: '#f43f5e',
    description: 'Meetings with no agenda, manual busywork. Every yes to low value is a no to what matters.'
  }
};

export type FourDAction = 'do' | 'defer' | 'delegate' | 'delete';

export interface FourDTriageDiagnosis {
  doCount: number;
  deferCount: number;
  delegateCount: number;
  deleteCount: number;
  total: number;
  completionBiasDetected: boolean;
  recommendation: string;
}

export const evaluateFourDTriage = (
  tasks: Array<{
    action: FourDAction;
    startedHoursAgo?: number;
    strategicValueScore?: number;
  }>
): FourDTriageDiagnosis => {
  let doCount = 0;
  let deferCount = 0;
  let delegateCount = 0;
  let deleteCount = 0;
  let completionBiasCount = 0;

  tasks.forEach(t => {
    if (t.action === 'do') doCount++;
    else if (t.action === 'defer') deferCount++;
    else if (t.action === 'delegate') delegateCount++;
    else if (t.action === 'delete') deleteCount++;

    if (t.startedHoursAgo && t.startedHoursAgo > 24 && t.strategicValueScore && t.strategicValueScore <= 3 && t.action !== 'delete') {
      completionBiasCount++;
    }
  });

  const total = tasks.length;
  const completionBiasDetected = completionBiasCount > 0;

  let recommendation = 'Well-balanced 4Ds operational distribution.';
  if (completionBiasDetected) {
    recommendation = `Completion Bias Alert: ${completionBiasCount} task(s) have low forward strategic value (≤3/10) but are being retained because work was already started. TimeTac recommends immediately moving them to Delete.`;
  } else if (deleteCount === 0 && total > 5) {
    recommendation = 'Zero tasks deleted. Review backlog to actively purge obsolete or low-outcome activities.';
  } else if (doCount > 4) {
    recommendation = 'Excessive Do items (>4). Defer non-critical items or delegate to protect core focus.';
  }

  return {
    doCount,
    deferCount,
    delegateCount,
    deleteCount,
    total,
    completionBiasDetected,
    recommendation
  };
};

export type FiveDAction = 'do' | 'delegate' | 'defer' | 'delete' | 'decide';

export interface FiveDPrioritizationReport {
  doCount: number;
  delegateCount: number;
  deferCount: number;
  deleteCount: number;
  decideCount: number;
  total: number;
  alignmentScore: number;
  recommendation: string;
}

export const evaluateFiveDPrioritization = (
  tasks: Array<{ action: FiveDAction; alignsWithLongTermGoals?: boolean }>
): FiveDPrioritizationReport => {
  let doCount = 0;
  let delegateCount = 0;
  let deferCount = 0;
  let deleteCount = 0;
  let decideCount = 0;
  let alignedCount = 0;

  tasks.forEach(t => {
    if (t.action === 'do') doCount++;
    else if (t.action === 'delegate') delegateCount++;
    else if (t.action === 'defer') deferCount++;
    else if (t.action === 'delete') deleteCount++;
    else if (t.action === 'decide') decideCount++;

    if (t.alignsWithLongTermGoals) alignedCount++;
  });

  const total = tasks.length;
  const alignmentScore = total > 0 ? Math.round((alignedCount / total) * 100) : 100;

  let recommendation = 'Balanced 5Ds triage distribution aligned with long-term strategic objectives.';
  if (decideCount > 3) {
    recommendation = 'Decision bottleneck: More than 3 items awaiting strategic evaluation. Apply the 4 Ps (Purpose, Passion, People, Process) to finalize triage.';
  } else if (doCount > 4) {
    recommendation = 'Excessive immediate tasks (>4). Consider delegating or deferring to safeguard deep work focus.';
  } else if (deleteCount === 0 && total > 5) {
    recommendation = 'Zero items deleted. Ruthlessly purge unaligned distractions to maintain operational efficiency.';
  }

  return {
    doCount,
    delegateCount,
    deferCount,
    deleteCount,
    decideCount,
    total,
    alignmentScore,
    recommendation
  };
};

const PROJECT_MANAGER_PRESET: MatrixTask[] = [
  { id: 'pm-1', title: 'Resolve major client SLA escalation & incident report', quadrant: 'q1', isCompleted: false, domain: 'work', isParetoLever: true, estMinutes: 60, createdAt: Date.now() - 5000 },
  { id: 'pm-2', title: 'Approve production release candidate changes', quadrant: 'q1', isCompleted: false, domain: 'work', isParetoLever: false, estMinutes: 30, createdAt: Date.now() - 4000 },
  { id: 'pm-3', title: 'Develop Q3 resource allocation strategy & hiring plan', quadrant: 'q2', isCompleted: false, domain: 'work', isParetoLever: true, estMinutes: 90, createdAt: Date.now() - 3000 },
  { id: 'pm-4', title: 'Conduct post-mortem analysis on staging downtime', quadrant: 'q2', isCompleted: false, domain: 'work', isParetoLever: false, estMinutes: 45, createdAt: Date.now() - 2500 },
  { id: 'pm-5', title: 'Update task dependencies & Gantt charts for sprint handoff', quadrant: 'q3', isCompleted: false, domain: 'work', isParetoLever: false, estMinutes: 30, createdAt: Date.now() - 2000 },
  { id: 'pm-6', title: 'Send out weekly stakeholder summaries & meeting notes', quadrant: 'q3', isCompleted: false, domain: 'work', isParetoLever: false, estMinutes: 20, createdAt: Date.now() - 1500 },
  { id: 'pm-7', title: 'Decline recurring meeting without defined objective or agenda', quadrant: 'q4', isCompleted: false, domain: 'work', isParetoLever: false, estMinutes: 15, createdAt: Date.now() - 1000 },
  { id: 'pm-8', title: 'Stop manually reformatting legacy spreadsheets', quadrant: 'q4', isCompleted: true, domain: 'work', isParetoLever: false, estMinutes: 15, createdAt: Date.now() - 500 },
];

const SCRUM_MANAGER_PRESET: MatrixTask[] = [
  { id: 'sm-1', title: 'Fix release-blocking payment gateway failure', quadrant: 'q1', isCompleted: false, domain: 'work', isParetoLever: true, estMinutes: 45, createdAt: Date.now() - 4000 },
  { id: 'sm-2', title: 'Refine product backlog & groom upcoming sprint stories', quadrant: 'q2', isCompleted: false, domain: 'work', isParetoLever: true, estMinutes: 60, createdAt: Date.now() - 3000 },
  { id: 'sm-3', title: 'Facilitate sprint retrospective & double-loop action items', quadrant: 'q2', isCompleted: false, domain: 'work', isParetoLever: false, estMinutes: 45, createdAt: Date.now() - 2000 },
  { id: 'sm-4', title: 'Delegate calendar coordination for sprint review to coordinator', quadrant: 'q3', isCompleted: false, domain: 'work', isParetoLever: false, estMinutes: 15, createdAt: Date.now() - 1500 },
  { id: 'sm-5', title: 'Drop unnecessary daily 30m status check when async board is updated', quadrant: 'q4', isCompleted: false, domain: 'work', isParetoLever: false, estMinutes: 30, createdAt: Date.now() - 1000 },
];

export interface TmcCapacityEvaluation {
  bigRockHours: number;
  pebbleHours: number;
  bufferHours: number;
  totalCommittedHours: number;
  goodEnoughHoursSaved: number;
  isJarOverfilled: boolean;
  recommendations: string[];
}

export const evaluateTmcWorkloadCapacity = (
  bigRockEstimatedHours: number[],
  pebbleEstimatedHours: number[],
  availableWorkHours: number = 8,
  goodEnoughModeCount: number = 0
): TmcCapacityEvaluation => {
  const sum = (arr: number[]) => arr.reduce((acc, curr) => acc + curr, 0);
  const bigRockHours = sum(bigRockEstimatedHours);
  const rawPebbleHours = sum(pebbleEstimatedHours);
  const goodEnoughHoursSaved = Math.round(goodEnoughModeCount * 0.5 * 10) / 10;
  const pebbleHours = Math.max(0, Math.round((rawPebbleHours - goodEnoughHoursSaved) * 10) / 10);

  const bufferHours = Math.round(availableWorkHours * 0.15 * 10) / 10;
  const effectiveCapacity = availableWorkHours - bufferHours;
  const totalCommittedHours = Math.round((bigRockHours + pebbleHours) * 10) / 10;
  const isJarOverfilled = totalCommittedHours > effectiveCapacity;

  const recommendations: string[] = [];
  if (isJarOverfilled) {
    recommendations.push(`Jar overfilled: committed ${totalCommittedHours}h exceeds effective ${effectiveCapacity}h capacity (accounting for 15% buffer).`);
    recommendations.push('Move low-impact pebbles to the Backburner queue or negotiate "Good Enough" mode with manager.');
  } else {
    recommendations.push('Optimal Big Rocks allocation: high-impact strategic priorities fit cleanly in the jar with protected open buffer.');
  }

  return {
    bigRockHours,
    pebbleHours,
    bufferHours,
    totalCommittedHours,
    goodEnoughHoursSaved,
    isJarOverfilled,
    recommendations
  };
};

export const EisenhowerUtil: React.FC = () => {
  // Tasks state
  const [tasks, setTasks] = useState<MatrixTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TASKS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      // Migrate legacy storage key if exists
      const legacy = localStorage.getItem('sankalp_util_eisenhower_matrix');
      if (legacy) {
        const legacyParsed = JSON.parse(legacy);
        if (Array.isArray(legacyParsed) && legacyParsed.length > 0) {
          return legacyParsed.map((t: any) => ({
            id: t.id || Date.now().toString() + Math.random().toString(36).substring(2, 4),
            title: t.title || '',
            quadrant: (t.quadrant === 'q1_do' ? 'q1' : t.quadrant === 'q2_schedule' ? 'q2' : t.quadrant === 'q3_delegate' ? 'q3' : t.quadrant === 'q4_eliminate' ? 'q4' : t.quadrant) || 'q1',
            isCompleted: t.isCompleted ?? t.isDone ?? false,
            domain: 'work',
            isParetoLever: false,
            estMinutes: 30,
            createdAt: t.createdAt || Date.now()
          }));
        }
      }
      return PROJECT_MANAGER_PRESET;
    } catch {
      return PROJECT_MANAGER_PRESET;
    }
  });

  // Raw Brain-Dump inventory queue
  const [brainDumpItems, setBrainDumpItems] = useState<BrainDumpItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BRAIN_DUMP);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active filters and views
  const [domainFilter, setDomainFilter] = useState<'all' | 'work' | 'personal'>('all');
  const [showBrainDump, setShowBrainDump] = useState(false);
  const [showEliminationGuide, setShowEliminationGuide] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [bridgedIds, setBridgedIds] = useState<Record<string, boolean>>({});

  const { addItem } = useStore();
  const { addToast } = useToast();

  const handleBridgeToMatrix = async (task: MatrixTask) => {
    try {
      const quadrantMap: Record<MatrixQuadrantId, 'do' | 'decide' | 'delegate' | 'delete'> = {
        q1: 'do',
        q2: 'decide',
        q3: 'delegate',
        q4: 'delete'
      };
      const assignedQuadrant = quadrantMap[task.quadrant];
      const pillar = task.domain === 'personal' ? 'physical' : 'financial';
      await addItem({
        title: task.title,
        type: 'task',
        quadrant: assignedQuadrant,
        pillar,
        status: 'todo',
        estMinutes: task.estMinutes || 30,
        tags: ['eisenhower-util', task.quadrant, task.domain || 'work', ...(task.isParetoLever ? ['80-20-lever'] : [])],
        body: `Eisenhower Utility Triage: ${QUADRANT_CONFIGS[task.quadrant].label} | Domain: ${task.domain || 'work'} | Estimated: ${task.estMinutes || 30}m`
      });
      setBridgedIds(prev => ({ ...prev, [task.id]: true }));
      addToast(
        'Bridged to Matrix',
        `Added "${task.title}" to ${assignedQuadrant.toUpperCase()} (${QUADRANT_CONFIGS[task.quadrant].label})`,
        'success'
      );
    } catch (err) {
      console.error('Failed to bridge Eisenhower task:', err);
    }
  };

  // Form states
  const [inputTitle, setInputTitle] = useState('');
  const [selectedQuadrant, setSelectedQuadrant] = useState<MatrixQuadrantId>('q1');
  const [inputEstMinutes, setInputEstMinutes] = useState<number>(30);
  const [inputIsPareto, setInputIsPareto] = useState<boolean>(false);
  const [brainDumpInput, setBrainDumpInput] = useState('');

  // Editing and Drag states
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  const saveTasks = (newTasks: MatrixTask[]) => {
    setTasks(newTasks);
    try {
      localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(newTasks));
    } catch (e) {
      console.error(e);
    }
  };

  const saveBrainDump = (newDump: BrainDumpItem[]) => {
    setBrainDumpItems(newDump);
    try {
      localStorage.setItem(STORAGE_KEY_BRAIN_DUMP, JSON.stringify(newDump));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputTitle.trim()) return;

    const newTask: MatrixTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      title: inputTitle.trim(),
      quadrant: selectedQuadrant,
      isCompleted: false,
      domain: domainFilter === 'personal' ? 'personal' : 'work',
      isParetoLever: inputIsPareto,
      estMinutes: inputEstMinutes,
      createdAt: Date.now()
    };

    saveTasks([newTask, ...tasks]);
    setInputTitle('');
    setInputIsPareto(false);
  };

  // Brain dump operations
  const handleAddBrainDump = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!brainDumpInput.trim()) return;

    const newItem: BrainDumpItem = {
      id: `bd-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      title: brainDumpInput.trim(),
      domain: domainFilter === 'personal' ? 'personal' : 'work',
      createdAt: Date.now()
    };

    saveBrainDump([...brainDumpItems, newItem]);
    setBrainDumpInput('');
  };

  const slotBrainDumpToQuadrant = (dumpItem: BrainDumpItem, targetQuadrant: MatrixQuadrantId) => {
    const newTask: MatrixTask = {
      id: dumpItem.id,
      title: dumpItem.title,
      quadrant: targetQuadrant,
      isCompleted: false,
      domain: dumpItem.domain || (domainFilter === 'personal' ? 'personal' : 'work'),
      isParetoLever: false,
      estMinutes: 30,
      createdAt: Date.now()
    };

    saveTasks([newTask, ...tasks]);
    saveBrainDump(brainDumpItems.filter(i => i.id !== dumpItem.id));
  };

  const removeBrainDumpItem = (id: string) => {
    saveBrainDump(brainDumpItems.filter(i => i.id !== id));
  };

  const toggleTask = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const togglePareto = (id: string) => {
    saveTasks(tasks.map(t => t.id === id ? { ...t, isParetoLever: !t.isParetoLever } : t));
  };

  const toggleDomain = (id: string) => {
    saveTasks(tasks.map(t => {
      if (t.id !== id) return t;
      return { ...t, domain: t.domain === 'personal' ? 'work' : 'personal' };
    }));
  };

  const deleteTask = (id: string) => {
    saveTasks(tasks.filter(t => t.id !== id));
  };

  const startEdit = (task: MatrixTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      saveTasks(tasks.map(t => t.id === id ? { ...t, title: editTitle.trim() } : t));
    }
    setEditingTaskId(null);
  };

  const handleDragStart = (id: string) => {
    setDraggedTaskId(id);
  };

  const handleDrop = (targetQuadrant: MatrixQuadrantId) => {
    if (!draggedTaskId) return;
    saveTasks(tasks.map(t => t.id === draggedTaskId ? { ...t, quadrant: targetQuadrant } : t));
    setDraggedTaskId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Preset Loaders
  const loadPreset = (preset: 'pm' | 'scrum') => {
    if (window.confirm(`Load ${preset === 'pm' ? 'Project Manager' : 'Scrum Manager'} real-world Eisenhower template?`)) {
      saveTasks(preset === 'pm' ? PROJECT_MANAGER_PRESET : SCRUM_MANAGER_PRESET);
    }
  };

  // Filter tasks by domain
  const filteredTasks = useMemo(() => {
    if (domainFilter === 'all') return tasks;
    return tasks.filter(t => (t.domain || 'work') === domainFilter);
  }, [tasks, domainFilter]);

  // Telemetry computations
  const activeQ1Count = useMemo(() => {
    return filteredTasks.filter(t => t.quadrant === 'q1' && !t.isCompleted).length;
  }, [filteredTasks]);

  const timeBreakdown = useMemo(() => {
    const totalMinutes: Record<MatrixQuadrantId, number> = { q1: 0, q2: 0, q3: 0, q4: 0 };
    filteredTasks.filter(t => !t.isCompleted).forEach(t => {
      totalMinutes[t.quadrant] += (t.estMinutes || 30);
    });

    const sumMinutes = totalMinutes.q1 + totalMinutes.q2 + totalMinutes.q3 + totalMinutes.q4;
    const q2Percent = sumMinutes > 0 ? Math.round((totalMinutes.q2 / sumMinutes) * 100) : 0;

    return {
      q1Hours: (totalMinutes.q1 / 60).toFixed(1),
      q2Hours: (totalMinutes.q2 / 60).toFixed(1),
      q3Hours: (totalMinutes.q3 / 60).toFixed(1),
      q4Hours: (totalMinutes.q4 / 60).toFixed(1),
      q2StrategicPercent: q2Percent
    };
  }, [filteredTasks]);

  // Export CSV
  const exportCSV = () => {
    const headers = ['Title', 'Quadrant', 'Domain', 'Pareto 80/20', 'Estimated Minutes', 'Completed'];
    const rows = tasks.map(t => [
      `"${t.title.replace(/"/g, '""')}"`,
      QUADRANT_CONFIGS[t.quadrant].label,
      t.domain || 'work',
      t.isParetoLever ? 'Yes' : 'No',
      t.estMinutes || 30,
      t.isCompleted ? 'Yes' : 'No'
    ].join(','));

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encoded = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encoded);
    link.setAttribute('download', `Eisenhower_Matrix_${domainFilter}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy prioritized agenda to clipboard
  const copyPrioritySummary = () => {
    const text = (['q1', 'q2', 'q3', 'q4'] as MatrixQuadrantId[]).map(qKey => {
      const qTasks = filteredTasks.filter(t => t.quadrant === qKey && !t.isCompleted);
      const header = `=== ${QUADRANT_CONFIGS[qKey].label} (${QUADRANT_CONFIGS[qKey].sub}) ===`;
      const list = qTasks.length === 0 ? '  (No active tasks)' : qTasks.map((t, idx) => `  ${idx + 1}. [${t.estMinutes || 30}m] ${t.title}${t.isParetoLever ? ' ⭐ [80/20 Key Lever]' : ''}`).join('\n');
      return `${header}\n${list}`;
    }).join('\n\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2000);
    });
  };

  return (
    <div className={`w-full max-w-5xl mx-auto space-y-6 text-[var(--text-primary)] transition-all ${
      isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[var(--bg-base)] overflow-y-auto max-w-none' : ''
    }`}>
      {/* 1. HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl ui-icon-accent flex items-center justify-center shrink-0 shadow-xs">
              <Grid className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] flex items-center flex-wrap gap-2">
                <span>Eisenhower Matrix</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded ui-badge-accent">
                  DECISION ENGINE
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mt-0.5 font-medium">
                “The urgent are not important, and the important are never urgent.” — Dwight D. Eisenhower. Organize priorities across urgency and importance, cap Q1 capacity at 5–7, and defend strategic Q2 focus blocks.
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={copyPrioritySummary}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Copy prioritized summary to clipboard"
            >
              {copiedNotification ? <Check size={13} className="text-[var(--status-success)]" /> : <Copy size={13} />}
              <span>{copiedNotification ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={exportCSV}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Export tasks to CSV"
            >
              <Download size={13} />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button 
              type="button" 
              aria-label="Toggle fullscreen"
              onClick={() => setIsFullscreen(f => !f)} 
              className="p-1.5 rounded-lg bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <button 
              type="button" 
              aria-label="Bookmark tool"
              onClick={() => setIsBookmarked(b => !b)} 
              className="p-1.5 rounded-lg bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Bookmark tool"
            >
              <Bookmark size={16} className={isBookmarked ? 'fill-[var(--accent-ink)] text-[var(--accent-ink)]' : ''} />
            </button>

            <button 
              type="button" 
              aria-label="Star tool"
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Star tool"
            >
              <Star size={16} className={isStarred ? 'fill-cyan-400 text-cyan-400' : ''} />
            </button>
          </div>
        </div>

        {/* Tactical Toolbar: Domain Filter, Templates & Brain Dump Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-default)]">
          {/* Work vs Personal Domain Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl ui-segmented">
            <button
              type="button"
              onClick={() => setDomainFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                domainFilter === 'all'
                  ? 'sankalp-btn-primary shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All Focus
            </button>
            <button
              type="button"
              onClick={() => setDomainFilter('work')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                domainFilter === 'work'
                  ? 'sankalp-btn-primary shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Briefcase size={12} />
              <span>Work Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setDomainFilter('personal')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                domainFilter === 'personal'
                  ? 'sankalp-btn-primary shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <User size={12} />
              <span>Personal Life</span>
            </button>
          </div>

          {/* Preset templates & Brain-Dump Drawer toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider hidden md:inline">
              Templates:
            </span>
            <button
              type="button"
              onClick={() => loadPreset('pm')}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Load Project Manager real-world preset"
            >
              Project Mgr
            </button>
            <button
              type="button"
              onClick={() => loadPreset('scrum')}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Load Scrum Manager real-world preset"
            >
              Scrum Mgr
            </button>

            <button
              type="button"
              onClick={() => setShowBrainDump(!showBrainDump)}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                showBrainDump || brainDumpItems.length > 0
                  ? 'ui-badge-accent'
                  : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
              }`}
              title="Dump raw tasks first before categorizing (Tip 1)"
            >
              <Inbox size={13} />
              <span>Brain Dump ({brainDumpItems.length})</span>
            </button>

            <button
              type="button"
              aria-label="Eliminate-First Decision Rule"
              onClick={() => setShowEliminationGuide(!showEliminationGuide)}
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
              title="Eliminate-First Decision Rule"
            >
              <HelpCircle size={15} />
            </button>
          </div>
        </div>

        {/* Elimination Guide Banner */}
        {showEliminationGuide && (
          <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-start justify-between gap-3 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <Sparkles size={14} className="text-cyan-500" />
                ProofHub Principle: Eliminate Before Prioritizing
              </span>
              <p className="text-[var(--text-secondary)] leading-relaxed font-sans">
                Before slotting tasks into quadrants, evaluate: <em>“Will this task contribute to long-term success in the near or distant future?”</em> If <strong>No</strong>, do not manage or schedule it — drop it immediately into Q4 or trash it. Every “yes” to a low-value task is an automatic “no” to what matters.
              </p>
            </div>
            <button
              type="button"
              aria-label="Dismiss guide"
              onClick={() => setShowEliminationGuide(false)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Q1 Capacity Warning Strip */}
        {activeQ1Count > 7 && (
          <div className="p-3.5 rounded-xl status-badge-danger flex items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2">
              <ShieldAlert size={16} className="shrink-0" />
              <span>
                <strong>Warning (Capacity Cap Exceeded):</strong> Quadrant 1 has {activeQ1Count} active items. HBS & ProofHub rule: Cap Q1 at 5–7 tasks maximum to prevent permanent crisis firefighting. Shift less critical tasks to Q2 (Schedule) or Q3 (Delegate).
              </span>
            </div>
            <span className="px-2 py-0.5 rounded status-badge-danger font-bold shrink-0">
              {activeQ1Count} / 7 MAX
            </span>
          </div>
        )}

        {/* Real-time Quadrant Time Investment Telemetry */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col justify-between">
            <span className="text-[10px] text-[var(--text-muted)] uppercase">Q1 Urgent Work</span>
            <span className="text-sm font-bold text-[var(--status-success)] mt-0.5 tabular-nums">{timeBreakdown.q1Hours} hrs</span>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">Q2 Strategic Focus</span>
              <span className="text-[10px] text-[var(--status-info)] font-bold tabular-nums">{timeBreakdown.q2StrategicPercent}%</span>
            </div>
            <span className="text-sm font-bold text-[var(--status-info)] mt-0.5 tabular-nums">{timeBreakdown.q2Hours} hrs</span>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col justify-between">
            <span className="text-[10px] text-[var(--text-muted)] uppercase">Q3 Delegated Work</span>
            <span className="text-sm font-bold text-[var(--accent-ink)] mt-0.5 tabular-nums">{timeBreakdown.q3Hours} hrs</span>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col justify-between">
            <span className="text-[10px] text-[var(--text-muted)] uppercase">Q4 Pruned / Dropped</span>
            <span className="text-sm font-bold text-[var(--status-danger)] mt-0.5 tabular-nums">{timeBreakdown.q4Hours} hrs</span>
          </div>
        </div>
      </div>

      {/* 2. BRAIN-DUMP INVENTORY DRAWER */}
      {showBrainDump && (
        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-[var(--border-default)]">
            <div className="flex items-center gap-2">
              <Inbox size={15} className="text-[var(--accent-ink)]" />
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono">
                Raw Brain-Dump Inventory (Tip 1)
              </span>
            </div>
            <span className="text-[11px] text-[var(--text-muted)] font-mono">
              Dump everything here first before categorizing
            </span>
          </div>

          <form onSubmit={handleAddBrainDump} className="flex gap-2">
            <input
              type="text"
              value={brainDumpInput}
              onChange={(e) => setBrainDumpInput(e.target.value)}
              placeholder="Dump a thought, urgent email, or unverified task..."
              className="flex-1 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors font-sans"
            />
            <button
              type="submit"
              disabled={!brainDumpInput.trim()}
              className="px-4 py-2 rounded-xl sankalp-btn-primary disabled:opacity-40 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Plus size={14} />
              <span>Intake</span>
            </button>
          </form>

          {brainDumpItems.length > 0 && (
            <div className="space-y-2 pt-1 max-h-48 overflow-y-auto">
              {brainDumpItems.map(item => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <span className="text-[var(--text-primary)] font-medium truncate flex-1">
                    {item.title}
                  </span>
                  <div className="flex items-center flex-wrap gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => slotBrainDumpToQuadrant(item, 'q1')}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold status-badge-success hover:opacity-85 cursor-pointer"
                    >
                      Do (Q1)
                    </button>
                    <button
                      type="button"
                      onClick={() => slotBrainDumpToQuadrant(item, 'q2')}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold status-badge-info hover:opacity-85 cursor-pointer"
                    >
                      Schedule (Q2)
                    </button>
                    <button
                      type="button"
                      onClick={() => slotBrainDumpToQuadrant(item, 'q3')}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold ui-badge-accent hover:opacity-85 cursor-pointer"
                    >
                      Delegate (Q3)
                    </button>
                    <button
                      type="button"
                      onClick={() => slotBrainDumpToQuadrant(item, 'q4')}
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold status-badge-danger hover:opacity-85 cursor-pointer"
                    >
                      Delete (Q4)
                    </button>
                    <button
                      type="button"
                      aria-label="Discard item"
                      onClick={() => removeBrainDumpItem(item.id)}
                      className="p-1 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                      title="Discard item"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. TASK INTAKE BAR */}
      <form onSubmit={handleAddTask} className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-2.5">
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <input
            type="text"
            value={inputTitle}
            onChange={(e) => setInputTitle(e.target.value)}
            placeholder={`Add a new task in ${domainFilter === 'personal' ? 'Personal Life' : 'Work Mode'}...`}
            className="flex-1 w-full bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors font-sans"
          />

          <select
            aria-label="Target quadrant"
            value={selectedQuadrant}
            onChange={(e) => setSelectedQuadrant(e.target.value as MatrixQuadrantId)}
            className="w-full sm:w-auto bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)] font-sans cursor-pointer shrink-0"
          >
            <option value="q1">Q1 · Do First (Urgent & Important)</option>
            <option value="q2">Q2 · Schedule (Important, Not Urgent)</option>
            <option value="q3">Q3 · Delegate (Urgent, Not Important)</option>
            <option value="q4">Q4 · Eliminate (Neither)</option>
          </select>

          <button
            type="submit"
            disabled={!inputTitle.trim()}
            className="w-full sm:w-auto px-5 py-2 rounded-xl sankalp-btn-primary disabled:opacity-40 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Plus size={15} />
            <span>Add Task</span>
          </button>
        </div>

        {/* Task Attributes Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-default)]">
          <div className="flex items-center flex-wrap gap-1.5 font-mono text-[11px]">
            <span className="text-[var(--text-muted)] uppercase tracking-wider text-[10px]">
              Estimate:
            </span>
            {[15, 30, 45, 60, 90, 120].map(mins => (
              <button
                key={mins}
                type="button"
                onClick={() => setInputEstMinutes(mins)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer transition-colors ${
                  inputEstMinutes === mins
                    ? 'sankalp-btn-primary font-bold'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setInputIsPareto(!inputIsPareto)}
            className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
              inputIsPareto
                ? 'ui-badge-accent'
                : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
            }`}
            title="Pareto 80/20 Principle (Tip 5): Flag as 20% high-impact needle-mover"
          >
            <Sparkles size={11} className={inputIsPareto ? 'fill-current' : ''} />
            <span>{inputIsPareto ? '80/20 Key Lever (Active)' : 'Flag as 80/20 Lever'}</span>
          </button>
        </div>
      </form>

      {/* 4. 2X2 QUADRANTS WITH AXES & MANAGER RULES */}
      <div className="space-y-1 pt-1">
        {/* Horizontal Axis: URGENCY */}
        <div className="text-center text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest pb-1 select-none">
          ← Urgent Tasks • Not Urgent Tasks →
        </div>

        <div className="flex gap-2">
          {/* Vertical Axis: IMPORTANCE */}
          <div className="hidden sm:flex flex-col items-center justify-center pr-1 text-[10px] font-mono font-bold text-[var(--text-muted)] uppercase tracking-widest select-none [writing-mode:vertical-lr] rotate-180">
            ← Important • Not Important →
          </div>

          {/* Quadrant Grid */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['q1', 'q2', 'q3', 'q4'] as MatrixQuadrantId[]).map((qId) => {
              const conf = QUADRANT_CONFIGS[qId];
              const quadTasks = filteredTasks.filter(t => t.quadrant === qId);
              const activeCount = quadTasks.filter(t => !t.isCompleted).length;

              return (
                <div
                  key={qId}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(qId)}
                  className={`rounded-2xl bg-[var(--bg-surface)] border ${conf.borderColor} p-4 sm:p-5 flex flex-col min-h-[260px] justify-between transition-colors shadow-xs`}
                >
                  <div>
                    {/* Top Bar of Quadrant */}
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--border-default)]">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                            {conf.label}
                          </h3>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${conf.badgeBg}`}>
                            {activeCount} active
                          </span>
                        </div>
                        <span className={`text-[11px] font-mono font-medium ${conf.textColor}`}>
                          {conf.sub}
                        </span>
                      </div>

                      <span className="text-[10px] font-mono text-[var(--text-muted)] text-right max-w-[140px] leading-tight hidden sm:block">
                        {conf.actionText.split('—')[0]}
                      </span>
                    </div>

                    {/* Tasks or Empty State */}
                    {quadTasks.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-[var(--text-muted)] font-mono py-12 select-none space-y-1">
                        <span>No tasks in {conf.label}</span>
                        <span className="text-[10px] opacity-75">Drag tasks here or add above</span>
                      </div>
                    ) : (
                      <div className="space-y-2 flex-1 overflow-y-auto max-h-72 pr-1">
                        {quadTasks.map((t) => (
                          <div
                            key={t.id}
                            draggable
                            onDragStart={() => handleDragStart(t.id)}
                            onDoubleClick={() => startEdit(t)}
                            className={`p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex flex-col gap-2 text-xs group cursor-grab active:cursor-grabbing hover:border-[var(--border-strong)] transition-all ${
                              t.isCompleted ? 'opacity-50' : ''
                            }`}
                            title="Drag to move quadrant, double-click to edit text"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 flex-1 min-w-0">
                                <button
                                  type="button"
                                  aria-label={t.isCompleted ? `Mark ${t.title} incomplete` : `Mark ${t.title} complete`}
                                  onClick={() => toggleTask(t.id)}
                                  className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                                    t.isCompleted
                                      ? 'sankalp-btn-primary border-transparent'
                                      : 'border-[var(--border-strong)] hover:border-[var(--accent-primary)] bg-transparent'
                                  }`}
                                  title={t.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                                >
                                  {t.isCompleted && <Check size={11} className="stroke-[3]" />}
                                </button>

                                {editingTaskId === t.id ? (
                                  <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    onBlur={() => saveEdit(t.id)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') saveEdit(t.id);
                                      if (e.key === 'Escape') setEditingTaskId(null);
                                    }}
                                    autoFocus
                                    className="flex-1 bg-[var(--bg-surface)] px-2 py-0.5 rounded border border-[var(--border-focus)] outline-none text-xs text-[var(--text-primary)]"
                                  />
                                ) : (
                                  <span className={`flex-1 select-none leading-snug break-words ${
                                    t.isCompleted ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                                  }`}>
                                    {t.title}
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                aria-label={`Delete ${t.title}`}
                                onClick={() => deleteTask(t.id)}
                                className="p-1 text-[var(--text-muted)] hover:text-rose-500 transition-colors cursor-pointer opacity-0 group-hover:opacity-100 shrink-0"
                                title="Delete task"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>

                            {/* Task Meta Footer */}
                            <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-[var(--border-default)] text-[10px] font-mono">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleDomain(t.id)}
                                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                                  title="Click to toggle Work vs Personal"
                                >
                                  {t.domain === 'personal' ? '🌱 Personal' : '🏢 Work'}
                                </button>
                                <span className="text-[var(--text-muted)]">•</span>
                                <span className="text-[var(--text-muted)] flex items-center gap-1">
                                  <Clock size={10} />
                                  {t.estMinutes || 30}m
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleBridgeToMatrix(t)}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1 ${
                                    bridgedIds[t.id]
                                      ? 'status-badge-success'
                                      : 'ui-badge-accent hover:scale-105 active:scale-95'
                                  }`}
                                  title="Bridge task to Life OS task matrix"
                                >
                                  {bridgedIds[t.id] ? <Check size={10} className="stroke-[3]" /> : <ArrowUpRight size={10} strokeWidth={2.5} />}
                                  <span>{bridgedIds[t.id] ? 'Synced' : '+ Matrix'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => togglePareto(t.id)}
                                  className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                                    t.isParetoLever
                                      ? 'status-badge-info font-bold'
                                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                  }`}
                                  title="Pareto 80/20 lever toggle"
                                >
                                  {t.isParetoLever ? '⭐ 80/20 Lever' : '+ 80/20'}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quadrant Footer Rule */}
                  <div className="pt-3 border-t border-[var(--border-default)] text-[11px] font-mono text-[var(--text-secondary)] flex items-center gap-1.5">
                    <ArrowRight size={12} className={conf.textColor} />
                    <span className="truncate">{conf.actionText}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
