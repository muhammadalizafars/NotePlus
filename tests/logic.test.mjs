import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  formatNoteTimestamp,
  todayDateKey,
} = require('../.test-dist/utils/dateFormatter.js');
const {
  addCustomCategory,
  createStarterNotes,
  deleteCustomCategory,
  filterAndSortNotes,
  renameCustomCategory,
} = require('../.test-dist/utils/noteLogic.js');
const {
  applyPhaseCompletion,
  computeNextPhase,
  createTodayStats,
  DEFAULT_POMODORO_SETTINGS,
  formatTimerSeconds,
  getActiveAlarmToneLabel,
  getPhaseDurationSeconds,
  sanitizeSettings,
} = require('../.test-dist/utils/pomodoroLogic.js');

test('dateFormatter formats Indonesian timestamps and date keys', () => {
  const now = new Date(2026, 11, 27, 10, 30, 0);
  assert.equal(todayDateKey(now), '2026-12-27');
  assert.equal(
    formatNoteTimestamp(new Date(2026, 11, 27, 10, 29, 30), now),
    'Baru saja',
  );
  assert.equal(
    formatNoteTimestamp(new Date(2026, 11, 27, 10, 15, 0), now),
    '15 mnt lalu',
  );
  assert.equal(
    formatNoteTimestamp(new Date(2026, 11, 27, 7, 5, 0), now),
    'Hari ini, 07:05',
  );
  assert.equal(
    formatNoteTimestamp(new Date(2026, 11, 26, 20, 0, 0), now),
    'Kemarin, 20:00',
  );
});

test('noteLogic handles custom categories add, rename, delete, and filtering', () => {
  const starter = createStarterNotes(new Date(2026, 11, 27, 10, 0, 0));
  assert.deepEqual(starter.categories, ['Umum', 'Kerja']);
  assert.equal(starter.notes[0].title, 'Selamat datang di Note+');

  const dup = addCustomCategory(starter.categories, 'kerja');
  assert.equal(dup.ok, false);
  const added = addCustomCategory(starter.categories, 'Skripsi');
  assert.equal(added.ok, true);
  assert.deepEqual(added.categories, ['Umum', 'Kerja', 'Skripsi']);

  const notesWithSkripsi = [
    ...starter.notes,
    {
      id: 'n3',
      title: 'Bab 1',
      content: 'Pendahuluan',
      category: 'Skripsi',
      color: 'hijau',
      isPinned: false,
      createdAt: new Date(2026, 11, 27, 9, 59, 0).toISOString(),
      updatedAt: new Date(2026, 11, 27, 9, 59, 0).toISOString(),
    },
  ];

  const onlySkripsi = filterAndSortNotes(notesWithSkripsi, {
    searchQuery: '',
    selectedCategory: 'Skripsi',
    pinnedOnly: false,
  });
  assert.equal(onlySkripsi.length, 1);
  assert.equal(onlySkripsi[0].title, 'Bab 1');

  const renamed = renameCustomCategory(
    added.categories,
    notesWithSkripsi,
    'Skripsi',
    'Skripsi',
    'Tugas Akhir',
  );
  assert.equal(renamed.ok, true);
  assert.equal(renamed.selectedCategory, 'Tugas Akhir');
  assert.equal(
    renamed.notes.find((n) => n.id === 'n3')?.category,
    'Tugas Akhir',
  );

  const deleted = deleteCustomCategory(
    renamed.categories,
    renamed.notes,
    renamed.selectedCategory,
    'Tugas Akhir',
  );
  assert.equal(deleted.selectedCategory, null);
  assert.equal(deleted.categories.includes('Tugas Akhir'), false);
  assert.equal(deleted.notes.find((n) => n.id === 'n3')?.category, '');
  assert.equal(deleted.notes.length, 3);
});

test('pomodoroLogic formats time, transitions phases, and handles long break cycle', () => {
  assert.equal(formatTimerSeconds(25 * 60), '25:00');
  assert.equal(formatTimerSeconds(59), '00:59');
  assert.equal(
    getPhaseDurationSeconds(DEFAULT_POMODORO_SETTINGS, 'shortBreak'),
    300,
  );
  assert.equal(computeNextPhase('focus', 1, 4, true), 'shortBreak');
  assert.equal(computeNextPhase('focus', 4, 4, true), 'longBreak');
  assert.equal(computeNextPhase('longBreak', 4, 4, false), 'focus');

  const now = new Date(2026, 11, 27, 10, 0, 0);
  const stats = {
    ...createTodayStats(now),
    completedSessions: 3,
    totalFocusMinutes: 75,
    currentCycleCount: 3,
  };
  const finished = applyPhaseCompletion(
    'focus',
    stats,
    DEFAULT_POMODORO_SETTINGS,
    now,
  );
  assert.equal(finished.nextPhase, 'longBreak');
  assert.equal(finished.nextStats.completedSessions, 4);
  assert.equal(finished.nextStats.totalFocusMinutes, 100);
  assert.equal(finished.ringingTitle, 'Sesi Fokus Selesai');

  const afterLong = applyPhaseCompletion(
    'longBreak',
    finished.nextStats,
    DEFAULT_POMODORO_SETTINGS,
    now,
  );
  assert.equal(afterLong.nextPhase, 'focus');
  assert.equal(afterLong.nextStats.currentCycleCount, 0);

  const sanitized = sanitizeSettings({
    focusMinutes: 999,
    alarmTone: 'classic',
    customRingtoneTitle: 'Morning Bell',
  });
  assert.equal(sanitized.focusMinutes, 60);
  assert.equal(getActiveAlarmToneLabel(sanitized), 'Morning Bell');
});
