import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PomodoroRing } from '../components/PomodoroRing';
import { Radius, Spacing, withAlpha, type ZenTheme } from '../theme/tokens';
import {
  PHASE_META,
  type Note,
  type PomodoroPhase,
  type PomodoroSettings,
  type PomodoroStats,
} from '../types/models';

const PHASES: PomodoroPhase[] = ['focus', 'shortBreak', 'longBreak'];

interface PomodoroScreenProps {
  theme: ZenTheme;
  phase: PomodoroPhase;
  settings: PomodoroSettings;
  stats: PomodoroStats;
  progress: number;
  formattedTime: string;
  isRunning: boolean;
  isZenMode: boolean;
  linkedNote: Note | null;
  allNotes: Note[];
  onSelectPhase: (phase: PomodoroPhase) => void;
  onToggleStartPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  onLinkNote: (noteId: string | null) => void;
  onOpenNote: (note: Note) => void;
}

export function PomodoroScreen({
  theme,
  phase,
  settings,
  stats,
  progress,
  formattedTime,
  isRunning,
  isZenMode,
  linkedNote,
  allNotes,
  onSelectPhase,
  onToggleStartPause,
  onReset,
  onSkip,
  onLinkNote,
  onOpenNote,
}: PomodoroScreenProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const accent = theme.phaseColors[phase];
  const cycleDisplay = Math.min(
    stats.currentCycleCount,
    settings.longBreakInterval,
  );

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.content,
        isZenMode && styles.contentZen,
      ]}
      showsVerticalScrollIndicator={false}
    >
      {!isZenMode ? (
        <View style={styles.phaseTabs}>
          {PHASES.map((p) => {
            const selected = p === phase;
            const pAccent = theme.phaseColors[p];
            return (
              <Pressable
                key={p}
                onPress={() => onSelectPhase(p)}
                style={[
                  styles.phaseTab,
                  selected && {
                    backgroundColor: withAlpha(
                      pAccent,
                      theme.isDark ? 0.2 : 0.12,
                    ),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.phaseTabText,
                    {
                      color: selected ? pAccent : theme.muted,
                      fontWeight: selected ? '600' : '500',
                    },
                  ]}
                >
                  {PHASE_META[p].shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {!isZenMode || linkedNote ? (
        <View style={styles.intentionWrap}>
          {linkedNote ? (
            <View style={styles.linkedRow}>
              <Pressable
                onPress={() => onOpenNote(linkedNote)}
                style={styles.linkedMain}
              >
                <View style={[styles.linkedDot, { backgroundColor: accent }]} />
                <Text
                  numberOfLines={1}
                  style={[styles.linkedTitle, { color: theme.text }]}
                >
                  {linkedNote.title || 'Tanpa judul'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setPickerOpen(true)}
                accessibilityLabel="Ganti target catatan"
                style={styles.linkedAction}
              >
                <MaterialIcons
                  name="swap-horiz"
                  size={17}
                  color={theme.muted}
                />
              </Pressable>
              <Pressable
                onPress={() => onLinkNote(null)}
                accessibilityLabel="Lepas catatan"
                style={styles.linkedAction}
              >
                <MaterialIcons name="close" size={17} color={theme.muted} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={({ pressed }) => [
                styles.chooseBtn,
                { opacity: pressed ? 0.65 : 1 },
              ]}
            >
              <MaterialIcons name="add" size={16} color={theme.muted} />
              <Text style={[styles.chooseText, { color: theme.muted }]}>
                Pilih catatan fokus
              </Text>
            </Pressable>
          )}
        </View>
      ) : null}

      <View style={[styles.ringWrap, isZenMode && styles.ringWrapZen]}>
        <PomodoroRing
          theme={theme}
          phase={phase}
          progress={progress}
          formattedTime={formattedTime}
          completedInCycle={cycleDisplay}
          cycleLength={settings.longBreakInterval}
          size={isZenMode ? 276 : 238}
          isRunning={isRunning}
        />
      </View>

      <Text style={[styles.subtitle, { color: theme.muted }]}>
        {PHASE_META[phase].subtitle}
      </Text>

      <View style={styles.controlsRow}>
        <Pressable
          onPress={onReset}
          accessibilityLabel="Reset timer"
          style={({ pressed }) => [
            styles.ghostBtn,
            { opacity: pressed ? 0.45 : isRunning ? 0.55 : 1 },
          ]}
        >
          <MaterialIcons name="refresh" size={23} color={theme.muted} />
        </Pressable>

        <Pressable
          onPress={onToggleStartPause}
          style={({ pressed }) => [
            styles.primaryBtn,
            {
              backgroundColor: accent,
              opacity: pressed ? 0.86 : 1,
            },
          ]}
        >
          <MaterialIcons
            name={isRunning ? 'pause' : 'play-arrow'}
            size={24}
            color="#FFFFFF"
          />
          <Text style={styles.primaryLabel}>
            {isRunning ? 'Jeda' : 'Mulai'}
          </Text>
        </Pressable>

        {!isZenMode ? (
          <Pressable
            onPress={onSkip}
            accessibilityLabel="Lewati fase"
            style={({ pressed }) => [
              styles.ghostBtn,
              { opacity: pressed ? 0.45 : isRunning ? 0.55 : 1 },
            ]}
          >
            <MaterialIcons name="skip-next" size={24} color={theme.muted} />
          </Pressable>
        ) : (
          <View style={styles.ghostBtn} />
        )}
      </View>

      {!isZenMode ? (
        <Text style={[styles.summaryLine, { color: theme.muted }]}>
          {stats.completedSessions} sesi · {stats.totalFocusMinutes} mnt fokus ·
          Siklus {cycleDisplay}/{settings.longBreakInterval}
        </Text>
      ) : null}

      {/* Modal Pilih Catatan Fokus */}
      <Modal
        visible={pickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerOpen(false)}
      >
        <View style={[styles.sheetBackdrop, { backgroundColor: theme.overlay }]}>
          <Pressable
            style={styles.sheetDismiss}
            onPress={() => setPickerOpen(false)}
          />
          <View
            style={[
              styles.sheet,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
            <Text style={[styles.sheetTitle, { color: theme.text }]}>
              Pilih Catatan Fokus
            </Text>
            <ScrollView style={styles.sheetList}>
              {allNotes.length === 0 ? (
                <Text style={[styles.emptyText, { color: theme.muted }]}>
                  Belum ada catatan. Buat catatan di tab Catatan terlebih dahulu.
                </Text>
              ) : (
                allNotes.map((note) => {
                  const selected = linkedNote?.id === note.id;
                  return (
                    <Pressable
                      key={note.id}
                      onPress={() => {
                        onLinkNote(note.id);
                        setPickerOpen(false);
                      }}
                      style={[
                        styles.noteOption,
                        {
                          backgroundColor: theme.noteSurfaces[note.color],
                          borderColor: selected ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <View style={styles.noteOptionText}>
                        <Text
                          numberOfLines={1}
                          style={[styles.noteOptionTitle, { color: theme.text }]}
                        >
                          {note.title || 'Tanpa judul'}
                        </Text>
                        {note.category ? (
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.noteOptionSub,
                              { color: theme.muted },
                            ]}
                          >
                            {note.category}
                          </Text>
                        ) : null}
                      </View>
                      {selected ? (
                        <MaterialIcons
                          name="check-circle"
                          size={20}
                          color={theme.primary}
                        />
                      ) : null}
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.s24,
    paddingTop: Spacing.s8,
    paddingBottom: Spacing.s24,
  },
  contentZen: {
    paddingTop: Spacing.s24,
  },
  phaseTabs: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s4,
    marginBottom: Spacing.s12,
  },
  phaseTab: {
    height: 40,
    paddingHorizontal: Spacing.s16,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseTabText: {
    fontSize: 14,
  },
  intentionWrap: {
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s16,
  },
  chooseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.s12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  chooseText: {
    fontSize: 14,
    fontWeight: '500',
  },
  linkedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 320,
    paddingLeft: Spacing.s12,
  },
  linkedMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s8,
    flexShrink: 1,
    paddingVertical: 6,
  },
  linkedDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  linkedTitle: {
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
  },
  linkedAction: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringWrap: {
    marginVertical: Spacing.s8,
  },
  ringWrapZen: {
    marginVertical: Spacing.s20,
  },
  subtitle: {
    fontSize: 13,
    marginTop: Spacing.s12,
    marginBottom: Spacing.s24,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s16,
  },
  ghostBtn: {
    width: 48,
    height: 48,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    height: 52,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.s32,
    gap: 6,
  },
  primaryLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  summaryLine: {
    marginTop: Spacing.s24,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetDismiss: {
    flex: 1,
  },
  sheet: {
    maxHeight: '65%',
    borderTopLeftRadius: Radius.r24,
    borderTopRightRadius: Radius.r24,
    borderTopWidth: 1,
    paddingTop: Spacing.s8,
    paddingHorizontal: Spacing.s16,
    paddingBottom: Spacing.s24,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: Spacing.s12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.s12,
    paddingHorizontal: Spacing.s4,
  },
  sheetList: {
    flexGrow: 0,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: Spacing.s24,
  },
  noteOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.r16,
    borderWidth: 1,
    paddingHorizontal: Spacing.s16,
    paddingVertical: Spacing.s12,
    marginBottom: Spacing.s8,
  },
  noteOptionText: {
    flex: 1,
    paddingRight: Spacing.s8,
  },
  noteOptionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  noteOptionSub: {
    fontSize: 12,
    marginTop: 2,
  },
});
