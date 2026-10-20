export const FONT_URL = "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=IBM+Plex+Mono:wght@300;400;500;600&family=Outfit:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap";

// Prescribed Ergonomic Productivity Color System
export const CHARCOAL = '#101318';
export const BLUE_ACCENT = '#3978F6';
export const BLUE_HOVER = '#2563EB';
export const SUCCESS_GREEN = '#39845A';
export const FOREST_GREEN = '#2E7D5B';
export const SAGE_GREEN = '#A3B89B';
export const FRESH_GREEN = '#4CAF50';
export const PALE_GREEN = '#DCE5D8';

export const PILLARS = [
  { id: "physical",   name: "Physical",   subtitle: "The Foundation",       icon: "Flame",      color: "#00d97e", glow: "rgba(0,217,126,0.22)",  bg: "rgba(0,217,126,0.07)",  border: "rgba(0,217,126,0.22)"  },
  { id: "mental",     name: "Mental",     subtitle: "The Operating System", icon: "Brain",      color: "#4d9eff", glow: "rgba(77,158,255,0.22)",  bg: "rgba(77,158,255,0.07)", border: "rgba(77,158,255,0.22)" },
  { id: "relational", name: "Relational", subtitle: "The Support Structure", icon: "Heart",      color: "#ff4d7e", glow: "rgba(255,77,126,0.22)",  bg: "rgba(255,77,126,0.07)", border: "rgba(255,77,126,0.22)" },
  { id: "spiritual",  name: "Spiritual",  subtitle: "The Compass",           icon: "Star",       color: "#b57bff", glow: "rgba(181,123,255,0.22)", bg: "rgba(181,123,255,0.07)", border: "rgba(181,123,255,0.22)" },
  { id: "financial",  name: "Financial",  subtitle: "The Amplifier",         icon: "TrendingUp", color: "#06b6d4", glow: "rgba(6,182,212,0.22)",   bg: "rgba(6,182,212,0.07)",  border: "rgba(6,182,212,0.22)"  },
] as const;

export const QUADRANTS = [
  { id: "do",       name: "DO",       label: "Urgent & Important",         hint: "Tackle immediately", color: SUCCESS_GREEN, bg: "rgba(57,132,90,0.08)",  border: "rgba(57,132,90,0.25)"  },
  { id: "decide",   name: "DECIDE",   label: "Important, Not Urgent",      hint: "Schedule for later",  color: BLUE_ACCENT, bg: "rgba(57,120,246,0.08)", border: "rgba(57,120,246,0.25)" },
  { id: "delegate", name: "DELEGATE", label: "Urgent, Not Important",      hint: "Assign to others",    color: "#818CF8", bg: "rgba(129,140,248,0.08)", border: "rgba(129,140,248,0.25)" },
  { id: "delete",   name: "DELETE",   label: "Not Urgent & Not Important", hint: "Eliminate entirely",  color: "#FB7185", bg: "rgba(251,113,133,0.08)", border: "rgba(251,113,133,0.25)" },
] as const;

export const NOTE_COLORS = [
  { id: "default", bg: "rgba(255,255,255,0.03)", border: "rgba(255,255,255,0.08)", label: "Default" },
  { id: "green",   bg: "rgba(57,132,90,0.08)",  border: "rgba(57,132,90,0.25)",  label: "Sage / Forest" },
  { id: "blue",    bg: "rgba(57,120,246,0.08)",  border: "rgba(57,120,246,0.25)",  label: "Blue Accent" },
  { id: "purple",  bg: "rgba(181,123,255,0.08)", border: "rgba(181,123,255,0.25)", label: "Amethyst" },
  { id: "yellow",  bg: "rgba(99,102,241,0.08)",  border: "rgba(99,102,241,0.25)",  label: "Indigo"   },
  { id: "red",     bg: "rgba(255,77,126,0.08)",  border: "rgba(255,77,126,0.25)",  label: "Rose"    },
] as const;

export const NOTE_CATEGORIES = ["All", "Study", "Career", "Health", "Ideas", "Personal", "Finance", "Other"] as const;

export const TYPOGRAPHY = {
  fontSans: "'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontSerif: "'DM Serif Display', Georgia, serif",
  fontMono: "'IBM Plex Mono', 'JetBrains Mono', 'Geist Mono', ui-monospace, SFMono-Regular, monospace",
  scale: {
    pageTitle: { fontSize: '28px', fontWeight: 650, letterSpacing: '-0.025em', lineHeight: 1.2 },
    sectionHeading: { fontSize: '20px', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.3 },
    cardHeading: { fontSize: '15px', fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.4 },
    body: { fontSize: '14px', fontWeight: 400, letterSpacing: '-0.005em', lineHeight: 1.5 },
    secondary: { fontSize: '13px', fontWeight: 400, letterSpacing: '0em', lineHeight: 1.45 },
    label: { fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' as const },
    button: { fontSize: '13px', fontWeight: 550, letterSpacing: '-0.005em' },
    meta: { fontSize: '12px', fontWeight: 450, letterSpacing: '0em', fontFeatureSettings: "'tnum'" },
  }
} as const;

export const MINE_SHAFT = {
  50: '#f8fafc',
  100: '#f1f5f9',
  200: '#e2e8f0',
  300: '#cbd5e1',
  400: '#94a3b8',
  500: '#64748b',
  600: '#475569',
  700: '#334155',
  800: '#1e293b',
  900: '#0f172a',
  950: '#020617',
} as const;

export const PRIMARY_COLOR = MINE_SHAFT;

export const THEME = {
  colors: {
    bgBase: '#f8fafc',
    bgSubtle: '#ffffff',
    bgSurface: '#ffffff',
    bgSurfaceElevated: '#f8fafc',
    bgSurfaceHover: '#f1f5f9',
    borderSubtle: '#f1f5f9',
    borderDefault: '#e2e8f0',
    borderStrong: '#cbd5e1',
    borderFocus: BLUE_ACCENT,
    textPrimary: CHARCOAL,
    textSecondary: '#475569',
    textTertiary: '#64748b',
    textMuted: '#94a3b8',
    accentPrimary: BLUE_ACCENT,
    accentHover: BLUE_HOVER,
    accentBg: 'rgba(57,120,246,0.08)',
    accentBorder: 'rgba(57,120,246,0.25)',
  }
} as const;

export type PillarId = typeof PILLARS[number]["id"];
export type QuadrantId = typeof QUADRANTS[number]["id"];
export type NoteColorId = typeof NOTE_COLORS[number]["id"];
