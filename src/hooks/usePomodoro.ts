import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { startAlarm, stopAlarm } from '../services/alarmAudio';
import {
  asyncStorageAdapter,
  type StorageAdapter,
} from '../services/storage';
import type {
  PomodoroPayload,
  PomodoroPhase,
  PomodoroSettings,
  PomodoroStats,
} from '../types/models';
import { todayDateKey } from '../utils/dateFormatter';
import {
  applyPhaseCompletion,
  computeNextPhase,
  createTodayStats,
  DEFAULT_POMODORO_SETTINGS,
  formatTimerSeconds,
  getPhaseDurationSeconds,
  sanitizeSettings,
} from '../utils/pomodoroLogic';

const STORAGE_KEY = 'pomodoro_v1';

export function usePomodoro(storage: StorageAdapter = asyncStorageAdapter) {
  const [settings, setSettings] = useState<PomodoroSettings>(
    DEFAULT_POMODORO_SETTINGS,
  );
  const [stats, setStats] = useState<PomodoroStats>(() => createTodayStats());
  const [phase, setPhase] = useState<PomodoroPhase>('focus');
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getPhaseDurationSeconds(DEFAULT_POMODORO_SETTINGS, 'focus'),
  );
  const [isRunning, setIsRunning] = useState(false);
  const [linkedNoteId, setLinkedNoteId] = useState<string | null>(null);
  const [isAlarmRinging, setIsAlarmRinging] = useState(false);
  const [ringingTitle, setRingingTitle] = useState<string | null>(null);
  const [ringingMessage, setRingingMessage] = useState<string | null>(null);

  const settingsRef = useRef(settings);
  const statsRef = useRef(stats);
  const phaseRef = useRef(phase);
  const linkedNoteIdRef = useRef(linkedNoteId);
  const isAlarmRingingRef = useRef(isAlarmRinging);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    linkedNoteIdRef.current = linkedNoteId;
  }, [linkedNoteId]);
  useEffect(() => {
    isAlarmRingingRef.current = isAlarmRinging;
  }, [isAlarmRinging]);

  const persist = useCallback(
    async (
      nextSettings: PomodoroSettings,
      nextStats: PomodoroStats,
      nextLinkedId: string | null,
    ) => {
      const payload: PomodoroPayload = {
        settings: nextSettings,
        stats: nextStats,
        linkedNoteId: nextLinkedId,
      };
      await storage.write(STORAGE_KEY, JSON.stringify(payload));
    },
    [storage],
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const raw = await storage.read(STORAGE_KEY);
      if (!active || !raw) return;
      try {
        const parsed = JSON.parse(raw) as Partial<PomodoroPayload>;
        const loadedSettings = sanitizeSettings(parsed.settings);
        const loadedStats =
          parsed.stats && parsed.stats.dateKey === todayDateKey()
            ? parsed.stats
            : createTodayStats();
        const loadedLinked =
          typeof parsed.linkedNoteId === 'string' && parsed.linkedNoteId.trim()
            ? parsed.linkedNoteId
            : null;

        settingsRef.current = loadedSettings;
        statsRef.current = loadedStats;
        linkedNoteIdRef.current = loadedLinked;

        setSettings(loadedSettings);
        setStats(loadedStats);
        setLinkedNoteId(loadedLinked);
        setRemainingSeconds(
          getPhaseDurationSeconds(loadedSettings, phaseRef.current),
        );
      } catch {
        // Gunakan nilai default jika JSON tidak valid.
      }
    })();

    return () => {
      active = false;
      void stopAlarm();
    };
  }, [storage]);

  const handlePhaseCompleted = useCallback(
    (finishedPhase: PomodoroPhase) => {
      const currentSettings = settingsRef.current;
      const result = applyPhaseCompletion(
        finishedPhase,
        statsRef.current,
        currentSettings,
      );

      phaseRef.current = result.nextPhase;
      statsRef.current = result.nextStats;

      setPhase(result.nextPhase);
      setStats(result.nextStats);
      setRemainingSeconds(result.nextRemainingSeconds);

      const shouldRing =
        currentSettings.alarmSoundEnabled || currentSettings.alarmVibrateEnabled;

      if (shouldRing) {
        setIsRunning(false);
        setIsAlarmRinging(true);
        setRingingTitle(result.ringingTitle);
        setRingingMessage(result.ringingMessage);
        void startAlarm({
          tone: currentSettings.alarmTone,
          customUri: currentSettings.customRingtoneUri,
          playSound: currentSettings.alarmSoundEnabled,
          vibrate: currentSettings.alarmVibrateEnabled,
        });
      } else {
        setIsRunning(currentSettings.autoStartNext);
      }

      void persist(currentSettings, result.nextStats, linkedNoteIdRef.current);
    },
    [persist],
  );

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev > 1) return prev - 1;
        // Jadwalkan completion di luar updater state agar bersih di React 19 StrictMode.
        setTimeout(() => handlePhaseCompleted(phaseRef.current), 0);
        return 0;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [handlePhaseCompleted, isRunning]);

  const stopRingingIfAny = useCallback(() => {
    if (!isAlarmRingingRef.current) return;
    isAlarmRingingRef.current = false;
    setIsAlarmRinging(false);
    setRingingTitle(null);
    setRingingMessage(null);
    void stopAlarm();
  }, []);

  const totalPhaseSeconds = useMemo(
    () => getPhaseDurationSeconds(settings, phase),
    [phase, settings],
  );

  const progress = useMemo(() => {
    if (totalPhaseSeconds <= 0) return 0;
    return Math.max(0, Math.min(1, 1 - remainingSeconds / totalPhaseSeconds));
  }, [remainingSeconds, totalPhaseSeconds]);

  const isMidSession = isRunning || remainingSeconds < totalPhaseSeconds;
  const formattedTime = useMemo(
    () => formatTimerSeconds(remainingSeconds),
    [remainingSeconds],
  );

  const start = useCallback(() => {
    stopRingingIfAny();
    setRemainingSeconds((prev) => (prev <= 0 ? totalPhaseSeconds : prev));
    setIsRunning(true);
  }, [stopRingingIfAny, totalPhaseSeconds]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const toggleStartPause = useCallback(() => {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    stopRingingIfAny();
    setIsRunning(false);
    setRemainingSeconds(getPhaseDurationSeconds(settingsRef.current, phaseRef.current));
  }, [stopRingingIfAny]);

  const selectPhase = useCallback(
    (nextPhase: PomodoroPhase) => {
      stopRingingIfAny();
      setIsRunning(false);
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
      setRemainingSeconds(
        getPhaseDurationSeconds(settingsRef.current, nextPhase),
      );
    },
    [stopRingingIfAny],
  );

  const skipPhase = useCallback(() => {
    stopRingingIfAny();
    setIsRunning(false);
    const nextPhase = computeNextPhase(
      phaseRef.current,
      statsRef.current.currentCycleCount,
      settingsRef.current.longBreakInterval,
      false,
    );
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
    setRemainingSeconds(
      getPhaseDurationSeconds(settingsRef.current, nextPhase),
    );
  }, [stopRingingIfAny]);

  const dismissAlarm = useCallback(
    (startNextPhase: boolean) => {
      stopRingingIfAny();
      if (startNextPhase || settingsRef.current.autoStartNext) {
        setIsRunning(true);
      }
    },
    [stopRingingIfAny],
  );

  const updateSettings = useCallback(
    (next: PomodoroSettings) => {
      const sanitized = sanitizeSettings(next);
      settingsRef.current = sanitized;
      setSettings(sanitized);
      if (!isRunning) {
        setRemainingSeconds(
          getPhaseDurationSeconds(sanitized, phaseRef.current),
        );
      }
      void persist(sanitized, statsRef.current, linkedNoteIdRef.current);
    },
    [isRunning, persist],
  );

  const linkNote = useCallback(
    (noteId: string | null) => {
      linkedNoteIdRef.current = noteId;
      setLinkedNoteId(noteId);
      void persist(settingsRef.current, statsRef.current, noteId);
    },
    [persist],
  );

  return {
    settings,
    stats,
    phase,
    remainingSeconds,
    totalPhaseSeconds,
    progress,
    isRunning,
    isMidSession,
    formattedTime,
    linkedNoteId,
    isAlarmRinging,
    ringingTitle,
    ringingMessage,
    start,
    pause,
    toggleStartPause,
    reset,
    selectPhase,
    skipPhase,
    dismissAlarm,
    updateSettings,
    linkNote,
  };
}
