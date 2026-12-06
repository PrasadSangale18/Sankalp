import { useState } from 'react';
import { ChevronDown, Bell, Clock, Target, Zap, Link2, Shield } from 'lucide-react';
import { Switch } from './ui/switch';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './ui/accordion';
import { useSound } from '../hooks/useSound';

export interface SettingEntry { id: string; label: string; description: string }

export const ESSENTIAL_SETTINGS: SettingEntry[] = [
  { id: 'notifications',    label: 'Reminders & Notifications', description: 'Daily focus prompts and task nudges' },
  { id: 'daily-briefing',   label: 'Morning Briefing',          description: 'Auto-open dashboard digest at start of day' },
  { id: 'focus-timer',      label: 'Focus Timer Sounds',        description: 'Audio cue when a Pomodoro session ends' },
  { id: 'task-target',      label: 'Daily Task Target',         description: 'Show streak when you hit your daily goal' },
  { id: 'auto-archive',     label: 'Auto-Archive Done Tasks',   description: 'Move completed tasks to archive after 7 days' },
];

export const ADVANCED_SETTINGS: SettingEntry[] = [
  { id: 'supabase-sync',    label: 'Cloud Sync (Supabase)',     description: 'Configure sync URL and credentials in the Sync section below' },
  { id: 'wiki-links',       label: 'Wiki-link Resolution',      description: 'Enable [[bracket]] linking between notes' },
  { id: 'export-format',    label: 'Export Format',             description: 'Default export format: JSON or Markdown' },
  { id: 'conflict-merge',   label: 'Conflict Merge Strategy',   description: 'Last-write-wins or manual resolution' },
  { id: 'privacy-mode',     label: 'Redact in Screenshots',     description: 'Blur sensitive fields when sharing screen' },
];

interface SettingRowProps { entry: SettingEntry; icon: React.ReactNode }
function SettingRow({ entry, icon }: SettingRowProps) {
  const { soundEnabled, toggleSound } = useSound();
  const storageKey = `sankalp_setting_${entry.id}`;
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === 'true';
    } catch {
      return false;
    }
  });

  const isFocusTimerSound = entry.id === 'focus-timer';
  const checked = isFocusTimerSound ? soundEnabled : on;
  const handleToggle = (next: boolean) => {
    if (isFocusTimerSound) {
      if (next !== soundEnabled) toggleSound();
    } else {
      setOn(next);
      try {
        localStorage.setItem(storageKey, String(next));
      } catch {}
    }
  };

  return (
    <div
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 0' }}
      role="group"
      aria-label={entry.label}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <span style={{ color: 'var(--accent-primary)', flexShrink: 0 }}>{icon}</span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>{entry.label}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: 1 }}>{entry.description}</div>
        </div>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={handleToggle}
        aria-label={entry.label}
        style={{ flexShrink: 0 }}
      />
    </div>
  );
}

const ESSENTIAL_ICONS = [
  <Bell key="bell" size={15} />,
  <Zap key="zap" size={15} />,
  <Clock key="clock" size={15} />,
  <Target key="target" size={15} />,
  <ChevronDown key="chevron" size={15} />,
];
const ADVANCED_ICONS = [
  <Shield key="shield-1" size={15} />,
  <Link2 key="link" size={15} />,
  <Zap key="zap-adv" size={15} />,
  <ChevronDown key="chevron-adv" size={15} />,
  <Shield key="shield-2" size={15} />,
];

export function SettingsPanel() {
  return (
    <div
      className="glass-panel"
      style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 0 }}
      aria-label="Quick Settings"
    >
      <div style={{ marginBottom: 12 }}>
        <div className="card-title" style={{ fontSize: 15 }}>Quick Settings</div>
        <div className="text-secondary" style={{ fontSize: 12, marginTop: 2 }}>Everyday preferences — most people need only these.</div>
      </div>

      {/* Essential settings — always visible */}
      <div role="list" aria-label="Essential settings">
        {ESSENTIAL_SETTINGS.map((s, i) => (
          <div key={s.id} role="listitem" style={{ borderBottom: i < ESSENTIAL_SETTINGS.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
            <SettingRow entry={s} icon={ESSENTIAL_ICONS[i]} />
          </div>
        ))}
      </div>

      {/* Advanced section — collapsed by default, opens below without shifting essentials */}
      <Accordion type="single" collapsible style={{ marginTop: 8 }}>
        <AccordionItem value="advanced" style={{ border: 'none' }}>
          <AccordionTrigger
            style={{ fontSize: 12.5, color: 'var(--text-secondary)', paddingTop: 10, paddingBottom: 0 }}
            aria-label="Advanced Options"
          >
            Advanced Options
          </AccordionTrigger>
          <AccordionContent>
            <div role="list" aria-label="Advanced settings">
              {ADVANCED_SETTINGS.map((s, i) => (
                <div key={s.id} role="listitem" style={{ borderBottom: i < ADVANCED_SETTINGS.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                  <SettingRow entry={s} icon={ADVANCED_ICONS[i]} />
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
