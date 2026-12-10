import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { useEffect } from "react";

const source = require("../../../../assets/sounds/message-sent.wav");

export function useSendSound() {
  const player = useAudioPlayer(source);

  useEffect(() => {
    player.volume = 0.5;
  }, [player]);

  return async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      player.pause();
      await player.seekTo(0);
      player.play();
    } catch {}
  };
}
