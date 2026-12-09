import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Briefcase,
  Check,
  Dumbbell,
  Eye,
  Film,
  Flame,
  Heart,
  MapPin,
  Plus,
  Share2,
  Target,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { useStore } from '../../store';
import { calculateGamificationProfile } from '../../utils/gamification';
import { useToast } from '../common/toastContext';
import { SocialMediaFeedTab } from './SocialMediaFeedTab';
import { PeerStatesBoard } from './PeerStatesBoard';

export type ConnectMode = 'career' | 'fitness' | 'feed';

interface CareerPost {
  id: string;
  author: string;
  headline: string;
  content: string;
  tag: string;
  createdAt: number;
  likes: number;
  liked?: boolean;
}

interface FitnessStatSnapshot {
  id: string;
  date: string;
  weightKg: number;
  bodyFatPct: number;
  proteinG: number;
  sleepHrs: number;
  steps: number;
  restingHr: number;
  benchKg: number;
  squatKg: number;
  deadliftKg: number;
  run5kMin: number;
}

interface FitnessPost {
  id: string;
  title: string;
  summary: string;
  badge: string;
  metricsLine: string;
  createdAt: number;
  kudos: number;
  kudoed?: boolean;
}

interface CareerProfile {
  headline: string;
  location: string;
  statusBadge: string;
  about: string;
  skills: string[];
  experience: Array<{ id: string; role: string; org: string; period: string }>;
}

interface FitnessProfile {
  headline: string;
  goalPhase: 'Cutting' | 'Lean Bulk' | 'Recomp' | 'Peak Conditioning';
  gymSplit: string;
  bio: string;
}

const CAREER_PROFILE_KEY = 'sankalp_connect_career_profile_v1';
const CAREER_POSTS_KEY = 'sankalp_connect_career_posts_v1';
const FITNESS_PROFILE_KEY = 'sankalp_connect_fitness_profile_v1';
const FITNESS_STATS_KEY = 'sankalp_connect_fitness_stats_v1';
const FITNESS_POSTS_KEY = 'sankalp_connect_fitness_posts_v1';

const DEFAULT_CAREER_PROFILE: CareerProfile = {
  headline: 'Builder & Systems Thinker • Shipping Sankalp Life OS & High-Leverage Products',
  location: 'India · Remote',
  statusBadge: 'Open to High-Impact Collabs',
  about:
    'Focused on compounding daily execution, systems architecture, and turning deep work into measurable shipped outcomes.',
  skills: ['Product Strategy', 'TypeScript / React', 'Systems Thinking', 'Deep Work', 'UI/UX Architecture'],
  experience: [
    { id: 'exp-1', role: 'Founder & Lead Architect', org: 'Sankalp Life OS', period: 'Present' },
    { id: 'exp-2', role: 'Full-Stack Builder', org: 'Independent Projects', period: '2024 – Present' },
  ],
};

const DEFAULT_CAREER_POSTS: CareerPost[] = [
  {
    id: 'cp-1',
    author: 'Workspace Owner',
    headline: 'Builder & Systems Thinker',
    content:
      'Replaced scattered to-do lists with a single 1-Task Focus Lock and Eisenhower execution system. Output beats passive consumption every time.',
    tag: 'Execution',
    createdAt: Date.now() - 86400000 * 2,
    likes: 14,
  },
];

const DEFAULT_FITNESS_PROFILE: FitnessProfile = {
  headline: 'Natural Hybrid Athlete • Strength, Zone-2 Cardio & Daily Vitality Protocol',
  goalPhase: 'Recomp',
  gymSplit: 'Upper / Lower + 20m Zone-2',
  bio: 'Tracking body composition, progressive overload, sleep, and daily hydration transparently — discipline measured in numbers.',
};

const DEFAULT_FITNESS_STATS: FitnessStatSnapshot[] = [
  {
    id: 'fs-1',
    date: new Date().toISOString().slice(0, 10),
    weightKg: 72.5,
    bodyFatPct: 14.5,
    proteinG: 145,
    sleepHrs: 7.5,
    steps: 8500,
    restingHr: 58,
    benchKg: 80,
    squatKg: 110,
    deadliftKg: 135,
    run5kMin: 24.5,
  },
];

