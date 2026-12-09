import React, { useState } from 'react';
import { Brain, Dumbbell, Flame, Sunrise, TrendingUp, Wallet } from 'lucide-react';
import { FlashcardsStudyTab } from './FlashcardsStudyTab';
import { FitnessLooksmaxTab } from './FitnessLooksmaxTab';
import { Challenges21DayTab } from './Challenges21DayTab';
import { CareerWealthTab } from './CareerWealthTab';
import { CashFlowEngine } from './CashFlowEngine';
import { HabitsView } from '../habits/HabitsView';

export type GrowthSubTab = 'habits' | 'study' | 'fitness' | 'challenges' | 'cashflow' | 'career';

interface GrowthHubViewProps {
  initialTab?: GrowthSubTab;
}

export const GrowthHubView: React.FC<GrowthHubViewProps> = ({ initialTab = 'habits' }) => {
  const [activeTab, setActiveTab] = useState<GrowthSubTab>(initialTab);

  const tabs: { id: GrowthSubTab; label: string; icon: any; badge: string }[] = [
    { id: 'habits', label: 'Habits & Streaks', icon: Flame, badge: 'Daily' },
    { id: 'study', label: 'Skills & Study', icon: Brain, badge: 'Mind' },
    { id: 'fitness', label: 'Fitness & Looksmax', icon: Dumbbell, badge: 'Body' },
    { id: 'challenges', label: '21-Day Discipline', icon: Sunrise, badge: '21D' },
    { id: 'cashflow', label: 'Cash-Flow Engine', icon: Wallet, badge: 'Money' },
    { id: 'career', label: 'Career & Wealth', icon: TrendingUp, badge: 'Work' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col gap-3.5">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
            Training &amp; Personal Growth Engine
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Reduce brain fog, compress action-to-goal time, and level up Body, Mind, Cash-Flow &amp; Execution daily.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] w-full">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{t.label}</span>
                <span
                  className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded ${
                    isActive ? 'bg-white/20 text-[var(--accent-text)]' : 'bg-[var(--bg-surface)] text-[var(--text-tertiary)]'
                  }`}
                >
                  {t.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'habits' && <HabitsView />}
      {activeTab === 'study' && <FlashcardsStudyTab />}
      {activeTab === 'fitness' && <FitnessLooksmaxTab />}
      {activeTab === 'challenges' && <Challenges21DayTab />}
      {activeTab === 'cashflow' && <CashFlowEngine />}
      {activeTab === 'career' && <CareerWealthTab onOpenCashFlow={() => setActiveTab('cashflow')} />}
    </div>
  );
};
