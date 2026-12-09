import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Briefcase,
  Check,
  Edit3,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useToast } from '../common/toastContext';
import {
  compareCareerStates,
  compareFitnessStates,
  type CareerPeerState,
  type FitnessPeerState,
} from './peerStatesUtils';

const CAREER_PEERS_KEY = 'sankalp_connect_career_peers_v1';
const FITNESS_PEERS_KEY = 'sankalp_connect_fitness_peers_v1';

const DEFAULT_CAREER_PEERS: CareerPeerState[] = [
  {
    id: 'cp-peer-1',
    name: 'Aarav Kulkarni',
    role: 'Founding Systems Engineer',
    company: 'Veridian AI',
    location: 'Bengaluru · Hybrid',
    tasksShipped: 46,
    deepWorkHoursWk: 34,
    executionXp: 1680,
    availability: 'Shipping',
    updatedAt: '2026-12-08',
  },
  {
    id: 'cp-peer-2',
    name: 'Maya Deshmukh',
    role: 'Product Architect',
    company: 'CraftFlow',
    location: 'Mumbai · Remote',
    tasksShipped: 38,
    deepWorkHoursWk: 28,
    executionXp: 1320,
    availability: 'Open to Collab',
    updatedAt: '2026-12-07',
  },
  {
    id: 'cp-peer-3',
    name: 'Kabir Nair',
    role: 'Quant Researcher',
    company: 'DeltaNine',
    location: 'London · On-site',
    tasksShipped: 52,
    deepWorkHoursWk: 41,
    executionXp: 2150,
    availability: 'Deep Work',
    updatedAt: '2026-12-06',
  },
];

const DEFAULT_FITNESS_PEERS: FitnessPeerState[] = [
  {
    id: 'fp-peer-1',
    name: 'Rohan Sharma',
    phase: 'Recomp',
    split: 'PPL 6-Day + Zone-2',
    weightKg: 75.5,
    bodyFatPct: 12.4,
    proteinG: 165,
    sleepHrs: 7.8,
    restingHr: 54,
    benchKg: 95,
    squatKg: 130,
    deadliftKg: 165,
    run5kMin: 22.8,
    updatedAt: '2026-12-08',
  },
  {
    id: 'fp-peer-2',
    name: 'Ananya Rao',
    phase: 'Peak Conditioning',
    split: 'Upper / Lower + Track',
    weightKg: 58.2,
    bodyFatPct: 17.5,
    proteinG: 125,
    sleepHrs: 8.2,
    restingHr: 51,
    benchKg: 52.5,
    squatKg: 92.5,
    deadliftKg: 115,
    run5kMin: 20.9,
    updatedAt: '2026-12-08',
  },
  {
    id: 'fp-peer-3',
    name: 'Vikram Joshi',
    phase: 'Lean Bulk',
    split: 'Full Body 4x + Mobility',
    weightKg: 81.0,
    bodyFatPct: 14.9,
    proteinG: 180,
    sleepHrs: 7.4,
    restingHr: 59,
    benchKg: 105,
    squatKg: 145,
    deadliftKg: 180,
    run5kMin: 25.4,
    updatedAt: '2026-12-07',
  },
];

function safeLoad<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function formatSignedDelta(value: number, suffix = ''): string {
  if (value === 0) return `0${suffix}`;
  return `${value > 0 ? '+' : ''}${value}${suffix}`;
}

export interface PeerStatesBoardProps {
  mode: 'career' | 'fitness';
  isPublicPreview: boolean;
  myCareerStats: { doneTasksCount: number; focusHours: number; totalXP: number };
  myFitnessStats: {
    weightKg: number;
    bodyFatPct: number;
    proteinG: number;
    sleepHrs: number;
    restingHr: number;
    benchKg: number;
    squatKg: number;
    deadliftKg: number;
    run5kMin: number;
  };
}

