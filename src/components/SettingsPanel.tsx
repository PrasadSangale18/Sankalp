import { useState } from 'react';
import { Clock, Shield } from 'lucide-react';
import { Switch } from './ui/switch';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './ui/accordion';
import { useSound } from '../hooks/useSound';
import { useStore } from '../store';
import { syncState, setSyncPrivate } from '../utils/syncEngine';

export interface SettingEntry { id: string; label: string; description: string }

export const ESSENTIAL_SETTINGS: SettingEntry[] = [
  { id: 'focus-timer', label: 'Focus Timer Sounds', description: 'Audio cue when a Pomodoro session ends' },
];

export const ADVANCED_SETTINGS: SettingEntry[] = [
  { id: 'show-private', label: 'Show Private Items', description: 'Display items marked private in Dashboard, Notes, Tasks, and Search' },
  { id: 'sync-private', label: 'Sync Private Items to Cloud', description: 'Include private items in Supabase sync (off by default)' },
];

export function SettingsPanel() {
  const { soundEnabled, toggleSound } = useSound();
  const showPrivate = useStore((s) => s.showPrivate);
  const setShowPrivate = useStore((s) => s.setShowPrivate);
  const [syncPrivateEnabled, setSyncPrivateEnabled] = useState(() => syncState.syncPrivate);

  return (
    <div
      className="glass-panel"
      style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 0 }}
      aria-label="Quick Settings"
    >
      <div style={{ marginBottom: 12 }}>
        <div className="card-title" style={{ fontSize: 15 }}>Quick Settings</div>
        <div className="text-secondary" style={{ fontSize: 12, marginTop: 2 }}>Active audio &amp; privacy controls.</div>
      </div>

      <div role="list" aria-label="Essential settings">
        <div
          role="listitem"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 0' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <span style={{ color: 'var(--accent-primary)', flexShrink: 0 }}><Clock size={15} /></span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
                Focus Timer Sounds
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: 1 }}>
                Audio cue when a Pomodoro session ends
              </div>
            </div>
          </div>
          <Switch
            checked={soundEnabled}
            onCheckedChange={(next) => {
              if (next !== soundEnabled) toggleSound();
            }}
            aria-label="Focus Timer Sounds"
            style={{ flexShrink: 0 }}
          />
        </div>
      </div>

      <Accordion type="single" collapsible style={{ marginTop: 8 }}>
        <AccordionItem value="advanced" style={{ border: 'none' }}>
          <AccordionTrigger
            style={{ fontSize: 12.5, color: 'var(--text-secondary)', paddingTop: 10, paddingBottom: 0 }}
            aria-label="Privacy & Sync Controls"
          >
            Privacy &amp; Sync Controls
          </AccordionTrigger>
          <AccordionContent>
            <div role="list" aria-label="Advanced settings">
              <div
                role="listitem"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span style={{ color: 'var(--accent-primary)', flexShrink: 0 }}><Shield size={15} /></span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
                      Show Private Items
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: 1 }}>
                      Display items marked private in Dashboard, Notes, Tasks, and Search
                    </div>
                  </div>
                </div>
                <Switch
                  checked={showPrivate}
                  onCheckedChange={(next) => setShowPrivate(next)}
                  aria-label="Show Private Items"
                  style={{ flexShrink: 0 }}
                />
              </div>

              <div
                role="listitem"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 0' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span style={{ color: 'var(--accent-primary)', flexShrink: 0 }}><Shield size={15} /></span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
                      Sync Private Items to Cloud
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', lineHeight: 1.4, marginTop: 1 }}>
                      Include private items in Supabase sync (off by default)
                    </div>
                  </div>
                </div>
                <Switch
                  checked={syncPrivateEnabled}
                  onCheckedChange={(next) => {
                    setSyncPrivateEnabled(next);
                    setSyncPrivate(next);
                  }}
                  aria-label="Sync Private Items to Cloud"
                  style={{ flexShrink: 0 }}
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
