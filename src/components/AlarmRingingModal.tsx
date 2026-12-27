import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Radius, Spacing, withAlpha, type ZenTheme } from '../theme/tokens';

interface AlarmRingingModalProps {
  visible: boolean;
  theme: ZenTheme;
  accentColor: string;
  title: string;
  message: string;
  primaryLabel: string;
  secondaryLabel: string;
  onPrimary: () => void;
  onSecondary: () => void;
}

export function AlarmRingingModal({
  visible,
  theme,
  accentColor,
  title,
  message,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
}: AlarmRingingModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onSecondary}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: withAlpha(accentColor, 0.35),
            },
          ]}
        >
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: withAlpha(accentColor, 0.14) },
            ]}
          >
            <MaterialIcons
              name="notifications-active"
              size={32}
              color={accentColor}
            />
          </View>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.message, { color: theme.muted }]}>
            {message}
          </Text>
          <Pressable
            onPress={onPrimary}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: accentColor, opacity: pressed ? 0.86 : 1 },
            ]}
          >
            <Text style={styles.primaryLabel}>{primaryLabel}</Text>
          </Pressable>
          <Pressable
            onPress={onSecondary}
            style={({ pressed }) => [
              styles.secondaryBtn,
              { opacity: pressed ? 0.65 : 1 },
            ]}
          >
            <Text style={[styles.secondaryLabel, { color: theme.muted }]}>
              {secondaryLabel}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.s24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: Radius.r24,
    borderWidth: 1,
    paddingHorizontal: Spacing.s24,
    paddingTop: Spacing.s32,
    paddingBottom: Spacing.s20,
    alignItems: 'center',
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s20,
  },
  title: {
    fontSize: 21,
    fontWeight: '600',
    letterSpacing: -0.2,
    textAlign: 'center',
    marginBottom: Spacing.s8,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: Spacing.s24,
  },
  primaryBtn: {
    width: '100%',
    height: 50,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s8,
  },
  primaryLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
});
