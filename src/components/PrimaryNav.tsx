import React, { useState } from 'react';
import { 
  CheckSquare, 
  Clock, 
  Flame, 
  BookOpen, 
  Compass, 
  ChevronDown, 
  Menu, 
  X,
  Layers,
  Cpu,
  BookMarked
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from './ui/dropdown-menu';
import { getSectionHref } from '../utils/navigationState';

export interface PrimaryNavProps {
  currentSection: string;
  onNavigate: (section: string) => void;
  className?: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

export const PRIMARY_GROUPS: { name: string; items: NavItem[] }[] = [
  {
    name: 'Execution',
    items: [
      { id: 'tasks', label: 'Dashboard', icon: CheckSquare },
      { id: 'focus', label: 'Focus', icon: Clock },
      { id: 'habits', label: 'Habits', icon: Flame },
    ],
  },
  {
    name: 'Knowledge',
    items: [
      { id: 'notes', label: 'Notes', icon: BookOpen },
      { id: 'mindmap', label: 'Mind Map', icon: Compass },
    ],
  },
];

export const MORE_ITEMS: NavItem[] = [
  { id: 'journal', label: 'Daily Journal', icon: BookMarked },
  { id: 'organizer', label: 'Smart Organizer', icon: Cpu },
  { id: 'architecture', label: 'Architecture', icon: Layers },
];

export const PrimaryNav: React.FC<PrimaryNavProps> = ({ currentSection, onNavigate, className = '' }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMoreActive = MORE_ITEMS.some((i) => i.id === currentSection);

  const getBtnClass = (isActive: boolean) =>
    `flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer select-none ${
      isActive
        ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold shadow-2xs'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
    }`;

  return (
    <nav aria-label="Primary Navigation" className={`relative ${className}`}>
      {/* Tablet / Compact Hamburger Toggle (md to xl) */}
      <div className="hidden md:flex xl:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Desktop Navigation (xl+): Max 5 primary items + 1 "More" menu = 6 top-level items */}
      <div className="hidden xl:flex items-center gap-0.5 p-0.5 rounded-xl ui-segmented">
        {PRIMARY_GROUPS.map((group, gIdx) => (
          <React.Fragment key={group.name}>
            {gIdx > 0 && <span className="w-px h-4 bg-[var(--border-default)] mx-0.5" aria-hidden="true" />}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              return (
                <a
                  key={item.id}
                  href={getSectionHref(item.id)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  className={getBtnClass(isActive)}
                  title={item.label}
                >
                  <Icon size={14} className={isActive ? 'text-current' : 'text-[var(--text-secondary)]'} aria-hidden="true" />
                  <span className="hidden 2xl:inline">{item.label}</span>
                </a>
              );
            })}
          </React.Fragment>
        ))}

        <span className="w-px h-4 bg-[var(--border-default)] mx-0.5" aria-hidden="true" />

        {/* Progressive Disclosure: More Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="More sections"
            aria-current={isMoreActive ? 'true' : undefined}
            className={`${getBtnClass(isMoreActive)} flex items-center gap-1`}
            title="More sections"
          >
            <Layers size={14} className="2xl:hidden opacity-70" />
            <span className="hidden 2xl:inline">More</span>
            <ChevronDown size={12} className="opacity-70" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 bg-[var(--popover)] border border-[var(--border-default)] shadow-lg p-1 rounded-xl z-50"
          >
            {MORE_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              return (
                <DropdownMenuItem
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer focus:bg-[var(--bg-surface-hover)] ${
                    isActive ? 'font-bold text-[var(--accent-ink)] bg-[var(--accent-bg)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon size={14} className={isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--text-tertiary)]'} />
                  <span>{item.label}</span>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Mobile Drawer / Dropdown Panel */}
      {mobileOpen && (
        <div className="xl:hidden absolute top-full left-0 mt-2 w-56 rounded-xl bg-[var(--popover)] border border-[var(--border-default)] shadow-xl p-2 z-50 flex flex-col gap-1">
          {PRIMARY_GROUPS.flatMap((g) => g.items).concat(MORE_ITEMS).map((item) => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <a
                key={item.id}
                href={getSectionHref(item.id)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-bold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>
      )}
    </nav>
  );
};
