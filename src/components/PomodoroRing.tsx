import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { withAlpha, type ZenTheme } from '../theme/tokens';
import { PHASE_META, type PomodoroPhase } from '../types/models';

interface PomodoroRingProps {
  theme: ZenTheme;
  phase: PomodoroPhase;
  progress: number;
  formattedTime: string;
  completedInCycle: number;
  cycleLength: number;
  size?: number;
  isRunning?: boolean;
}

export function PomodoroRing({
  theme,
  phase,
  progress,
  formattedTime,
  completedInCycle,
  cycleLength,
  size = 240,
  isRunning = false,
}: PomodoroRingProps) {
  const accent = theme.phaseColors[phase];
  const progressWidth = 6;
  const trackWidth = 3.5;
  const radius = (size - progressWidth * 3) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const strokeDashoffset = circumference * (1 - clamped);

  const headAngle = -Math.PI / 2 + clamped * Math.PI * 2;
  const headX = center + radius * Math.cos(headAngle);
  const headY = center + radius * Math.sin(headAngle);

  const haloSize = size * 0.9;

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <View
        pointerEvents="none"
        style={[
          styles.halo,
          {
            width: haloSize,
            height: haloSize,
            borderRadius: haloSize / 2,
            backgroundColor: withAlpha(
              accent,
              isRunning
                ? theme.isDark
                  ? 0.09
                  : 0.06
                : theme.isDark
                  ? 0.03
                  : 0.02,
            ),
          },
        ]}
      />
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={withAlpha(accent, theme.isDark ? 0.18 : 0.12)}
          strokeWidth={trackWidth}
        />
        {clamped > 0 && (
          <>
            <Circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={accent}
              strokeWidth={progressWidth}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              rotation={-90}
              origin={`${center}, ${center}`}
            />
            <Circle cx={headX} cy={headY} r={progressWidth * 0.9} fill={accent} />
            <Circle
              cx={headX}
              cy={headY}
              r={progressWidth * 0.42}
              fill={theme.surface}
            />
          </>
        )}
      </Svg>

      <View style={styles.centerContent} pointerEvents="none">
        <View style={styles.phaseRow}>
          <View style={[styles.phaseDot, { backgroundColor: accent }]} />
          <Text
            numberOfLines={1}
            style={[styles.phaseLabel, { color: theme.muted }]}
          >
            {PHASE_META[phase].label.toUpperCase()}
          </Text>
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.timeText, { color: theme.text }]}
        >
          {formattedTime}
        </Text>
        <View style={styles.dotsRow}>
          {Array.from({ length: cycleLength }).map((_, index) => {
            const filled = index < Math.min(completedInCycle, cycleLength);
            return (
              <View
                key={index}
                style={[
                  styles.cycleDot,
                  {
                    width: filled ? 16 : 5,
                    backgroundColor: filled ? accent : theme.border,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  phaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  phaseDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },
  phaseLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.4,
  },
  timeText: {
    fontSize: 56,
    fontWeight: '500',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 14,
  },
  cycleDot: {
    height: 5,
    borderRadius: 999,
  },
});
