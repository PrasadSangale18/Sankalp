import type { NoteColorId } from '../../types';

export interface NoteColorConfig {
  id: NoteColorId | 'default';
  label: string;
  dotColor: string;
  // Light mode styles
  bgLight: string;
  borderLight: string;
  headerLight: string;
  // Dark mode styles
  bgDark: string;
  borderDark: string;
  headerDark: string;
  accent: string;
}

export const NOTE_COLOR_PALETTES: Record<string, NoteColorConfig> = {
  default: {
    id: 'default',
    label: 'Default',
    dotColor: '#64748b',
    bgLight: 'var(--bg-surface)',
    borderLight: 'var(--border-default)',
    headerLight: 'var(--bg-surface)',
    bgDark: 'var(--bg-surface)',
    borderDark: 'var(--border-default)',
    headerDark: 'var(--bg-surface)',
    accent: 'var(--accent-primary)',
  },
  yellow: {
    id: 'yellow',
    label: 'Electric Indigo',
    dotColor: '#6366f1',
    bgLight: '#eef2ff',
    borderLight: '#c7d2fe',
    headerLight: '#e0e7ff',
    bgDark: 'rgba(99, 102, 241, 0.08)',
    borderDark: 'rgba(99, 102, 241, 0.28)',
    headerDark: 'rgba(99, 102, 241, 0.14)',
    accent: '#6366f1',
  },
  green: {
    id: 'green',
    label: 'Sage & Forest',
    dotColor: '#2E7D5B',
    bgLight: '#DCE5D8',
    borderLight: '#A3B89B',
    headerLight: '#cddbc8',
    bgDark: 'rgba(57, 132, 90, 0.12)',
    borderDark: 'rgba(163, 184, 155, 0.3)',
    headerDark: 'rgba(57, 132, 90, 0.2)',
    accent: '#2E7D5B',
  },
  blue: {
    id: 'blue',
    label: 'Blue Accent',
    dotColor: '#2E7D5B',
    bgLight: '#eff6ff',
    borderLight: '#bfdbfe',
    headerLight: '#dbeafe',
    bgDark: 'rgba(57, 120, 246, 0.12)',
    borderDark: 'rgba(57, 120, 246, 0.3)',
    headerDark: 'rgba(57, 120, 246, 0.2)',
    accent: '#2E7D5B',
  },
  purple: {
    id: 'purple',
    label: 'Lavender Amethyst',
    dotColor: '#a855f7',
    bgLight: '#faf5ff',
    borderLight: '#e9d5ff',
    headerLight: '#f3e8ff',
    bgDark: 'rgba(168, 85, 247, 0.08)',
    borderDark: 'rgba(168, 85, 247, 0.28)',
    headerDark: 'rgba(168, 85, 247, 0.14)',
    accent: '#a855f7',
  },
  red: {
    id: 'red',
    label: 'Coral Rose',
    dotColor: '#f43f5e',
    bgLight: '#fff1f2',
    borderLight: '#fecdd3',
    headerLight: '#ffe4e6',
    bgDark: 'rgba(244, 63, 94, 0.08)',
    borderDark: 'rgba(244, 63, 94, 0.28)',
    headerDark: 'rgba(244, 63, 94, 0.14)',
    accent: '#f43f5e',
  },
};

export function getNoteCardStyle(colorId?: string) {
  const palette = NOTE_COLOR_PALETTES[colorId || 'default'] || NOTE_COLOR_PALETTES.default;
  return {
    palette,
    // CSS that dynamically adapts based on data-theme="dark" vs "light"
    light: {
      background: palette.bgLight,
      borderColor: palette.borderLight,
      headerBg: palette.headerLight,
    },
    dark: {
      background: palette.bgDark,
      borderColor: palette.borderDark,
      headerBg: palette.headerDark,
    }
  };
}
