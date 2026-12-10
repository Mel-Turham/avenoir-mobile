import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { Alert, Linking } from "react-native";

const visibleBars = 34;
const waveformBars = 40;
const tick = 80;

export type LiveLevel = { id: number; level: number };

function levelOf(db: number) {
  const normalized = Math.min(1, Math.max(0, (db + 50) / 45));
  return normalized ** 1.6;
}

function bucketize(history: number[]) {
  if (history.length === 0)
    return Array.from({ length: waveformBars }, () => 0.2);
  const buckets = Array.from({ length: waveformBars }, (_, index) => {
    const from = Math.floor((index / waveformBars) * history.length);
    const to = Math.max(
      from + 1,
      Math.floor(((index + 1) / waveformBars) * history.length),
    );
    const slice = history.slice(from, to);
    return slice.reduce((sum, value) => sum + value, 0) / slice.length;
  });
  const peak = Math.max(...buckets, 0.01);
  return buckets.map((value) => Math.max(0.12, value / peak));
}

export function useVoiceRecorder() {
  const recorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    isMeteringEnabled: true,
  });
  const status = useAudioRecorderState(recorder, tick);
  const [active, setActive] = useState(false);
  const [levels, setLevels] = useState<LiveLevel[]>([]);
  const history = useRef<number[]>([]);
  const smoothed = useRef(0);
  const counter = useRef(0);
  const lastTick = useRef(0);

  useEffect(() => {
    if (!active || !status.isRecording) return;
    if (status.durationMillis - lastTick.current < tick) return;
    lastTick.current = status.durationMillis;
    const target = levelOf(status.metering ?? -60);
    smoothed.current =
      target > smoothed.current
        ? smoothed.current * 0.35 + target * 0.65
        : smoothed.current * 0.6 + target * 0.4;
    history.current.push(smoothed.current);
    counter.current += 1;
    const id = counter.current;
    const level = Math.max(0.1, smoothed.current);
    setLevels((current) => [...current, { id, level }].slice(-visibleBars));
  }, [active, status.isRecording, status.durationMillis, status.metering]);

  function reset() {
    history.current = [];
    smoothed.current = 0;
    lastTick.current = 0;
    setLevels([]);
  }

  async function start() {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Micro désactivé",
        "Autorisez l’accès au micro dans les réglages pour envoyer des notes vocales.",
        [
          { text: "Annuler", style: "cancel" },
          { text: "Réglages", onPress: () => Linking.openSettings() },
        ],
      );
      return false;
    }
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    reset();
    setActive(true);
    return true;
  }

  async function finish() {
    const duration = status.durationMillis / 1000;
    const waveform = bucketize(history.current);
    await recorder.stop();
    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
    });
    setActive(false);
    reset();
    return { uri: recorder.uri, duration, waveform };
  }

  async function cancel() {
    if (recorder.isRecording) await recorder.stop();
    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
    });
    setActive(false);
    reset();
  }

  return {
    active,
    seconds: status.durationMillis / 1000,
    levels,
    start,
    finish,
    cancel,
  };
}
