export type ThemeMode = 'green-dark' | 'full-dark' | 'light';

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
    name: 'Full Dark (OLED Pitch Black)',
    shortName: 'Full Dark',
    icon: '🖤',
    description: 'Pure 0-IRE OLED dark mode with pitch black canvas, specular borders & indigo accents',
    accentColor: '#6366F1',
    canvasBg: '#000000',
    cardBg: '#090B0E',
  },
  {
    id: 'light',
    name: 'Full Light (Porcelain Daylight)',
    shortName: 'Full Light',
    icon: '☀️',
    description: 'Crisp porcelain daylight canvas with high-contrast executive typography & slate cards',
    accentColor: '#4F46E5',
    canvasBg: '#F8FAFC',
    cardBg: '#FFFFFF',
  },
];
