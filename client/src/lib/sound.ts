import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let player: AudioPlayer | undefined;
/** The Ch-ching! chime with a light tap on phones. Only ever called from a user gesture. */
export function chime() {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  try {
    player ??= createAudioPlayer(require('@/assets/sounds/chime.wav'));
    player.volume = 0.6;
    player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // Sound is optional.
  }
}
