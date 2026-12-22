import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

let player: AudioPlayer | undefined;
/** The Ch-ching! chime. Only ever called from a user gesture. */
export function chime() {
  try {
    player ??= createAudioPlayer(require('@/assets/sounds/chime.wav'));
    player.volume = 0.6;
    player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // Sound is optional.
  }
}