export const PeerStatesBoard: React.FC<PeerStatesBoardProps> = ({
  mode,
  isPublicPreview,
  myCareerStats,
  myFitnessStats,
}) => {
  const { addToast } = useToast();

  const [careerPeers, setCareerPeers] = useState<CareerPeerState[]>(() =>
    safeLoad(CAREER_PEERS_KEY, DEFAULT_CAREER_PEERS),
  );
  const [fitnessPeers, setFitnessPeers] = useState<FitnessPeerState[]>(() =>
    safeLoad(FITNESS_PEERS_KEY, DEFAULT_FITNESS_PEERS),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    mode === 'career' ? DEFAULT_CAREER_PEERS[0].id : DEFAULT_FITNESS_PEERS[0].id,
  );
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Career peer draft
  const [cName, setCName] = useState('');
  const [cRole, setCRole] = useState('');
  const [cCompany, setCCompany] = useState('');
  const [cLocation, setCLocation] = useState('Remote');
  const [cTasks, setCTasks] = useState('25');
  const [cDeepWork, setCDeepWork] = useState('24');
  const [cXp, setCXp] = useState('950');
  const [cAvailability, setCAvailability] = useState<CareerPeerState['availability']>('Shipping');

  // Fitness peer draft
  const [fName, setFName] = useState('');
  const [fPhase, setFPhase] = useState<FitnessPeerState['phase']>('Recomp');
  const [fSplit, setFSplit] = useState('Push / Pull / Legs');
  const [fWeight, setFWeight] = useState('74');
  const [fBf, setFBf] = useState('14');
  const [fProtein, setFProtein] = useState('150');
  const [fSleep, setFSleep] = useState('7.5');
  const [fRhr, setFRhr] = useState('56');
  const [fBench, setFBench] = useState('85');
  const [fSquat, setFSquat] = useState('115');
  const [fDeadlift, setFDeadlift] = useState('145');
  const [fRun5k, setFRun5k] = useState('23.5');

  useEffect(() => {
    try {
      localStorage.setItem(CAREER_PEERS_KEY, JSON.stringify(careerPeers));
    } catch {}
  }, [careerPeers]);

  useEffect(() => {
    try {
      localStorage.setItem(FITNESS_PEERS_KEY, JSON.stringify(fitnessPeers));
    } catch {}
  }, [fitnessPeers]);

  const [prevMode, setPrevMode] = useState(mode);
  if (mode !== prevMode) {
    setPrevMode(mode);
    setShowForm(false);
    setEditingId(null);
    setSearchQuery('');
    setSelectedId(mode === 'career' ? careerPeers[0]?.id ?? null : fitnessPeers[0]?.id ?? null);
  }

  const filteredCareerPeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return careerPeers;
    return careerPeers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.company.toLowerCase().includes(q),
    );
  }, [careerPeers, searchQuery]);

  const filteredFitnessPeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return fitnessPeers;
    return fitnessPeers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.phase.toLowerCase().includes(q) ||
        p.split.toLowerCase().includes(q),
    );
  }, [fitnessPeers, searchQuery]);

  const activeCareerPeer = useMemo(
    () => filteredCareerPeers.find((p) => p.id === selectedId) || filteredCareerPeers[0] || null,
    [filteredCareerPeers, selectedId],
  );

  const activeFitnessPeer = useMemo(
    () => filteredFitnessPeers.find((p) => p.id === selectedId) || filteredFitnessPeers[0] || null,
    [filteredFitnessPeers, selectedId],
  );

  const openNewForm = () => {
    setEditingId(null);
    if (mode === 'career') {
      setCName('');
      setCRole('');
      setCCompany('');
      setCLocation('Remote');
      setCTasks('20');
      setCDeepWork('20');
      setCXp('800');
      setCAvailability('Shipping');
    } else {
      setFName('');
      setFPhase('Recomp');
      setFSplit('Upper / Lower');
      setFWeight('72');
      setFBf('14');
      setFProtein('145');
      setFSleep('7.5');
      setFRhr('58');
      setFBench('80');
      setFSquat('110');
      setFDeadlift('135');
      setFRun5k('24.0');
    }
    setShowForm(true);
  };

  const openEditCareer = (peer: CareerPeerState) => {
    setEditingId(peer.id);
    setCName(peer.name);
    setCRole(peer.role);
    setCCompany(peer.company);
    setCLocation(peer.location);
    setCTasks(String(peer.tasksShipped));
    setCDeepWork(String(peer.deepWorkHoursWk));
    setCXp(String(peer.executionXp));
    setCAvailability(peer.availability);
    setShowForm(true);
  };

  const openEditFitness = (peer: FitnessPeerState) => {
    setEditingId(peer.id);
    setFName(peer.name);
    setFPhase(peer.phase);
    setFSplit(peer.split);
    setFWeight(String(peer.weightKg));
    setFBf(String(peer.bodyFatPct));
    setFProtein(String(peer.proteinG));
    setFSleep(String(peer.sleepHrs));
    setFRhr(String(peer.restingHr));
    setFBench(String(peer.benchKg));
    setFSquat(String(peer.squatKg));
    setFDeadlift(String(peer.deadliftKg));
    setFRun5k(String(peer.run5kMin));
    setShowForm(true);
  };

  const handleSavePeer = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);

    if (mode === 'career') {
      const name = cName.trim();
      if (!name) {
        addToast('Name Required', 'Enter the person name to measure states.', 'warning');
        return;
      }
      const nextPeer: CareerPeerState = {
        id: editingId || `cp-peer-${Date.now()}`,
        name,
        role: cRole.trim() || 'Builder',
        company: cCompany.trim() || 'Independent',
        location: cLocation.trim() || 'Remote',
        tasksShipped: Math.max(0, Number(cTasks) || 0),
        deepWorkHoursWk: Math.max(0, Number(cDeepWork) || 0),
        executionXp: Math.max(0, Number(cXp) || 0),
        availability: cAvailability,
        updatedAt: today,
      };
      setCareerPeers((prev) =>
        editingId ? prev.map((p) => (p.id === editingId ? nextPeer : p)) : [nextPeer, ...prev],
      );
      setSelectedId(nextPeer.id);
      setShowForm(false);
      addToast(
        editingId ? 'Person States Updated' : 'Person Added to Directory',
        `${nextPeer.name} (${nextPeer.executionXp} XP · ${nextPeer.tasksShipped} shipped) measured.`,
        'success',
      );
    } else {
      const name = fName.trim();
      if (!name) {
        addToast('Name Required', 'Enter the athlete name to log physical states.', 'warning');
        return;
      }
      const nextPeer: FitnessPeerState = {
        id: editingId || `fp-peer-${Date.now()}`,
        name,
        phase: fPhase,
        split: fSplit.trim() || 'Hybrid Training',
        weightKg: Math.max(25, Number(fWeight) || 70),
        bodyFatPct: Math.max(3, Math.min(60, Number(fBf) || 15)),
        proteinG: Math.max(0, Number(fProtein) || 0),
        sleepHrs: Math.max(0, Math.min(16, Number(fSleep) || 7)),
        restingHr: Math.max(30, Math.min(140, Number(fRhr) || 60)),
        benchKg: Math.max(0, Number(fBench) || 0),
        squatKg: Math.max(0, Number(fSquat) || 0),
        deadliftKg: Math.max(0, Number(fDeadlift) || 0),
        run5kMin: Math.max(10, Number(fRun5k) || 25),
        updatedAt: today,
      };
      setFitnessPeers((prev) =>
        editingId ? prev.map((p) => (p.id === editingId ? nextPeer : p)) : [nextPeer, ...prev],
      );
      setSelectedId(nextPeer.id);
      setShowForm(false);
      addToast(
        editingId ? 'Athlete States Updated' : 'Athlete Measured & Added',
        `${nextPeer.name} (${nextPeer.weightKg}kg · ${nextPeer.bodyFatPct}% BF) logged.`,
        'success',
      );
    }
  };

  return (
    <section className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            {mode === 'career' ? (
              <Briefcase className="w-4 h-4 text-[var(--accent-ink)]" />
            ) : (
              <Activity className="w-4 h-4 text-emerald-500" />
            )}
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {mode === 'career'
                ? 'Network State Directory · Measure People Output'
                : 'FitConnect Roster · Measure Athletes & Peer States'}
            </h3>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {mode === 'career'
              ? 'Record and compare real output states (shipped work, deep-work hours/wk, execution XP) across your peers.'
              : 'Measure and compare body composition, strength PRs, protein, sleep, and resting HR across your circle.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-tertiary)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={mode === 'career' ? 'Filter people...' : 'Filter athletes...'}
              className="ui-input pl-9 pr-2.5 py-1.5 text-xs w-36 sm:w-44"
            />
          </div>
          {!isPublicPreview && (
            <button
              type="button"
              onClick={() => (showForm ? setShowForm(false) : openNewForm())}
              className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
            >
              {showForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showForm ? 'Close' : 'Measure Person'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Add / Edit Form */}
      {showForm && !isPublicPreview && (
        <form
          onSubmit={handleSavePeer}
          className="p-4 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-primary)]">
              {editingId ? 'Update Measured States' : `Measure New ${mode === 'career' ? 'Peer' : 'Athlete'} State`}
            </span>
          </div>

          {mode === 'career' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Full Name *
                <input value={cName} onChange={(e) => setCName(e.target.value)} className="ui-input w-full mt-1 text-xs" placeholder="e.g. Siddharth Rao" required />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Role / Track
                <input value={cRole} onChange={(e) => setCRole(e.target.value)} className="ui-input w-full mt-1 text-xs" placeholder="e.g. Staff ML Eng" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Company / Team
                <input value={cCompany} onChange={(e) => setCCompany(e.target.value)} className="ui-input w-full mt-1 text-xs" placeholder="e.g. Synth Labs" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                State Status
                <select
                  value={cAvailability}
                  onChange={(e) => setCAvailability(e.target.value as CareerPeerState['availability'])}
                  className="ui-select w-full mt-1 text-xs"
                >
                  <option value="Shipping">Shipping</option>
                  <option value="Deep Work">Deep Work</option>
                  <option value="Open to Collab">Open to Collab</option>
                  <option value="Hiring">Hiring</option>
                </select>
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Tasks Shipped
                <input type="number" min={0} value={cTasks} onChange={(e) => setCTasks(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Deep Work (hrs/wk)
                <input type="number" min={0} step="0.5" value={cDeepWork} onChange={(e) => setCDeepWork(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Execution XP
                <input type="number" min={0} value={cXp} onChange={(e) => setCXp(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Location
                <input value={cLocation} onChange={(e) => setCLocation(e.target.value)} className="ui-input w-full mt-1 text-xs" />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
              <label className="col-span-2 text-[11px] font-medium text-[var(--text-secondary)]">
                Athlete Name *
                <input value={fName} onChange={(e) => setFName(e.target.value)} className="ui-input w-full mt-1 text-xs" placeholder="e.g. Arjun Khanna" required />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Phase
                <select
                  value={fPhase}
                  onChange={(e) => setFPhase(e.target.value as FitnessPeerState['phase'])}
                  className="ui-select w-full mt-1 text-xs"
                >
                  <option value="Recomp">Recomp</option>
                  <option value="Cutting">Cutting</option>
                  <option value="Lean Bulk">Lean Bulk</option>
                  <option value="Peak Conditioning">Peak Conditioning</option>
                </select>
              </label>
              <label className="col-span-2 text-[11px] font-medium text-[var(--text-secondary)]">
                Training Split
                <input value={fSplit} onChange={(e) => setFSplit(e.target.value)} className="ui-input w-full mt-1 text-xs" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Weight (kg)
                <input type="number" step="0.1" value={fWeight} onChange={(e) => setFWeight(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Body Fat (%)
                <input type="number" step="0.1" value={fBf} onChange={(e) => setFBf(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Protein (g/d)
                <input type="number" value={fProtein} onChange={(e) => setFProtein(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Sleep (hrs)
                <input type="number" step="0.1" value={fSleep} onChange={(e) => setFSleep(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                RHR (bpm)
                <input type="number" value={fRhr} onChange={(e) => setFRhr(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Bench (kg)
                <input type="number" step="0.5" value={fBench} onChange={(e) => setFBench(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Squat (kg)
                <input type="number" step="0.5" value={fSquat} onChange={(e) => setFSquat(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Deadlift (kg)
                <input type="number" step="0.5" value={fDeadlift} onChange={(e) => setFDeadlift(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                5K (min)
                <input type="number" step="0.1" value={fRun5k} onChange={(e) => setFRun5k(e.target.value)} className="ui-input w-full mt-1 text-xs font-mono" />
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{editingId ? 'Save Measured Update' : 'Save Measured Person'}</span>
            </button>
          </div>
        </form>
      )}

      {/* People Roster Cards */}
      {mode === 'career' ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {filteredCareerPeers.map((peer) => {
              const selected = activeCareerPeer?.id === peer.id;
              return (
                <div
                  key={peer.id}
                  onClick={() => setSelectedId(peer.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                    selected
                      ? 'bg-[var(--accent-bg)] border-[var(--accent-border)] shadow-xs'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--text-primary)] truncate">{peer.name}</div>
                      <div className="text-[11px] text-[var(--text-secondary)] truncate">
                        {peer.role} · {peer.company}
                      </div>
                    </div>
                    {!isPublicPreview && (
                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => openEditCareer(peer)}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                          title={`Update ${peer.name}'s states`}
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCareerPeers((prev) => prev.filter((p) => p.id !== peer.id))}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-rose-500 cursor-pointer"
                          title={`Remove ${peer.name}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono pt-1 border-t border-[var(--border-subtle)]">
                    <span className="text-[var(--text-secondary)]">{peer.tasksShipped} tasks</span>
                    <span className="text-[var(--text-secondary)]">{peer.deepWorkHoursWk}h/wk</span>
                    <span className="font-bold text-[var(--accent-ink)]">{peer.executionXp} XP</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Benchmark Comparison Bar vs Selected Person */}
          {activeCareerPeer && (() => {
            const cmp = compareCareerStates(myCareerStats, activeCareerPeer);
            return (
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <Users className="w-4 h-4 text-[var(--accent-ink)] shrink-0" />
                  <span>
                    Benchmark vs <strong className="text-[var(--text-primary)]">{activeCareerPeer.name}</strong>{' '}
                    <span className="text-[var(--text-tertiary)]">({activeCareerPeer.availability})</span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    Shipped: <strong>{formatSignedDelta(cmp.tasksDiff)}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    Deep Work: <strong>{formatSignedDelta(cmp.deepWorkDiff, 'h')}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    XP: <strong>{formatSignedDelta(cmp.xpDiff)}</strong>
                  </span>
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {filteredFitnessPeers.map((peer) => {
              const selected = activeFitnessPeer?.id === peer.id;
              return (
                <div
                  key={peer.id}
                  onClick={() => setSelectedId(peer.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                    selected
                      ? 'bg-emerald-500/10 border-emerald-500/35 shadow-xs'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--text-primary)] truncate">{peer.name}</div>
                      <div className="text-[11px] text-emerald-500 font-medium truncate">
                        {peer.phase} · {peer.split}
                      </div>
                    </div>
                    {!isPublicPreview && (
                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => openEditFitness(peer)}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                          title={`Update ${peer.name}'s states`}
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setFitnessPeers((prev) => prev.filter((p) => p.id !== peer.id))}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-rose-500 cursor-pointer"
                          title={`Remove ${peer.name}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-1 text-[10.5px] font-mono pt-1.5 border-t border-[var(--border-subtle)] text-center">
                    <div>
                      <div className="text-[var(--text-tertiary)]">WT</div>
                      <div className="font-bold text-[var(--text-primary)]">{peer.weightKg}kg</div>
                    </div>
                    <div>
                      <div className="text-[var(--text-tertiary)]">BF%</div>
                      <div className="font-bold text-emerald-500">{peer.bodyFatPct}%</div>
                    </div>
                    <div>
                      <div className="text-[var(--text-tertiary)]">PRO</div>
                      <div className="font-bold text-[var(--text-primary)]">{peer.proteinG}g</div>
                    </div>
                    <div>
                      <div className="text-[var(--text-tertiary)]">RHR</div>
                      <div className="font-bold text-rose-400">{peer.restingHr}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Athlete Benchmark Delta Bar */}
          {activeFitnessPeer && (() => {
            const cmp = compareFitnessStates(myFitnessStats, activeFitnessPeer);
            return (
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    Athlete State vs <strong className="text-[var(--text-primary)]">{activeFitnessPeer.name}</strong>{' '}
                    <span className="text-[var(--text-tertiary)]">(SBD Total {cmp.totalLiftPeer}kg vs {cmp.totalLiftMe}kg)</span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    BF: <strong>{formatSignedDelta(cmp.bodyFatDiffPct, '%')}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    SBD: <strong>{formatSignedDelta(cmp.totalLiftDiffKg, 'kg')}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    5K: <strong>{formatSignedDelta(cmp.run5kDiffMin, 'm')}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    RHR: <strong>{formatSignedDelta(cmp.restingHrDiff, 'bpm')}</strong>
                  </span>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </section>
  );
};
