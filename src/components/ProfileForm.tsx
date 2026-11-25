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
    <div className={`p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/[0.08] shadow-sm space-y-5 ${className}`}>
      {/* Header & Progress Indicator */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <UserIcon size={18} className="text-emerald-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Profile Settings</h2>
        </div>
        <div role="status" aria-live="polite" className="text-xs font-mono text-slate-500 dark:text-slate-400">
          {completedCount}/4 completed
        </div>
      </div>

      {/* 1. ESSENTIALS (Always visible, completed in ~30 seconds) */}
      <section aria-labelledby="essentials-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="essentials-heading" className="text-xs font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
            Essential Details
          </h3>
          {savedSections.essentials && (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={13} /> Completed
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <Avatar className="w-12 h-12 ring-2 ring-slate-200 dark:ring-white/10 shrink-0">
            <AvatarImage src={profile.avatarUrl} alt={profile.name} />
            <AvatarFallback className="font-bold text-sm bg-slate-900 text-white dark:bg-white dark:text-slate-900">
              {profile.name ? profile.name.slice(0, 2).toUpperCase() : 'PS'}
            </AvatarFallback>
          </Avatar>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
            <Input
              aria-label="Full Name"
              placeholder="Full Name"
              value={profile.name}
              onChange={e => setProfile({ ...profile, name: e.target.value })}
              className="text-xs h-9"
            />
            <Input
              aria-label="Email Address"
              type="email"
              placeholder="Email Address"
              value={profile.email}
              onChange={e => setProfile({ ...profile, email: e.target.value })}
              className="text-xs h-9"
            />
          </div>
          <button
            type="button"
            onClick={() => saveSection('essentials', { name: profile.name, email: profile.email })}
            className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition-opacity shrink-0"
          >
            Save
          </button>
        </div>
      </section>

      {/* 2. OPTIONAL SECTIONS (Progressive Disclosure - Collapsed by Default) */}
      <Accordion type="single" collapsible value={openSection} onValueChange={setOpenSection} className="w-full">
        {/* Section: Bio & Role */}
        <AccordionItem value="bio" className="border-slate-100 dark:border-white/[0.06]">
          <AccordionTrigger className="text-xs font-bold py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <span>Bio & Headline</span>
              {savedSections.bio && <CheckCircle2 size={13} className="text-emerald-500" aria-label="Bio completed" />}
            </div>
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pt-1">
            <Input
              aria-label="Professional Role"
              placeholder="e.g. Senior Product Architect"
              value={profile.role}
              onChange={e => setProfile({ ...profile, role: e.target.value })}
              className="text-xs h-9"
            />
            <textarea
              aria-label="Personal Bio"
              rows={2}
              placeholder="Short bio or focus philosophy..."
              value={profile.bio}
              onChange={e => setProfile({ ...profile, bio: e.target.value })}
              className="w-full rounded-md border border-input bg-background p-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setOpenSection('')} className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">
                Complete later
              </button>
              <button type="button" onClick={() => saveSection('bio', { role: profile.role, bio: profile.bio })} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                Save Bio
              </button>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Section: Social Links */}
        <AccordionItem value="social" className="border-slate-100 dark:border-white/[0.06]">
          <AccordionTrigger className="text-xs font-bold py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <span>Social & Links</span>
              {savedSections.social && <CheckCircle2 size={13} className="text-emerald-500" aria-label="Social completed" />}
            </div>
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pt-1">
            <Input
              aria-label="GitHub Profile"
              placeholder="GitHub (e.g. github.com/username)"
              value={profile.github}
              onChange={e => setProfile({ ...profile, github: e.target.value })}
              className="text-xs h-9"
            />
            <Input
              aria-label="Twitter or X Handle"
              placeholder="Twitter / X (e.g. @username)"
              value={profile.twitter}
              onChange={e => setProfile({ ...profile, twitter: e.target.value })}
              className="text-xs h-9"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setOpenSection('')} className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">
                Complete later
              </button>
              <button type="button" onClick={() => saveSection('social', { github: profile.github, twitter: profile.twitter })} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                Save Links
              </button>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Section: Preferences */}
        <AccordionItem value="preferences" className="border-none">
          <AccordionTrigger className="text-xs font-bold py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <span>Preferences & Focus</span>
              {savedSections.preferences && <CheckCircle2 size={13} className="text-emerald-500" aria-label="Preferences completed" />}
            </div>
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Focus Session (min)</label>
                <Input
                  type="number"
                  aria-label="Focus Session Duration"
                  value={profile.focusDuration}
                  onChange={e => setProfile({ ...profile, focusDuration: Number(e.target.value) })}
                  className="text-xs h-9"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Daily Task Target</label>
                <Input
                  type="number"
                  aria-label="Daily Goal Target"
                  value={profile.dailyGoal}
                  onChange={e => setProfile({ ...profile, dailyGoal: Number(e.target.value) })}
                  className="text-xs h-9"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setOpenSection('')} className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white">
                Complete later
              </button>
              <button type="button" onClick={() => saveSection('preferences', { focusDuration: profile.focusDuration, dailyGoal: profile.dailyGoal })} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                Save Preferences
              </button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Ephemeral Feedback Toast */}
      {feedback && (
        <div role="status" className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold animate-in fade-in">
          <Check size={14} />
          <span>{feedback}</span>
        </div>
      )}
    </div>
  );
};
