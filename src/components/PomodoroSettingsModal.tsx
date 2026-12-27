import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {
  pickCustomRingtone,
  startAlarm,
  stopAlarm,
} from '../services/alarmAudio';
import { Radius, Spacing, withAlpha, type ZenTheme } from '../theme/tokens';
import {
  ALARM_TONE_OPTIONS,
  type PomodoroSettings,
} from '../types/models';
import { DEFAULT_POMODORO_SETTINGS } from '../utils/pomodoroLogic';

interface PomodoroSettingsModalProps {
  visible: boolean;
  theme: ZenTheme;
  settings: PomodoroSettings;
  onClose: () => void;
  onSave: (next: PomodoroSettings) => void;
}

export function PomodoroSettingsModal({
  visible,
  theme,
  settings,
  onClose,
  onSave,
}: PomodoroSettingsModalProps) {
  const [draft, setDraft] = useState<PomodoroSettings>(settings);
  const [isPreviewing, setIsPreviewing] = useState(false);

  useEffect(() => {
    if (visible) {
      setDraft(settings);
      setIsPreviewing(false);
    } else {
      void stopAlarm();
      setIsPreviewing(false);
    }
  }, [settings, visible]);

  const stopPreviewIfNeeded = async () => {
    if (isPreviewing) {
      await stopAlarm();
      setIsPreviewing(false);
    }
  };

  const handleClose = async () => {
    await stopPreviewIfNeeded();
    onClose();
  };

  const handleSave = async () => {
    await stopPreviewIfNeeded();
    onSave(draft);
    onClose();
  };

  const handleTogglePreview = async () => {
    if (isPreviewing) {
      await stopAlarm();
      setIsPreviewing(false);
      return;
    }
    setIsPreviewing(true);
    await startAlarm({
      tone: draft.alarmTone,
      customUri: draft.customRingtoneUri,
      playSound: draft.alarmSoundEnabled,
      vibrate: draft.alarmVibrateEnabled,
    });
  };

  const handlePickRingtone = async () => {
    await stopPreviewIfNeeded();
    const picked = await pickCustomRingtone();
    if (picked) {
      setDraft((prev) => ({
        ...prev,
        customRingtoneUri: picked.uri,
        customRingtoneTitle: picked.title,
      }));
    }
  };

  const activeToneLabel =
    draft.customRingtoneTitle ??
    ALARM_TONE_OPTIONS.find((t) => t.key === draft.alarmTone)?.label ??
    'Lonceng Zen';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <Pressable style={styles.dismissArea} onPress={handleClose} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: theme.border }]} />
          <Text style={[styles.sheetTitle, { color: theme.text }]}>
            Pengaturan Pomodoro
          </Text>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <StepperRow
              theme={theme}
              label="Durasi Fokus"
              valueText={`${draft.focusMinutes} menit`}
              accent={theme.phaseColors.focus}
              onDecrease={() =>
                setDraft((p) => ({
                  ...p,
                  focusMinutes: Math.max(1, p.focusMinutes - 1),
                }))
              }
              onIncrease={() =>
                setDraft((p) => ({
                  ...p,
                  focusMinutes: Math.min(60, p.focusMinutes + 1),
                }))
              }
            />
            <StepperRow
              theme={theme}
              label="Istirahat Pendek"
              valueText={`${draft.shortBreakMinutes} menit`}
              accent={theme.phaseColors.shortBreak}
              onDecrease={() =>
                setDraft((p) => ({
                  ...p,
                  shortBreakMinutes: Math.max(1, p.shortBreakMinutes - 1),
                }))
              }
              onIncrease={() =>
                setDraft((p) => ({
                  ...p,
                  shortBreakMinutes: Math.min(30, p.shortBreakMinutes + 1),
                }))
              }
            />
            <StepperRow
              theme={theme}
              label="Istirahat Panjang"
              valueText={`${draft.longBreakMinutes} menit`}
              accent={theme.phaseColors.longBreak}
              onDecrease={() =>
                setDraft((p) => ({
                  ...p,
                  longBreakMinutes: Math.max(5, p.longBreakMinutes - 1),
                }))
              }
              onIncrease={() =>
                setDraft((p) => ({
                  ...p,
                  longBreakMinutes: Math.min(45, p.longBreakMinutes + 1),
                }))
              }
            />
            <StepperRow
              theme={theme}
              label="Interval Istirahat Panjang"
              valueText={`${draft.longBreakInterval} sesi`}
              accent={theme.primary}
              onDecrease={() =>
                setDraft((p) => ({
                  ...p,
                  longBreakInterval: Math.max(2, p.longBreakInterval - 1),
                }))
              }
              onIncrease={() =>
                setDraft((p) => ({
                  ...p,
                  longBreakInterval: Math.min(6, p.longBreakInterval + 1),
                }))
              }
            />

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <SwitchRow
              theme={theme}
              title="Mulai fase berikutnya otomatis"
              subtitle="Timer berlanjut otomatis setelah selesai"
              value={draft.autoStartNext}
              onValueChange={(v) => setDraft((p) => ({ ...p, autoStartNext: v }))}
            />

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Alarm & Getar
              </Text>
              <Pressable
                disabled={!draft.alarmSoundEnabled && !draft.alarmVibrateEnabled}
                onPress={handleTogglePreview}
                style={({ pressed }) => [
                  styles.previewBtn,
                  {
                    opacity:
                      !draft.alarmSoundEnabled && !draft.alarmVibrateEnabled
                        ? 0.4
                        : pressed
                          ? 0.7
                          : 1,
                  },
                ]}
              >
                <MaterialIcons
                  name={isPreviewing ? 'stop' : 'notifications-active'}
                  size={17}
                  color={theme.primary}
                />
                <Text style={[styles.previewLabel, { color: theme.primary }]}>
                  {isPreviewing ? 'Hentikan' : 'Tes Alarm & Getar'}
                </Text>
              </Pressable>
            </View>

            <SwitchRow
              theme={theme}
              title="Suara alarm saat selesai"
              value={draft.alarmSoundEnabled}
              onValueChange={(v) =>
                setDraft((p) => ({ ...p, alarmSoundEnabled: v }))
              }
            />
            <SwitchRow
              theme={theme}
              title="Getar saat selesai"
              subtitle="Getaran kuat saat waktu Pomodoro habis"
              value={draft.alarmVibrateEnabled}
              onValueChange={(v) =>
                setDraft((p) => ({ ...p, alarmVibrateEnabled: v }))
              }
            />

            <Pressable
              disabled={!draft.alarmSoundEnabled}
              onPress={handlePickRingtone}
              style={({ pressed }) => [
                styles.pickerTile,
                {
                  backgroundColor: theme.container,
                  opacity: !draft.alarmSoundEnabled
                    ? 0.45
                    : pressed
                      ? 0.8
                      : 1,
                },
              ]}
            >
              <MaterialIcons
                name="music-note"
                size={20}
                color={draft.alarmSoundEnabled ? theme.primary : theme.muted}
              />
              <View style={styles.pickerText}>
                <Text style={[styles.pickerTitle, { color: theme.text }]}>
                  Pilih Nada dari Perangkat
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.pickerSub, { color: theme.muted }]}
                >
                  {activeToneLabel}
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={theme.muted}
              />
            </Pressable>

            <View style={styles.chipsWrap}>
              {ALARM_TONE_OPTIONS.map((tone) => {
                const selected =
                  !draft.customRingtoneUri && draft.alarmTone === tone.key;
                return (
                  <Pressable
                    key={tone.key}
                    disabled={!draft.alarmSoundEnabled}
                    onPress={() =>
                      setDraft((p) => ({
                        ...p,
                        alarmTone: tone.key,
                        customRingtoneUri: null,
                        customRingtoneTitle: null,
                      }))
                    }
                    style={[
                      styles.chip,
                      {
                        borderColor: selected ? theme.primary : theme.border,
                        backgroundColor: selected
                          ? withAlpha(theme.primary, theme.isDark ? 0.2 : 0.12)
                          : 'transparent',
                        opacity: draft.alarmSoundEnabled ? 1 : 0.45,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipLabel,
                        { color: selected ? theme.primary : theme.text },
                      ]}
                    >
                      {tone.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            <Pressable
              onPress={() => setDraft(DEFAULT_POMODORO_SETTINGS)}
              style={({ pressed }) => [
                styles.resetBtn,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Text style={[styles.resetLabel, { color: theme.muted }]}>
                Reset Default
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveBtn,
                { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={styles.saveLabel}>Simpan</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function StepperRow({
  theme,
  label,
  valueText,
  accent,
  onDecrease,
  onIncrease,
}: {
  theme: ZenTheme;
  label: string;
  valueText: string;
  accent: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <View style={styles.stepperRow}>
      <View style={styles.stepperTextWrap}>
        <Text style={[styles.rowTitle, { color: theme.text }]}>{label}</Text>
        <Text style={[styles.stepperValue, { color: accent }]}>{valueText}</Text>
      </View>
      <View style={styles.stepperButtons}>
        <Pressable
          onPress={onDecrease}
          accessibilityLabel={`Kurangi ${label}`}
          style={({ pressed }) => [
            styles.stepBtn,
            {
              backgroundColor: theme.container,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <MaterialIcons name="remove" size={20} color={theme.text} />
        </Pressable>
        <Pressable
          onPress={onIncrease}
          accessibilityLabel={`Tambah ${label}`}
          style={({ pressed }) => [
            styles.stepBtn,
            {
              backgroundColor: theme.container,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <MaterialIcons name="add" size={20} color={theme.text} />
        </Pressable>
      </View>
    </View>
  );
}

function SwitchRow({
  theme,
  title,
  subtitle,
  value,
  onValueChange,
}: {
  theme: ZenTheme;
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <View style={styles.switchTextWrap}>
        <Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.rowSub, { color: theme.muted }]}>{subtitle}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.border, true: withAlpha(theme.primary, 0.55) }}
        thumbColor={value ? theme.primary : theme.isDark ? '#8E939E' : '#F4F3F0'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    maxHeight: '86%',
    borderTopLeftRadius: Radius.r24,
    borderTopRightRadius: Radius.r24,
    borderTopWidth: 1,
    paddingTop: Spacing.s8,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: Spacing.s12,
  },
  sheetTitle: {
    fontSize: 19,
    fontWeight: '600',
    letterSpacing: -0.2,
    paddingHorizontal: Spacing.s20,
    marginBottom: Spacing.s12,
  },
  scroll: {
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.s20,
    paddingBottom: Spacing.s16,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s8,
  },
  stepperTextWrap: {
    flex: 1,
    paddingRight: Spacing.s12,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  stepperValue: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  stepperButtons: {
    flexDirection: 'row',
    gap: Spacing.s8,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    marginVertical: Spacing.s12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s8,
  },
  switchTextWrap: {
    flex: 1,
    paddingRight: Spacing.s12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.s8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  previewLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  pickerTile: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.r16,
    paddingHorizontal: Spacing.s16,
    paddingVertical: Spacing.s12,
    marginTop: Spacing.s8,
    gap: Spacing.s12,
  },
  pickerText: {
    flex: 1,
  },
  pickerTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  pickerSub: {
    fontSize: 12,
    marginTop: 2,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s8,
    marginTop: Spacing.s12,
  },
  chip: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingHorizontal: Spacing.s20,
    paddingVertical: Spacing.s12,
  },
  resetBtn: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  resetLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  saveBtn: {
    minWidth: 120,
    height: 46,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.s24,
  },
  saveLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