const DEFAULT_FITNESS_POSTS: FitnessPost[] = [
  {
    id: 'fp-1',
    title: 'Morning Zone-2 + Upper Body Strength Logged',
    summary: 'Hit protein target, 8.5k+ steps, and kept resting heart rate under 60 bpm.',
    badge: 'Consistency',
    metricsLine: '72.5 kg · 14.5% BF · 145g Protein · 7.5h Sleep',
    createdAt: Date.now() - 86400000,
    kudos: 19,
  },
];

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export interface SankalpConnectViewProps {
  initialMode?: ConnectMode;
}

export const SankalpConnectView: React.FC<SankalpConnectViewProps> = ({ initialMode = 'career' }) => {
  const items = useStore((s) => s.items);
  const user = useStore((s) => s.user);
  const { addToast } = useToast();

  const [mode, setMode] = useState<ConnectMode>(initialMode);
  const [isPublicPreview, setIsPublicPreview] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);

  // Career State
  const [careerProfile, setCareerProfile] = useState<CareerProfile>(() =>
    safeLoad(CAREER_PROFILE_KEY, DEFAULT_CAREER_PROFILE)
  );
  const [careerPosts, setCareerPosts] = useState<CareerPost[]>(() =>
    safeLoad(CAREER_POSTS_KEY, DEFAULT_CAREER_POSTS)
  );
  const [newCareerPost, setNewCareerPost] = useState('');
  const [newCareerTag, setNewCareerTag] = useState('Milestone');
  const [newSkill, setNewSkill] = useState('');
  const [editingCareer, setEditingCareer] = useState(false);

  // Fitness State
  const [fitnessProfile, setFitnessProfile] = useState<FitnessProfile>(() =>
    safeLoad(FITNESS_PROFILE_KEY, DEFAULT_FITNESS_PROFILE)
  );
  const [fitnessStats, setFitnessStats] = useState<FitnessStatSnapshot[]>(() =>
    safeLoad(FITNESS_STATS_KEY, DEFAULT_FITNESS_STATS)
  );
  const [fitnessPosts, setFitnessPosts] = useState<FitnessPost[]>(() =>
    safeLoad(FITNESS_POSTS_KEY, DEFAULT_FITNESS_POSTS)
  );
  const [showLogStats, setShowLogStats] = useState(false);
  const [editingFitness, setEditingFitness] = useState(false);
  const [newFitPostTitle, setNewFitPostTitle] = useState('');
  const [newFitPostSummary, setNewFitPostSummary] = useState('');

  const latestStat = fitnessStats[0] || DEFAULT_FITNESS_STATS[0];
  const prevStat = fitnessStats[1] || null;
  const [draftStat, setDraftStat] = useState<FitnessStatSnapshot>(latestStat);

  useEffect(() => {
    try {
      localStorage.setItem(CAREER_PROFILE_KEY, JSON.stringify(careerProfile));
    } catch {}
  }, [careerProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(CAREER_POSTS_KEY, JSON.stringify(careerPosts));
    } catch {}
  }, [careerPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(FITNESS_PROFILE_KEY, JSON.stringify(fitnessProfile));
    } catch {}
  }, [fitnessProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(FITNESS_STATS_KEY, JSON.stringify(fitnessStats));
    } catch {}
  }, [fitnessStats]);

  useEffect(() => {
    try {
      localStorage.setItem(FITNESS_POSTS_KEY, JSON.stringify(fitnessPosts));
    } catch {}
  }, [fitnessPosts]);

  // Live Sankalp Proof-of-Work Telemetry
  const telemetry = useMemo(() => {
    const activeItems = items.filter((i) => !i.deletedAt);
    const doneTasks = activeItems.filter((i) => (i.type === 'task' || !i.type) && i.status === 'done');
    const physicalDone = activeItems.filter((i) => i.pillar === 'physical' && i.status === 'done');
    const notesCount = activeItems.filter(
      (i) => i.type === 'note' || i.type === 'knowledge' || i.type === 'idea'
    ).length;
    const gamification = calculateGamificationProfile(items);
    const focusMins = activeItems.reduce((acc, i) => acc + (i.actualMinutes || 0), 0);
    return {
      doneTasksCount: doneTasks.length,
      physicalDoneCount: physicalDone.length,
      notesCount,
      level: gamification.level,
      levelTitle: gamification.levelTitle,
      totalXP: gamification.totalXP,
      focusHours: (focusMins / 60).toFixed(1),
    };
  }, [items]);

  const displayName = user?.name || 'Workspace Owner';
  const initials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handlePublishCareerPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCareerPost.trim()) return;
    const post: CareerPost = {
      id: `cp-${Date.now()}`,
      author: displayName,
      headline: careerProfile.headline,
      content: newCareerPost.trim(),
      tag: newCareerTag,
      createdAt: Date.now(),
      likes: 0,
    };
    setCareerPosts((prev) => [post, ...prev]);
    setNewCareerPost('');
    addToast('Update Published', 'Added to your Sankalp Connect feed.', 'success');
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const s = newSkill.trim();
    if (!s || careerProfile.skills.includes(s)) return;
    setCareerProfile((prev) => ({ ...prev, skills: [...prev.skills, s] }));
    setNewSkill('');
  };

  const handleSaveFitnessSnapshot = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: FitnessStatSnapshot = {
      ...draftStat,
      id: `fs-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setFitnessStats((prev) => [entry, ...prev].slice(0, 30));
    setShowLogStats(false);

    const autoPost: FitnessPost = {
      id: `fp-${Date.now()}`,
      title: `Body & Strength Check-In (${fitnessProfile.goalPhase})`,
      summary: `Logged verified stats for ${entry.date}.`,
      badge: 'Verified Check-In',
      metricsLine: `${entry.weightKg} kg · ${entry.bodyFatPct}% BF · ${entry.proteinG}g Protein · Bench ${entry.benchKg}kg · Squat ${entry.squatKg}kg`,
      createdAt: Date.now(),
      kudos: 1,
    };
    setFitnessPosts((prev) => [autoPost, ...prev]);
    addToast('Fitness Stats Logged', 'Snapshot saved & posted to your FitConnect feed.', 'success');
  };

  const handlePublishFitnessPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFitPostTitle.trim()) return;
    const post: FitnessPost = {
      id: `fp-${Date.now()}`,
      title: newFitPostTitle.trim(),
      summary: newFitPostSummary.trim() || 'Consistent training session completed.',
      badge: fitnessProfile.goalPhase,
      metricsLine: `${latestStat.weightKg} kg · ${latestStat.bodyFatPct}% BF · ${latestStat.steps.toLocaleString()} steps · ${latestStat.sleepHrs}h sleep`,
      createdAt: Date.now(),
      kudos: 0,
    };
    setFitnessPosts((prev) => [post, ...prev]);
    setNewFitPostTitle('');
    setNewFitPostSummary('');
    addToast('Fitness Update Shared', 'Visible on your public FitConnect feed.', 'success');
  };

  const handleCopyShareCard = async () => {
    const text =
      mode === 'career'
        ? [
            `${displayName} — Sankalp Connect Profile`,
            `${careerProfile.headline}`,
            `Location: ${careerProfile.location} | Status: ${careerProfile.statusBadge}`,
            `Proof of Work: Lv.${telemetry.level} (${telemetry.levelTitle}) · ${telemetry.doneTasksCount} Tasks Shipped · ${telemetry.notesCount} Notes · ${telemetry.focusHours}h Deep Work`,
            `Skills: ${careerProfile.skills.join(' · ')}`,
          ].join('\n')
        : mode === 'feed'
          ? [
              `${displayName} — Sankalp Social & Media Hub`,
              `Curated YouTube videos, Instagram Reels & photo carousels, X posts, and Pinterest visual pins.`,
              `Proof of Work: Lv.${telemetry.level} (${telemetry.levelTitle}) · ${telemetry.doneTasksCount} Tasks Shipped · ${telemetry.focusHours}h Deep Work`,
            ].join('\n')
          : [
              `${displayName} — Sankalp FitConnect Athlete Card (${fitnessProfile.goalPhase})`,
              `${fitnessProfile.headline}`,
              `Body: ${latestStat.weightKg} kg | ${latestStat.bodyFatPct}% BF | RHR ${latestStat.restingHr} bpm | Sleep ${latestStat.sleepHrs}h`,
              `Fuel & Output: ${latestStat.proteinG}g Protein | ${latestStat.steps.toLocaleString()} Steps | ${telemetry.physicalDoneCount} Physical Sessions Logged`,
              `Strength & Speed: Bench ${latestStat.benchKg} kg | Squat ${latestStat.squatKg} kg | Deadlift ${latestStat.deadliftKg} kg | 5K ${latestStat.run5kMin}m`,
            ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedCard(true);
      addToast('Shareable Card Copied', 'Ready to paste anywhere so people can see your stats.', 'success');
      setTimeout(() => setCopiedCard(false), 2500);
    } catch {
      addToast('Copy Failed', 'Clipboard permission denied.', 'error');
    }
  };

  const formatDelta = (curr: number, prev: number | undefined, unit = '', invertGood = false) => {
    if (prev === undefined) return null;
    const diff = Number((curr - prev).toFixed(1));
    if (diff === 0) return null;
    const sign = diff > 0 ? '+' : '';
    const isGood = invertGood ? diff < 0 : diff > 0;
    return (
      <span
        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
          isGood ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
        }`}
      >
        {sign}
        {diff}
        {unit}
      </span>
    );
  };

  return (
    <div className="space-y-5 pb-12 animate-fade-in">
      {/* Top Switcher Bar: Career LinkedIn vs Fitness LinkedIn vs Media Feed + Public Preview */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-bg)] border border-[var(--accent-border)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
            {mode === 'career' ? <Briefcase size={18} /> : mode === 'feed' ? <Film size={18} /> : <Dumbbell size={18} />}
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
              {mode === 'career'
                ? 'Sankalp Connect (Professional)'
                : mode === 'feed'
                  ? 'Sankalp Social Feed (Media & Posts)'
                  : 'Sankalp FitConnect (Fitness Stats)'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {mode === 'career'
                ? 'LinkedIn-style profile, verified Sankalp proof-of-work metrics, and milestone feed.'
                : mode === 'feed'
                  ? 'YouTube videos, Instagram Reels & photo carousels, X posts, and Pinterest visual pins in one hub.'
                  : 'Fitness LinkedIn — measure body, strength & vitality states in a public-ready athlete profile.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
          {/* App Mode Switcher */}
          <div
            role="tablist"
            aria-label="Connect profile mode"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] overflow-x-auto no-scrollbar max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'career'}
              onClick={() => setMode('career')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                mode === 'career'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Briefcase size={13} />
              <span>Career LinkedIn</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'fitness'}
              onClick={() => setMode('fitness')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                mode === 'fitness'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Dumbbell size={13} />
              <span>Fitness LinkedIn</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'feed'}
              onClick={() => setMode('feed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                mode === 'feed'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Film size={13} />
              <span>Media &amp; Posts</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPublicPreview((p) => !p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                isPublicPreview
                  ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border-[var(--accent-border)]'
                  : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]'
              }`}
              title="Preview how other people see your profile & measured stats"
            >
              <Eye size={13} />
              <span>{isPublicPreview ? 'Public View ON' : 'Public View'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyShareCard}
              className="px-3 py-1.5 rounded-xl text-xs font-bold sankalp-btn-primary flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {copiedCard ? <Check size={13} /> : <Share2 size={13} />}
              <span>{copiedCard ? 'Copied Card' : 'Share Card'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          MODE 1: CAREER LINKEDIN
         ===================================================================== */}
      {mode === 'career' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left / Main Column */}
          <div className="lg:col-span-8 space-y-5">
            {/* Profile Hero Card */}
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] overflow-hidden">
              <div className="h-24 bg-gradient-to-r from-emerald-900/40 via-[var(--bg-surface-elevated)] to-teal-900/30 border-b border-[var(--border-subtle)] relative">
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold bg-[var(--bg-surface)]/90 text-[var(--accent-ink)] border border-[var(--accent-border)] flex items-center gap-1">
                    <UserCheck size={11} />
                    {isPublicPreview ? 'Public Profile View' : careerProfile.statusBadge}
                  </span>
                </div>
              </div>

              <div className="px-5 pb-5 -mt-10 relative">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="w-20 h-20 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-text)] border-4 border-[var(--bg-surface)] flex items-center justify-center text-2xl font-black shadow-md">
                    {initials}
                  </div>
                  {!isPublicPreview && (
                    <button
                      type="button"
                      onClick={() => setEditingCareer((v) => !v)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer self-start sm:self-auto"
                    >
                      {editingCareer ? 'Done Editing' : 'Edit Profile'}
                    </button>
                  )}
                </div>

                {editingCareer && !isPublicPreview ? (
                  <div className="mt-4 space-y-3 p-4 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <input
                      aria-label="Career headline"
                      value={careerProfile.headline}
                      onChange={(e) => setCareerProfile({ ...careerProfile, headline: e.target.value })}
                      className="ui-input w-full text-xs"
                      placeholder="Headline"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        aria-label="Location"
                        value={careerProfile.location}
                        onChange={(e) => setCareerProfile({ ...careerProfile, location: e.target.value })}
                        className="ui-input w-full text-xs"
                        placeholder="Location"
                      />
                      <input
                        aria-label="Status badge"
                        value={careerProfile.statusBadge}
                        onChange={(e) => setCareerProfile({ ...careerProfile, statusBadge: e.target.value })}
                        className="ui-input w-full text-xs"
                        placeholder="Status badge"
                      />
                    </div>
                    <textarea
                      aria-label="About summary"
                      rows={2}
                      value={careerProfile.about}
                      onChange={(e) => setCareerProfile({ ...careerProfile, about: e.target.value })}
                      className="ui-input w-full text-xs p-2.5"
                    />
                  </div>
                ) : (
                  <div className="mt-3 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-black text-[var(--text-primary)]">{displayName}</h3>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
                        Lv.{telemetry.level} {telemetry.levelTitle}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{careerProfile.headline}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-tertiary)]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} />
                        {careerProfile.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users size={12} />
                        {telemetry.totalXP} Verified Execution XP
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                      {careerProfile.about}
                    </p>
                  </div>
                )}

                {/* Proof-of-Work Telemetry Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-[var(--border-subtle)]">
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Tasks Shipped</div>
                    <div className="text-lg font-black text-[var(--text-primary)] font-mono mt-0.5">
                      {telemetry.doneTasksCount}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Deep Work</div>
                    <div className="text-lg font-black text-[var(--text-primary)] font-mono mt-0.5">
                      {telemetry.focusHours}h
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Second Brain</div>
                    <div className="text-lg font-black text-[var(--text-primary)] font-mono mt-0.5">
                      {telemetry.notesCount} Notes
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Execution XP</div>
                    <div className="text-lg font-black text-[var(--accent-ink)] font-mono mt-0.5">
                      {telemetry.totalXP}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Network State Directory: Measure & Compare People Output */}
            <PeerStatesBoard
              mode="career"
              isPublicPreview={isPublicPreview}
              myCareerStats={{
                doneTasksCount: telemetry.doneTasksCount,
                focusHours: Number(telemetry.focusHours) || 0,
                totalXP: telemetry.totalXP,
              }}
              myFitnessStats={latestStat}
            />

            {/* Post Composer */}
            {!isPublicPreview && (
              <form
                onSubmit={handlePublishCareerPost}
                className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-primary)]">Share a Win, Ship, or Insight</span>
                  <select
                    aria-label="Post category"
                    value={newCareerTag}
                    onChange={(e) => setNewCareerTag(e.target.value)}
                    className="px-2.5 py-1 rounded-lg text-xs bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-primary)]"
                  >
                    <option value="Milestone">Milestone</option>
                    <option value="Execution">Execution</option>
                    <option value="Build Log">Build Log</option>
                    <option value="Learning">Learning</option>
                  </select>
                </div>
                <textarea
                  value={newCareerPost}
                  onChange={(e) => setNewCareerPost(e.target.value)}
                  rows={2}
                  placeholder="What did you ship, learn, or execute today?"
                  className="ui-input w-full text-xs p-3"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newCareerPost.trim()}
                    className="px-4 py-1.5 rounded-xl text-xs font-bold sankalp-btn-primary disabled:opacity-40 cursor-pointer"
                  >
                    Post Update
                  </button>
                </div>
              </form>
            )}

            {/* Activity Feed */}
            <div className="space-y-3">
              {careerPosts.map((post) => (
                <article
                  key={post.id}
                  className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[var(--accent-bg)] text-[var(--accent-ink)] font-bold text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--text-primary)] truncate">{post.author}</div>
                        <div className="text-[11px] text-[var(--text-tertiary)] truncate">{post.headline}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] shrink-0">
                      {post.tag}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">{post.content}</p>
                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-tertiary)]">
                    <button
                      type="button"
                      onClick={() =>
                        setCareerPosts((prev) =>
                          prev.map((p) =>
                            p.id === post.id
                              ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
                              : p
                          )
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                        post.liked
                          ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] font-semibold'
                          : 'hover:bg-[var(--bg-surface-elevated)]'
                      }`}
                    >
                      <Heart size={13} className={post.liked ? 'fill-current' : ''} />
                      <span>{post.likes}</span>
                    </button>
                    <span className="text-[10.5px] font-mono">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right Column: Skills & Experience */}
          <div className="lg:col-span-4 space-y-5">
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
              <div className="flex items-center gap-2">
                <Award size={15} className="text-[var(--accent-ink)]" />
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--text-primary)]">
                  Core Skills
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {careerProfile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              {!isPublicPreview && (
                <form onSubmit={handleAddSkill} className="flex gap-1.5 pt-1">
                  <input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add skill..."
                    className="ui-input flex-1 text-xs h-8 px-2.5"
                  />
                  <button
                    type="submit"
                    className="px-2.5 h-8 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    <Plus size={13} />
                  </button>
                </form>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
              <div className="flex items-center gap-2">
                <Briefcase size={15} className="text-[var(--accent-ink)]" />
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--text-primary)]">
                  Experience & Building
                </h3>
              </div>
              <div className="space-y-3">
                {careerProfile.experience.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-[var(--accent-primary)] pl-3">
                    <div className="text-xs font-bold text-[var(--text-primary)]">{exp.role}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{exp.org}</div>
                    <div className="text-[10px] font-mono text-[var(--text-tertiary)]">{exp.period}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODE 2: FITNESS LINKEDIN ("Measure those states and people can see")
         ===================================================================== */}
      {mode === 'fitness' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left / Main Column */}
          <div className="lg:col-span-8 space-y-5">
            {/* Athlete Profile Hero */}
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] overflow-hidden">
              <div className="h-24 bg-gradient-to-r from-emerald-950/60 via-emerald-900/30 to-[var(--bg-surface-elevated)] border-b border-[var(--border-subtle)] relative">
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold bg-[var(--bg-surface)]/90 text-emerald-500 border border-emerald-500/30 flex items-center gap-1">
                    <Activity size={11} />
                    {fitnessProfile.goalPhase} · {isPublicPreview ? 'Public Athlete Card' : 'Live Telemetry'}
                  </span>
                </div>
              </div>

              <div className="px-5 pb-5 -mt-10 relative">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="w-20 h-20 rounded-2xl bg-emerald-600 text-white border-4 border-[var(--bg-surface)] flex items-center justify-center text-2xl font-black shadow-md">
                    {initials}
                  </div>
                  {!isPublicPreview && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftStat(latestStat);
                          setShowLogStats((v) => !v);
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold sankalp-btn-primary flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus size={13} />
                        <span>{showLogStats ? 'Close Logger' : 'Measure & Log Stats'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingFitness((v) => !v)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-primary)] cursor-pointer"
                      >
                        {editingFitness ? 'Done' : 'Edit Bio'}
                      </button>
                    </div>
                  )}
                </div>

                {editingFitness && !isPublicPreview ? (
                  <div className="mt-4 space-y-3 p-4 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <input
                      aria-label="Athlete headline"
                      value={fitnessProfile.headline}
                      onChange={(e) => setFitnessProfile({ ...fitnessProfile, headline: e.target.value })}
                      className="ui-input w-full text-xs"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        aria-label="Goal phase"
                        value={fitnessProfile.goalPhase}
                        onChange={(e) =>
                          setFitnessProfile({
                            ...fitnessProfile,
                            goalPhase: e.target.value as FitnessProfile['goalPhase'],
                          })
                        }
                        className="ui-input w-full text-xs"
                      >
                        <option value="Cutting">Cutting</option>
                        <option value="Lean Bulk">Lean Bulk</option>
                        <option value="Recomp">Recomp</option>
                        <option value="Peak Conditioning">Peak Conditioning</option>
                      </select>
                      <input
                        aria-label="Training split"
                        value={fitnessProfile.gymSplit}
                        onChange={(e) => setFitnessProfile({ ...fitnessProfile, gymSplit: e.target.value })}
                        className="ui-input w-full text-xs"
                      />
                    </div>
                    <textarea
                      aria-label="Athlete bio"
                      rows={2}
                      value={fitnessProfile.bio}
                      onChange={(e) => setFitnessProfile({ ...fitnessProfile, bio: e.target.value })}
                      className="ui-input w-full text-xs p-2.5"
                    />
                  </div>
                ) : (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-black text-[var(--text-primary)]">{displayName}</h3>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/25">
                        {fitnessProfile.gymSplit}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{fitnessProfile.headline}</p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{fitnessProfile.bio}</p>
                  </div>
                )}

                {/* Log New Stat Snapshot Form */}
                {showLogStats && !isPublicPreview && (
                  <form
                    onSubmit={handleSaveFitnessSnapshot}
                    className="mt-4 p-4 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--accent-border)] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        Log Today&apos;s Measured Body &amp; Strength States
                      </span>
                      <span className="text-[10.5px] font-mono text-[var(--text-tertiary)]">
                        Auto-updates public profile &amp; feed
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Weight (kg)</span>
                        <input
                          type="number"
                          step="0.1"
                          value={draftStat.weightKg}
                          onChange={(e) => setDraftStat({ ...draftStat, weightKg: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Body Fat (%)</span>
                        <input
                          type="number"
                          step="0.1"
                          value={draftStat.bodyFatPct}
                          onChange={(e) => setDraftStat({ ...draftStat, bodyFatPct: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Protein (g)</span>
                        <input
                          type="number"
                          value={draftStat.proteinG}
                          onChange={(e) => setDraftStat({ ...draftStat, proteinG: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Sleep (hrs)</span>
                        <input
                          type="number"
                          step="0.5"
                          value={draftStat.sleepHrs}
                          onChange={(e) => setDraftStat({ ...draftStat, sleepHrs: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Steps</span>
                        <input
                          type="number"
                          step="500"
                          value={draftStat.steps}
                          onChange={(e) => setDraftStat({ ...draftStat, steps: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Resting HR</span>
                        <input
                          type="number"
                          value={draftStat.restingHr}
                          onChange={(e) => setDraftStat({ ...draftStat, restingHr: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Bench (kg)</span>
                        <input
                          type="number"
                          value={draftStat.benchKg}
                          onChange={(e) => setDraftStat({ ...draftStat, benchKg: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Squat (kg)</span>
                        <input
                          type="number"
                          value={draftStat.squatKg}
                          onChange={(e) => setDraftStat({ ...draftStat, squatKg: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>Deadlift (kg)</span>
                        <input
                          type="number"
                          value={draftStat.deadliftKg}
                          onChange={(e) => setDraftStat({ ...draftStat, deadliftKg: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                      <label className="text-[10.5px] font-mono text-[var(--text-secondary)] space-y-1">
                        <span>5K (min)</span>
                        <input
                          type="number"
                          step="0.5"
                          value={draftStat.run5kMin}
                          onChange={(e) => setDraftStat({ ...draftStat, run5kMin: Number(e.target.value) })}
                          className="ui-input w-full text-xs h-8 px-2"
                        />
                      </label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowLogStats(false)}
                        className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="px-4 py-1.5 rounded-lg text-xs font-bold sankalp-btn-primary cursor-pointer">
                        Save &amp; Publish Check-In
                      </button>
                    </div>
                  </form>
                )}

                {/* Measured Body & Conditioning Telemetry Grid (Visible to People) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-4 pt-4 border-t border-[var(--border-subtle)]">
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Weight</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-base font-black font-mono text-[var(--text-primary)]">{latestStat.weightKg}kg</span>
                      {formatDelta(latestStat.weightKg, prevStat?.weightKg, 'kg', fitnessProfile.goalPhase === 'Cutting')}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Body Fat</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-base font-black font-mono text-[var(--text-primary)]">{latestStat.bodyFatPct}%</span>
                      {formatDelta(latestStat.bodyFatPct, prevStat?.bodyFatPct, '%', true)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Protein</div>
                    <div className="text-base font-black font-mono text-[var(--text-primary)] mt-0.5">{latestStat.proteinG}g</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Sleep</div>
                    <div className="text-base font-black font-mono text-[var(--text-primary)] mt-0.5">{latestStat.sleepHrs}h</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Steps</div>
                    <div className="text-base font-black font-mono text-[var(--text-primary)] mt-0.5">
                      {latestStat.steps.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                    <div className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">Resting HR</div>
                    <div className="text-base font-black font-mono text-emerald-500 mt-0.5">{latestStat.restingHr} bpm</div>
                  </div>
                </div>
              </div>
            </div>

            {/* FitConnect Roster: Measure & Compare Athletes */}
            <PeerStatesBoard
              mode="fitness"
              isPublicPreview={isPublicPreview}
              myCareerStats={{
                doneTasksCount: telemetry.doneTasksCount,
                focusHours: Number(telemetry.focusHours) || 0,
                totalXP: telemetry.totalXP,
              }}
              myFitnessStats={latestStat}
            />

            {/* Fitness Post Composer */}
            {!isPublicPreview && (
              <form
                onSubmit={handlePublishFitnessPost}
                className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-2.5"
              >
                <span className="text-xs font-bold text-[var(--text-primary)] block">
                  Post Workout / Physique Progress to Your Feed
                </span>
                <input
                  value={newFitPostTitle}
                  onChange={(e) => setNewFitPostTitle(e.target.value)}
                  placeholder="Headline (e.g., New 100kg Bench PR or 10k Steps Streak)..."
                  className="ui-input w-full text-xs h-9 px-3"
                />
                <div className="flex gap-2">
                  <input
                    value={newFitPostSummary}
                    onChange={(e) => setNewFitPostSummary(e.target.value)}
                    placeholder="Notes on energy, recovery, or routine..."
                    className="ui-input flex-1 text-xs h-9 px-3"
                  />
                  <button
                    type="submit"
                    disabled={!newFitPostTitle.trim()}
                    className="px-4 h-9 rounded-xl text-xs font-bold sankalp-btn-primary disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    Share Progress
                  </button>
                </div>
              </form>
            )}

            {/* Public Fitness Feed */}
            <div className="space-y-3">
              {fitnessPosts.map((post) => (
                <article
                  key={post.id}
                  className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[var(--text-primary)]">{post.title}</div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">{post.summary}</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 shrink-0">
                      {post.badge}
                    </span>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-primary)]">
                    {post.metricsLine}
                  </div>
                  <div className="pt-1 flex items-center justify-between text-xs text-[var(--text-tertiary)]">
                    <button
                      type="button"
                      onClick={() =>
                        setFitnessPosts((prev) =>
                          prev.map((p) =>
                            p.id === post.id
                              ? { ...p, kudoed: !p.kudoed, kudos: p.kudoed ? p.kudos - 1 : p.kudos + 1 }
                              : p
                          )
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                        post.kudoed
                          ? 'bg-emerald-500/15 text-emerald-500 font-semibold'
                          : 'hover:bg-[var(--bg-surface-elevated)]'
                      }`}
                    >
                      <Flame size={13} className={post.kudoed ? 'fill-current' : ''} />
                      <span>{post.kudos} Kudos</span>
                    </button>
                    <span className="text-[10.5px] font-mono">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right Column: Strength PRs & Verified Physical Stats */}
          <div className="lg:col-span-4 space-y-5">
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
              <div className="flex items-center gap-2">
                <Trophy size={15} className="text-amber-500" />
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--text-primary)]">
                  Strength &amp; Conditioning PRs
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-mono text-[var(--text-tertiary)]">BENCH PRESS</div>
                  <div className="text-base font-black font-mono text-[var(--text-primary)] mt-0.5">{latestStat.benchKg} kg</div>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-mono text-[var(--text-tertiary)]">SQUAT</div>
                  <div className="text-base font-black font-mono text-[var(--text-primary)] mt-0.5">{latestStat.squatKg} kg</div>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-mono text-[var(--text-tertiary)]">DEADLIFT</div>
                  <div className="text-base font-black font-mono text-[var(--text-primary)] mt-0.5">{latestStat.deadliftKg} kg</div>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] font-mono text-[var(--text-tertiary)]">5K RUN</div>
                  <div className="text-base font-black font-mono text-[var(--text-primary)] mt-0.5">{latestStat.run5kMin} min</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
              <div className="flex items-center gap-2">
                <TrendingUp size={15} className="text-emerald-500" />
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--text-primary)]">
                  Check-In History ({fitnessStats.length})
                </h3>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {fitnessStats.map((snap) => (
                  <div
                    key={snap.id}
                    className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between text-xs"
                  >
                    <span className="font-mono text-[var(--text-tertiary)]">{snap.date}</span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {snap.weightKg}kg · {snap.bodyFatPct}% BF · {snap.proteinG}g
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Target size={13} className="text-[var(--accent-ink)]" />
                  <span>Body Pillar Sessions</span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Synced from Sankalp Physical Tasks
                </div>
              </div>
              <span className="text-lg font-black font-mono text-[var(--accent-ink)]">
                {telemetry.physicalDoneCount}
              </span>
            </div>
          </div>
        </div>
      )}
      {mode === 'feed' && (
        <SocialMediaFeedTab
          displayName={displayName}
          initials={initials}
          isPublicPreview={isPublicPreview}
        />
      )}
    </div>
  );
};
