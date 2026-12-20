export const FONT_URL = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap";

// Prescribed Ergonomic Productivity Nature-Inspired Green Color System
export const CHARCOAL = '#202820';
export const FOREST_GREEN = '#2E7D5B';
export const DEEP_FOREST_GREEN = '#205C43';
export const FRESH_GREEN = '#4CAF50';
export const SAGE_GREEN = '#A3B89B';
export const PALE_GREEN = '#DCE5D8';
export const SUCCESS_GREEN = '#39845A';
export const SUCCESS_GREEN_DARK = '#72C68B';

// Aliases for backward compatibility
export const BLUE_ACCENT = FOREST_GREEN;
export const BLUE_HOVER = DEEP_FOREST_GREEN;

export const PILLARS = [
  { id: "physical",   name: "Body",   subtitle: "Fitness, Looksmax & Vitality",   icon: "Flame",      color: "#00d97e", glow: "rgba(0,217,126,0.22)",  bg: "rgba(0,217,126,0.07)",  border: "rgba(0,217,126,0.22)"  },
  { id: "mental",     name: "Mind",   subtitle: "Deep Work, Study & Flashcards",  icon: "Brain",      color: "#4d9eff", glow: "rgba(77,158,255,0.22)",  bg: "rgba(77,158,255,0.07)", border: "rgba(77,158,255,0.22)" },
  { id: "relational", name: "Social",    subtitle: "Connection, Charisma & Network", icon: "Heart",      color: "#ff4d7e", glow: "rgba(255,77,126,0.22)",  bg: "rgba(255,77,126,0.07)", border: "rgba(255,77,126,0.22)" },
  { id: "financial",  name: "Money",     subtitle: "Skills, Leverage & Wealth",      icon: "TrendingUp", color: "#06b6d4", glow: "rgba(6,182,212,0.22)",   bg: "rgba(6,182,212,0.07)",  border: "rgba(6,182,212,0.22)"  },
  { id: "spiritual",  name: "Spiritual", subtitle: "Purpose, Stillness & Principles", icon: "Star",      color: "#b57bff", glow: "rgba(181,123,255,0.22)", bg: "rgba(181,123,255,0.07)", border: "rgba(181,123,255,0.22)" },
] as const;

export const QUADRANTS = [
  { id: "do",       name: "DO",       label: "Urgent & Important",         hint: "Tackle immediately", color: SUCCESS_GREEN, bg: "rgba(57,132,90,0.08)",  border: "rgba(57,132,90,0.25)"  },
  { id: "decide",   name: "DECIDE",   label: "Important, Not Urgent",      hint: "Schedule for later",  color: FOREST_GREEN, bg: "rgba(46,125,91,0.08)", border: "rgba(46,125,91,0.25)" },
  { id: "delegate", name: "DELEGATE", label: "Urgent, Not Important",      hint: "Assign to others",    color: "#6B9080", bg: "rgba(107,144,128,0.08)", border: "rgba(107,144,128,0.25)" },
  { id: "delete",   name: "DELETE",   label: "Not Urgent & Not Important", hint: "Eliminate entirely",  color: "#E07A5F", bg: "rgba(224,122,95,0.08)", border: "rgba(224,122,95,0.25)" },
] as const;

export const NOTE_COLORS = [
  { id: "default", bg: "rgba(255,255,255,0.03)", border: "rgba(255,255,255,0.08)", label: "Default" },
  { id: "green",   bg: "rgba(57,132,90,0.08)",  border: "rgba(57,132,90,0.25)",  label: "Sage / Forest" },
  { id: "blue",    bg: "rgba(46,125,91,0.08)",   border: "rgba(46,125,91,0.25)",   label: "Forest Green" },
  { id: "purple",  bg: "rgba(163,184,155,0.12)", border: "rgba(163,184,155,0.3)", label: "Sage" },
  { id: "yellow",  bg: "rgba(76,175,80,0.08)",   border: "rgba(76,175,80,0.25)",   label: "Fresh Green" },
  { id: "red",     bg: "rgba(255,77,126,0.08)",  border: "rgba(255,77,126,0.25)",  label: "Rose"    },
] as const;

export const NOTE_CATEGORIES = ["All", "Study", "Career", "Health", "Ideas", "Personal", "Finance", "Other"] as const;

export const TYPOGRAPHY = {
  fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  fontSerif: "'Inter', Georgia, serif",
  fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  scale: {
    pageTitle: { fontSize: '28px', fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.2 },
    sectionHeading: { fontSize: '21px', fontWeight: 650, letterSpacing: '-0.02em', lineHeight: 1.3 },
    cardHeading: { fontSize: '16px', fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.35 },
    body: { fontSize: '15px', fontWeight: 400, letterSpacing: '-0.005em', lineHeight: 1.55 },
    secondary: { fontSize: '13.5px', fontWeight: 400, letterSpacing: '0em', lineHeight: 1.45 },
    label: { fontSize: '12px', fontWeight: 500, letterSpacing: '0.03em', textTransform: 'uppercase' as const },
    button: { fontSize: '13.5px', fontWeight: 600, letterSpacing: '-0.005em' },
    metric: { fontSize: '30px', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.1, fontFeatureSettings: "'tnum'" },
    meta: { fontSize: '11.5px', fontWeight: 450, letterSpacing: '0em', fontFeatureSettings: "'tnum'" },
  }
} as const;

export const MINE_SHAFT = {
  50: '#F7F9F6',
  100: '#EAF2E8',
  200: '#DCE5D8',
  300: '#A3B89B',
  400: '#667166',
  500: '#2E7D5B',
  600: '#205C43',
  700: '#202820',
  800: '#181F19',
  900: '#101510',
  950: '#0A0E0A',
} as const;

export const PRIMARY_COLOR = MINE_SHAFT;

export const THEME = {
  colors: {
    bgBase: '#F7F9F6',
    bgSubtle: '#FFFFFF',
    bgSurface: '#FFFFFF',
    bgSurfaceElevated: '#EAF2E8',
    bgSurfaceHover: '#DCE5D8',
    borderSubtle: '#EDF2EC',
    borderDefault: '#E1E8DF',
    borderStrong: '#A3B89B',
    borderFocus: FOREST_GREEN,
    textPrimary: '#202820',
    textSecondary: '#667166',
    textTertiary: '#8A9789',
    textMuted: '#A5B0A3',
    accentPrimary: FOREST_GREEN,
    accentHover: DEEP_FOREST_GREEN,
    accentBg: '#EAF2E8',
    accentBorder: '#A3B89B',
  },
  dark: {
    bgBase: '#101510',
    bgSurface: '#181F19',
    bgSurfaceElevated: '#202A21',
    bgSurfaceHover: '#243528',
    borderSubtle: '#243024',
    borderDefault: '#303B30',
    borderStrong: '#425242',
    borderFocus: SUCCESS_GREEN,
    textPrimary: '#F1F5EF',
    textSecondary: '#A5B0A3',
    textTertiary: '#7D8B7B',
    textMuted: '#586557',
    accentPrimary: SUCCESS_GREEN,
    accentHover: FRESH_GREEN,
    accentBg: '#243528',
    accentBorder: '#3A5540',
    progress: SUCCESS_GREEN_DARK,
  }
} as const;

export type PillarId = typeof PILLARS[number]["id"];
export type QuadrantId = typeof QUADRANTS[number]["id"];
export type NoteColorId = typeof NOTE_COLORS[number]["id"];
