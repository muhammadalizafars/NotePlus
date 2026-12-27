import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Radius, Spacing, withAlpha, type ZenTheme } from '../theme/tokens';
import { PHASE_META, type PomodoroPhase } from '../types/models';

interface MiniPomodoroBarProps {
  theme: ZenTheme;
  phase: PomodoroPhase;
  progress: number;
  formattedTime: string;
  isRunning: boolean;
  linkedNoteTitle: string | null;
  onPress: () => void;
  onTogglePlayPause: () => void;
}

export function MiniPomodoroBar({
  theme,
  phase,
  progress,
  formattedTime,
  isRunning,
  linkedNoteTitle,
  onPress,
  onTogglePlayPause,
}: MiniPomodoroBarProps) {
  const accent = theme.phaseColors[phase];
  const subtitle = linkedNoteTitle
    ? linkedNoteTitle.trim() || 'Tanpa judul'
    : PHASE_META[phase].subtitle;

  return (
    <View style={styles.outer}>
      <Pressable
        onPress={onPress}
        style={[
          styles.card,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: withAlpha(accent, 0.12) },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: accent,
                width: `${Math.max(0, Math.min(100, progress * 100))}%`,
              },
            ]}
          />
        </View>
        <View style={styles.content}>
          <View style={[styles.dot, { backgroundColor: accent }]} />
          <View style={styles.textWrap}>
            <View style={styles.topRow}>
              <Text style={[styles.phaseText, { color: accent }]}>
                {PHASE_META[phase].shortLabel}
              </Text>
              <Text style={[styles.timeText, { color: theme.text }]}>
                {formattedTime}
              </Text>
            </View>
            <Text
              numberOfLines={1}
              style={[styles.subtitle, { color: theme.muted }]}
            >
              {subtitle}
            </Text>
          </View>
          <Pressable
            onPress={onTogglePlayPause}
            accessibilityLabel={isRunning ? 'Jeda timer' : 'Lanjutkan timer'}
            style={({ pressed }) => [
              styles.iconBtn,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <MaterialIcons
              name={isRunning ? 'pause' : 'play-arrow'}
              size={24}
              color={theme.text}
            />
          </Pressable>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: Spacing.s16,
    paddingBottom: Spacing.s8,
  },
  card: {
    borderRadius: Radius.r16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  progressTrack: {
    height: 2,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.s12,
    paddingVertical: 6,
    gap: Spacing.s12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  textWrap: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s8,
  },
  phaseText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
