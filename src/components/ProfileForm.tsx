import React, { useState } from 'react';
import { CheckCircle2, User as UserIcon, Check } from 'lucide-react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './ui/accordion';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Input } from './ui/input';

export interface ProfileData {
  name: string;
  email: string;
  avatarUrl?: string;
  role?: string;
  bio?: string;
  github?: string;
  twitter?: string;
  focusDuration?: number;
  dailyGoal?: number;
}

export interface ProfileFormProps {
  initialData?: Partial<ProfileData>;
  onSaveSection?: (section: string, data: Partial<ProfileData>) => void;
  className?: string;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({ initialData, onSaveSection, className = '' }) => {
  const [profile, setProfile] = useState<ProfileData>({
    name: initialData?.name || 'Prasad Sangale',
    email: initialData?.email || 'prasad@sankalp.internal',
    avatarUrl: initialData?.avatarUrl || '',
    role: initialData?.role || '',
    bio: initialData?.bio || '',
    github: initialData?.github || '',
    twitter: initialData?.twitter || '',
    focusDuration: initialData?.focusDuration || 25,
    dailyGoal: initialData?.dailyGoal || 5,
  });

  const [savedSections, setSavedSections] = useState<Record<string, boolean>>({
    essentials: Boolean(initialData?.name && initialData?.email),
    bio: Boolean(initialData?.bio || initialData?.role),
    social: Boolean(initialData?.github || initialData?.twitter),
    preferences: Boolean(initialData?.focusDuration || initialData?.dailyGoal),
  });

  const [openSection, setOpenSection] = useState<string>('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const saveSection = (section: string, updates: Partial<ProfileData>) => {
    setProfile(prev => ({ ...prev, ...updates }));
    const isFilled = Object.values(updates).some(val => val !== undefined && val !== '');
    setSavedSections(prev => ({ ...prev, [section]: isFilled }));
    onSaveSection?.(section, updates);
    setFeedback(`Saved ${section}!`);
    setTimeout(() => setFeedback(null), 2000);
  };

  const completedCount = ['essentials', 'bio', 'social', 'preferences'].filter(s => savedSections[s]).length;

  return (
    <div className={`p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-sm space-y-5 ${className}`}>
      {/* Header & Progress Indicator */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <UserIcon size={18} className="ui-icon-accent" />
          <h2 className="text-sm font-bold text-[var(--text-primary)]">Profile Settings</h2>
        </div>
        <div role="status" aria-live="polite" className="text-xs font-mono text-[var(--text-secondary)]">
          {completedCount}/4 completed
        </div>
      </div>

      {/* 1. ESSENTIALS (Always visible, completed in ~30 seconds) */}
      <section aria-labelledby="essentials-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="essentials-heading" className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--text-secondary)]">
            Essential Details
          </h3>
          {savedSections.essentials && (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-ink)]">
              <CheckCircle2 size={13} /> Completed
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:contents">
            <Avatar className="w-12 h-12 ring-2 ring-[var(--border-default)] shrink-0">
              <AvatarImage src={profile.avatarUrl} alt={profile.name} />
              <AvatarFallback className="font-bold text-sm bg-[var(--accent-primary)] text-[var(--accent-text)]">
                {profile.name
                  ? profile.name
                      .trim()
                      .split(/\s+/)
                      .map(part => part[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2)
                  : 'PS'}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-w-0 w-full">
            <Input
              aria-label="Full Name"
              placeholder="Full Name"
              value={profile.name}
              onChange={e => setProfile({ ...profile, name: e.target.value })}
              className="text-xs h-9 bg-[var(--bg-base)] border-[var(--border-default)] text-[var(--text-primary)] w-full min-w-0"
            />
            <Input
              aria-label="Email Address"
              type="email"
              placeholder="Email Address"
              value={profile.email}
              onChange={e => setProfile({ ...profile, email: e.target.value })}
              className="text-xs h-9 bg-[var(--bg-base)] border-[var(--border-default)] text-[var(--text-primary)] w-full min-w-0"
            />
          </div>
          <button
            type="button"
            onClick={() => saveSection('essentials', { name: profile.name, email: profile.email })}
            className="px-3 py-2 rounded-lg text-xs font-bold sankalp-btn-primary shrink-0 w-full sm:w-auto cursor-pointer"
          >
            Save
          </button>
        </div>
      </section>

      {/* 2. OPTIONAL SECTIONS (Progressive Disclosure - Collapsed by Default) */}
      <Accordion type="single" collapsible value={openSection} onValueChange={setOpenSection} className="w-full">
        {/* Section: Bio & Role */}
        <AccordionItem value="bio" className="border-[var(--border-subtle)]">
          <AccordionTrigger className="text-xs font-bold py-3 text-[var(--text-primary)] hover:no-underline">
            <div className="flex items-center gap-2">
              <span>Bio & Headline</span>
              {savedSections.bio && <CheckCircle2 size={13} className="text-[var(--accent-ink)]" aria-label="Bio completed" />}
            </div>
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pt-1">
            <Input
              aria-label="Professional Role"
              placeholder="e.g. Senior Product Architect"
              value={profile.role}
              onChange={e => setProfile({ ...profile, role: e.target.value })}
              className="text-xs h-9 bg-[var(--bg-base)] border-[var(--border-default)] text-[var(--text-primary)]"
            />
            <textarea
              aria-label="Personal Bio"
              rows={2}
              placeholder="Short bio or focus philosophy..."
              value={profile.bio}
              onChange={e => setProfile({ ...profile, bio: e.target.value })}
              className="w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-base)] p-2 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setOpenSection('')} className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]">
                Complete later
              </button>
              <button type="button" onClick={() => saveSection('bio', { role: profile.role, bio: profile.bio })} className="px-3 py-1.5 rounded-lg text-xs font-bold sankalp-btn-primary">
                Save Bio
              </button>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Section: Social Links */}
        <AccordionItem value="social" className="border-[var(--border-subtle)]">
          <AccordionTrigger className="text-xs font-bold py-3 text-[var(--text-primary)] hover:no-underline">
            <div className="flex items-center gap-2">
              <span>Social & Links</span>
              {savedSections.social && <CheckCircle2 size={13} className="text-[var(--accent-ink)]" aria-label="Social completed" />}
            </div>
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pt-1">
            <Input
              aria-label="GitHub Profile"
              placeholder="GitHub (e.g. github.com/username)"
              value={profile.github}
              onChange={e => setProfile({ ...profile, github: e.target.value })}
              className="text-xs h-9 bg-[var(--bg-base)] border-[var(--border-default)] text-[var(--text-primary)]"
            />
            <Input
              aria-label="Twitter or X Handle"
              placeholder="Twitter / X (e.g. @username)"
              value={profile.twitter}
              onChange={e => setProfile({ ...profile, twitter: e.target.value })}
              className="text-xs h-9 bg-[var(--bg-base)] border-[var(--border-default)] text-[var(--text-primary)]"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setOpenSection('')} className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]">
                Complete later
              </button>
              <button type="button" onClick={() => saveSection('social', { github: profile.github, twitter: profile.twitter })} className="px-3 py-1.5 rounded-lg text-xs font-bold sankalp-btn-primary">
                Save Links
              </button>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Section: Preferences */}
        <AccordionItem value="preferences" className="border-none">
          <AccordionTrigger className="text-xs font-bold py-3 text-[var(--text-primary)] hover:no-underline">
            <div className="flex items-center gap-2">
              <span>Preferences & Focus</span>
              {savedSections.preferences && <CheckCircle2 size={13} className="text-[var(--accent-ink)]" aria-label="Preferences completed" />}
            </div>
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-mono text-[var(--text-secondary)] uppercase block mb-1">Focus Session (min)</label>
                <Input
                  type="number"
                  aria-label="Focus Session Duration"
                  value={profile.focusDuration}
                  onChange={e => setProfile({ ...profile, focusDuration: Number(e.target.value) })}
                  className="text-xs h-9 bg-[var(--bg-base)] border-[var(--border-default)] text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[var(--text-secondary)] uppercase block mb-1">Daily Task Target</label>
                <Input
                  type="number"
                  aria-label="Daily Goal Target"
                  value={profile.dailyGoal}
                  onChange={e => setProfile({ ...profile, dailyGoal: Number(e.target.value) })}
                  className="text-xs h-9 bg-[var(--bg-base)] border-[var(--border-default)] text-[var(--text-primary)]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setOpenSection('')} className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]">
                Complete later
              </button>
              <button type="button" onClick={() => saveSection('preferences', { focusDuration: profile.focusDuration, dailyGoal: profile.dailyGoal })} className="px-3 py-1.5 rounded-lg text-xs font-bold sankalp-btn-primary">
                Save Preferences
              </button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Ephemeral Feedback Toast */}
      {feedback && (
        <div role="status" className="flex items-center gap-1.5 text-xs text-[var(--accent-ink)] font-bold animate-in fade-in">
          <Check size={14} />
          <span>{feedback}</span>
        </div>
      )}
    </div>
  );
};
