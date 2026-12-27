import type {
  AlarmToneKey,
  PomodoroPhase,
  PomodoroSettings,
  PomodoroStats,
} from '../types/models';
import { todayDateKey } from './dateFormatter';

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartNext: false,
  alarmSoundEnabled: true,
  alarmVibrateEnabled: true,
  alarmTone: 'zen',
  customRingtoneUri: null,
  customRingtoneTitle: null,
};

export function createTodayStats(nowInput?: Date): PomodoroStats {
  return {
    dateKey: todayDateKey(nowInput),
    completedSessions: 0,
    totalFocusMinutes: 0,
    currentCycleCount: 0,
  };
}

export function getPhaseDurationSeconds(
  settings: PomodoroSettings,
  phase: PomodoroPhase,
): number {
  switch (phase) {
    case 'focus':
      return settings.focusMinutes * 60;
    case 'shortBreak':
      return settings.shortBreakMinutes * 60;
    case 'longBreak':
      return settings.longBreakMinutes * 60;
  }
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function getActiveAlarmToneLabel(settings: PomodoroSettings): string {
  const custom = settings.customRingtoneTitle?.trim();
  if (custom) return custom;
  const map: Record<AlarmToneKey, string> = {
    zen: 'Lonceng Zen',
    soft: 'Chime Lembut',
    classic: 'Alarm Klasik',
  };
  return map[settings.alarmTone];
}

export function computeNextPhase(
  current: PomodoroPhase,
  currentCycleCount: number,
  longBreakInterval: number,
  completedFocus: boolean,
): PomodoroPhase {
  if (current === 'focus') {
    if (completedFocus && currentCycleCount >= longBreakInterval) {
      return 'longBreak';
    }
    return 'shortBreak';
  }
  return 'focus';
}

export function applyPhaseCompletion(
  finishedPhase: PomodoroPhase,
  stats: PomodoroStats,
  settings: PomodoroSettings,
  nowInput?: Date,
): {
  nextPhase: PomodoroPhase;
  nextStats: PomodoroStats;
  nextRemainingSeconds: number;
  ringingTitle: string;
  ringingMessage: string;
} {
  const today = todayDateKey(nowInput);
  const baseStats =
    stats.dateKey === today ? stats : createTodayStats(nowInput);

  if (finishedPhase === 'focus') {
    const newCycle = baseStats.currentCycleCount + 1;
    const nextStats: PomodoroStats = {
      ...baseStats,
      completedSessions: baseStats.completedSessions + 1,
      totalFocusMinutes: baseStats.totalFocusMinutes + settings.focusMinutes,
      currentCycleCount: newCycle,
    };
    const nextPhase = computeNextPhase(
      finishedPhase,
      newCycle,
      settings.longBreakInterval,
      true,
    );
    return {
      nextPhase,
      nextStats,
      nextRemainingSeconds: getPhaseDurationSeconds(settings, nextPhase),
      ringingTitle: 'Sesi Fokus Selesai',
      ringingMessage:
        nextPhase === 'longBreak'
          ? 'Hebat! Saatnya istirahat panjang.'
          : 'Kerja bagus! Waktunya istirahat sejenak.',
    };
  }

  const nextStats: PomodoroStats =
    finishedPhase === 'longBreak'
      ? { ...baseStats, currentCycleCount: 0 }
      : baseStats;

  return {
    nextPhase: 'focus',
    nextStats,
    nextRemainingSeconds: getPhaseDurationSeconds(settings, 'focus'),
    ringingTitle: 'Istirahat Selesai',
    ringingMessage: 'Siap kembali ke sesi fokus berikutnya?',
  };
}

export function sanitizeSettings(
  raw: Partial<PomodoroSettings> | null | undefined,
): PomodoroSettings {
  if (!raw) return DEFAULT_POMODORO_SETTINGS;
  const clamp = (value: unknown, min: number, max: number, fallback: number) =>
    typeof value === 'number' && Number.isFinite(value)
      ? Math.max(min, Math.min(max, Math.round(value)))
      : fallback;

  const tone: AlarmToneKey =
    raw.alarmTone === 'soft' || raw.alarmTone === 'classic'
      ? raw.alarmTone
      : 'zen';

  return {
    focusMinutes: clamp(raw.focusMinutes, 1, 60, 25),
    shortBreakMinutes: clamp(raw.shortBreakMinutes, 1, 30, 5),
    longBreakMinutes: clamp(raw.longBreakMinutes, 5, 45, 15),
    longBreakInterval: clamp(raw.longBreakInterval, 2, 6, 4),
    autoStartNext: Boolean(raw.autoStartNext),
    alarmSoundEnabled: raw.alarmSoundEnabled ?? true,
    alarmVibrateEnabled: raw.alarmVibrateEnabled ?? true,
    alarmTone: tone,
    customRingtoneUri:
      typeof raw.customRingtoneUri === 'string' && raw.customRingtoneUri.trim()
        ? raw.customRingtoneUri
        : null,
    customRingtoneTitle:
      typeof raw.customRingtoneTitle === 'string' &&
      raw.customRingtoneTitle.trim()
        ? raw.customRingtoneTitle
        : null,
  };
}
