import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioSource,
} from 'expo-audio';
import * as DocumentPicker from 'expo-document-picker';
import { Vibration } from 'react-native';
import type { AlarmToneKey } from '../types/models';

const TONE_SOURCES: Record<AlarmToneKey, AudioSource> = {
  zen: require('../../assets/sounds/alarm_zen.wav') as AudioSource,
  soft: require('../../assets/sounds/alarm_soft.wav') as AudioSource,
  classic: require('../../assets/sounds/alarm_classic.wav') as AudioSource,
};

const VIBRATION_PATTERN = [0, 600, 300, 600, 900];

let activePlayer: AudioPlayer | null = null;

export async function startAlarm(options: {
  tone: AlarmToneKey;
  customUri?: string | null;
  playSound: boolean;
  vibrate: boolean;
}): Promise<void> {
  await stopAlarm();

  if (options.vibrate) {
    try {
      Vibration.vibrate(VIBRATION_PATTERN, true);
    } catch {
      // Abaikan jika perangkat tidak mendukung getar.
    }
  }

  if (!options.playSound) return;

  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
    });
  } catch {
    // Tetap coba memutar suara meski konfigurasi audio mode gagal.
  }

  const primarySource: AudioSource =
    options.customUri && options.customUri.trim().length > 0
      ? { uri: options.customUri }
      : TONE_SOURCES[options.tone];

  try {
    const player = createAudioPlayer(primarySource);
    player.loop = true;
    player.volume = 1.0;
    player.play();
    activePlayer = player;
  } catch {
    // Fallback ke nada bawaan jika file audio kustom tidak bisa dibuka lagi.
    if (options.customUri) {
      try {
        const fallback = createAudioPlayer(TONE_SOURCES[options.tone]);
        fallback.loop = true;
        fallback.volume = 1.0;
        fallback.play();
        activePlayer = fallback;
      } catch {
        activePlayer = null;
      }
    }
  }
}

export async function stopAlarm(): Promise<void> {
  try {
    Vibration.cancel();
  } catch {
    // Abaikan error cancel vibration.
  }

  const current = activePlayer;
  activePlayer = null;
  if (current) {
    try {
      current.pause();
    } catch {
      // Abaikan error pause.
    }
    try {
      current.remove();
    } catch {
      // Abaikan error remove.
    }
  }
}

export async function pickCustomRingtone(): Promise<{
  uri: string;
  title: string;
} | null> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'audio/*',
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }
    const asset = result.assets[0];
    const cleanName = asset.name.replace(/\.[^/.]+$/, '').trim();
    return {
      uri: asset.uri,
      title: cleanName || asset.name || 'Nada Kustom',
    };
  } catch {
    return null;
  }
}
