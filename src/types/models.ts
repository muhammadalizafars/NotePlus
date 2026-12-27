export type NoteColorKey =
  | 'netral'
  | 'kuning'
  | 'hijau'
  | 'biru'
  | 'ungu'
  | 'merahMuda';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  color: NoteColorKey;
  isPinned: boolean;
  createdAt: string; // ISO-8601 string (ready for ASP.NET Core / SQL Server DateTimeOffset)
  updatedAt: string;
}

export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

export type AlarmToneKey = 'zen' | 'soft' | 'classic';

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartNext: boolean;
  alarmSoundEnabled: boolean;
  alarmVibrateEnabled: boolean;
  alarmTone: AlarmToneKey;
  customRingtoneUri: string | null;
  customRingtoneTitle: string | null;
}

export interface PomodoroStats {
  dateKey: string; // YYYY-MM-DD
  completedSessions: number;
  totalFocusMinutes: number;
  currentCycleCount: number;
}

export interface NotesPayload {
  initialized: boolean;
  categories: string[];
  notes: Note[];
}

export interface PomodoroPayload {
  settings: PomodoroSettings;
  stats: PomodoroStats;
  linkedNoteId: string | null;
}

export const NOTE_COLOR_ORDER: NoteColorKey[] = [
  'netral',
  'kuning',
  'hijau',
  'biru',
  'ungu',
  'merahMuda',
];

export const NOTE_COLOR_LABELS: Record<NoteColorKey, string> = {
  netral: 'Netral',
  kuning: 'Kuning',
  hijau: 'Hijau',
  biru: 'Biru',
  ungu: 'Ungu',
  merahMuda: 'Merah Muda',
};

export const ALARM_TONE_OPTIONS: Array<{ key: AlarmToneKey; label: string }> = [
  { key: 'zen', label: 'Lonceng Zen' },
  { key: 'soft', label: 'Chime Lembut' },
  { key: 'classic', label: 'Alarm Klasik' },
];

export const PHASE_META: Record<
  PomodoroPhase,
  { label: string; shortLabel: string; subtitle: string }
> = {
  focus: {
    label: 'Fokus',
    shortLabel: 'Fokus',
    subtitle: 'Tetap fokus tanpa distraksi',
  },
  shortBreak: {
    label: 'Istirahat',
    shortLabel: 'Istirahat',
    subtitle: 'Rehat sejenak, regangkan tubuh',
  },
  longBreak: {
    label: 'Istirahat Panjang',
    shortLabel: 'Panjang',
    subtitle: 'Isi ulang energi untuk siklus berikutnya',
  },
};
