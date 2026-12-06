export type ThemeMode = 'green-dark' | 'full-dark' | 'light';

/** The only theme preference key written by the application. */
export const SANKALP_THEME_STORAGE_KEY = 'sankalp_theme_mode_v1';

/** Read-only migration sources from earlier theme implementations. */
export const LEGACY_THEME_STORAGE_KEYS = [
  'lifeos_user_theme',
  'lifeos_theme_mode',
  'lifeos_theme',
] as const;

/** Normalizes historic values and safely defaults malformed storage values. */
export function normalizeThemeMode(raw: unknown): ThemeMode {
  if (raw === 'light') return 'light';
  if (raw === 'full-dark' || raw === 'oled-dark') return 'full-dark';
  return 'green-dark';
}

export interface ThemeConfig {
  id: ThemeMode;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  accentColor: string;
  canvasBg: string;
  cardBg: string;
}

export const THEME_MODES: ThemeConfig[] = [
  {
    id: 'green-dark',
    name: 'Green Dark (Forest Slate)',
    shortName: 'Green Dark',
    icon: '🌲',
    description: 'Sankalp signature executive nature forest slate with calming emerald radiance',
    accentColor: '#2E7D5B',
    canvasBg: '#101510',
    cardBg: '#181F19',
  },
  {
    id: 'full-dark',
    name: 'Full Dark (Charcoal Graphite)',
    shortName: 'Full Dark',
    icon: '🌑',
    description: 'Notion & Google Keep inspired neutral charcoal and graphite surfaces for comfortable focus',
    accentColor: '#337A5B',
    canvasBg: '#202124',
    cardBg: '#292A2D',
  },
  {
    id: 'light',
    name: 'Full Light (Porcelain Daylight)',
    shortName: 'Full Light',
    icon: '☀️',
    description: 'Crisp porcelain daylight canvas with high-contrast executive typography & slate cards',
    accentColor: '#0F172A',
    canvasBg: '#F8FAFC',
    cardBg: '#FFFFFF',
  },
];
