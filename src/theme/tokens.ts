import type { ColorSchemeName } from 'react-native';
import type { NoteColorKey, PomodoroPhase } from '../types/models';

export const Spacing = {
  s4: 4,
  s8: 8,
  s12: 12,
  s16: 16,
  s20: 20,
  s24: 24,
  s32: 32,
} as const;

export const Radius = {
  r12: 12,
  r16: 16,
  r20: 20,
  r24: 24,
  pill: 999,
} as const;

export const NOTE_SWATCH_COLORS: Record<NoteColorKey, string> = {
  netral: '#E0DDD6',
  kuning: '#F2C94C',
  hijau: '#52B788',
  biru: '#5C9CE6',
  ungu: '#9B72CF',
  merahMuda: '#E57A9B',
};

export interface ZenTheme {
  isDark: boolean;
  surface: string;
  card: string;
  container: string;
  border: string;
  text: string;
  muted: string;
  overlay: string;
  danger: string;
  primary: string;
  phaseColors: Record<PomodoroPhase, string>;
  noteSurfaces: Record<NoteColorKey, string>;
}

const LIGHT_THEME: ZenTheme = {
  isDark: false,
  surface: '#F8F7F4',
  card: '#FFFFFF',
  container: '#F0EEE9',
  border: '#E9E6DF',
  text: '#1A1918',
  muted: '#78756E',
  overlay: 'rgba(26, 25, 24, 0.56)',
  danger: '#C44D3A',
  primary: '#C95B3C',
  phaseColors: {
    focus: '#C95B3C',
    shortBreak: '#3A8E7E',
    longBreak: '#4E7496',
  },
  noteSurfaces: {
    netral: '#FFFFFF',
    kuning: '#FCF8EC',
    hijau: '#F1F8F5',
    biru: '#F1F5FA',
    ungu: '#F6F3FA',
    merahMuda: '#FAF1F4',
  },
};

const DARK_THEME: ZenTheme = {
  isDark: true,
  surface: '#101215',
  card: '#16191E',
  container: '#1E222A',
  border: '#252A34',
  text: '#F0EFEA',
  muted: '#8E939E',
  overlay: 'rgba(0, 0, 0, 0.68)',
  danger: '#D86755',
  primary: '#D46B4C',
  phaseColors: {
    focus: '#D46B4C',
    shortBreak: '#4AA896',
    longBreak: '#6590B5',
  },
  noteSurfaces: {
    netral: '#16191E',
    kuning: '#232018',
    hijau: '#16221F',
    biru: '#171F29',
    ungu: '#1F1B29',
    merahMuda: '#261A20',
  },
};

export function getZenTheme(
  scheme: ColorSchemeName | null | undefined,
): ZenTheme {
  return scheme === 'dark' ? DARK_THEME : LIGHT_THEME;
}

export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}
