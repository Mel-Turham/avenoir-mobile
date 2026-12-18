import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { TeamMember } from "@/features/team";
import { Avatar } from "@/shared/components/atoms/avatar";
import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";
import { usePersonAvatarVariant } from "../helpers/avatar-variant";
import { formatDuration } from "../helpers/format";
import { waveformOf } from "../helpers/mock-data";
import type { Attachment } from "../types";

const barWidth = 2.5;
const barGap = 2;
const waveHeight = 26;
const playSize = 28;
const knob = 12;
const avatarSize = 40;
const micBox = 18;

type Playback = {
  playing: boolean;
  position: number;
  duration: number;
  toggle: () => void;
  seek: (fraction: number) => void;
};

function useSimulatedPlayback(duration: number): Playback {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setPosition((current) => {
        const next = current + 0.05;
        if (next >= duration) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
    }, 50);
    return () => clearInterval(timer);
  }, [playing, duration]);

  return {
    playing,
    position,
    duration,
    toggle: () => setPlaying((value) => !value),
    seek: (fraction) => setPosition(fraction * duration),
  };
}

function useRealPlayback(uri: string | undefined, duration: number): Playback {
  const player = useAudioPlayer(uri ?? null, { updateInterval: 50 });
  const status = useAudioPlayerStatus(player);
  const finished = useRef(false);
  const total = status.duration || duration;

  useEffect(() => {
    if (status.didJustFinish) {
      finished.current = true;
      player.pause();
      player.seekTo(0);
    }
  }, [status.didJustFinish, player]);

  async function toggle() {
    if (status.playing) {
      player.pause();
      return;
    }
    if (finished.current || (total > 0 && status.currentTime >= total - 0.05)) {
      finished.current = false;
      await player.seekTo(0);
    }
    player.play();
  }

  return {
    playing: status.playing,
    position: status.playing || status.currentTime > 0 ? status.currentTime : 0,
    duration: total,
    toggle,
    seek: (fraction) => {
      finished.current = false;
      player.seekTo(fraction * total);
    },
  };
}

function resample(values: number[], count: number) {
  if (count <= 0 || values.length === 0) return [];
  return Array.from({ length: count }, (_, index) => {
    const from = Math.floor((index / count) * values.length);
    const to = Math.max(
      from + 1,
      Math.floor(((index + 1) / count) * values.length),
    );
    const slice = values.slice(from, to);
    return slice.reduce((sum, value) => sum + value, 0) / slice.length;
  });
}

export function VoiceNote({
  attachment,
  mine,
  author,
  meta,
}: {
  attachment: Attachment;
  mine: boolean;
  author?: TeamMember;
  meta?: ReactNode;
}) {
  const avatarVariant = usePersonAvatarVariant();
  const { colors } = useTheme();
  const fallback = attachment.duration ?? 0;
  const simulated = useSimulatedPlayback(fallback);
  const real = useRealPlayback(attachment.uri, fallback);
  const playback = attachment.uri ? real : simulated;
  const [width, setWidth] = useState(0);
  const [scrub, setScrub] = useState<number | null>(null);
  const source = attachment.waveform ?? waveformOf(attachment.id);
  const bars = resample(
    source,
    Math.floor((width + barGap) / (barWidth + barGap)),
  );
  const progress =
    scrub ??
    (playback.duration
      ? Math.min(1, playback.position / playback.duration)
      : 0);
  const started = playback.playing || progress > 0;

  const knobColor = mine ? colors.primaryForeground : colors.primary;
  const played = mine ? colors.primaryForeground : colors.primary;
  const idle = mine
    ? withAlpha(colors.primaryForeground, 0.45)
    : withAlpha(colors.foreground, 0.28);
  const control = mine
    ? withAlpha(colors.primaryForeground, 0.9)
    : colors.mutedForeground;
  const muted = mine
    ? withAlpha(colors.primaryForeground, 0.75)
    : colors.mutedForeground;

  function fractionAt(x: number) {
    return width > 0 ? Math.min(1, Math.max(0, x / width)) : 0;
  }

  const face = author ? (
    <View style={styles.face}>
      <Avatar
        variant={avatarVariant}
        initials={author.initials}
        color={author.color}
        size={avatarSize}
      />
      <View style={[styles.mic, mine ? styles.micMine : styles.micOther]}>
        <SymbolView
          name={{ ios: "mic.fill", android: "mic" }}
          size={14}
          tintColor={
            mine ? withAlpha(colors.primaryForeground, 0.85) : colors.primary
          }
        />
      </View>
    </View>
  ) : null;

  return (
    <View style={styles.row}>
      {mine ? face : null}
      <View style={styles.main}>
        <View style={styles.track}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              playback.playing ? "Mettre en pause" : "Écouter la note vocale"
            }
            hitSlop={8}
            onPress={playback.toggle}
            style={styles.play}
          >
            <SymbolView
              name={{
                ios: playback.playing ? "pause.fill" : "play.fill",
                android: playback.playing ? "pause" : "play_arrow",
              }}
              size={22}
              tintColor={control}
            />
          </Pressable>
          <View
            accessibilityRole="adjustable"
            accessibilityLabel="Position dans la note vocale"
            accessibilityValue={{
              min: 0,
              max: 100,
              now: Math.round(progress * 100),
            }}
            onLayout={(event: LayoutChangeEvent) =>
              setWidth(event.nativeEvent.layout.width)
            }
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onResponderGrant={(event) =>
              setScrub(fractionAt(event.nativeEvent.locationX))
            }
            onResponderMove={(event) =>
              setScrub(fractionAt(event.nativeEvent.locationX))
            }
            onResponderRelease={(event) => {
              playback.seek(fractionAt(event.nativeEvent.locationX));
              setScrub(null);
            }}
            onResponderTerminate={() => setScrub(null)}
            style={styles.wave}
          >
            {bars
              .map((value, index) => ({
                key: `${attachment.id}-${index}`,
                value,
                index,
              }))
              .map(({ key, value, index }) => (
                <View
                  key={key}
                  style={[
                    styles.bar,
                    {
                      height: 3 + Math.min(1, value) * (waveHeight - 3),
                      backgroundColor:
                        (index + 0.5) / bars.length <= progress ? played : idle,
                    },
                  ]}
                />
              ))}
            <View
              pointerEvents="none"
              style={[
                styles.knob,
                {
                  left: progress * Math.max(0, width - knob),
                  backgroundColor: knobColor,
                },
              ]}
            />
          </View>
        </View>
        <View style={styles.footer}>
          <Text style={[styles.duration, { color: muted }]}>
            {formatDuration(started ? playback.position : playback.duration)}
          </Text>
          {meta}
        </View>
      </View>
      {mine ? null : face}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 6,
    paddingBottom: 2,
  },
  face: {
    width: avatarSize,
    height: avatarSize,
    marginHorizontal: 6,
  },
  mic: {
    position: "absolute",
    bottom: -2,
    width: micBox,
    height: micBox,
    alignItems: "center",
    justifyContent: "center",
  },
  micOther: {
    left: -micBox / 2 + 2,
  },
  micMine: {
    right: -micBox / 2 + 2,
  },
  play: {
    width: playSize,
    height: playSize,
    alignItems: "center",
    justifyContent: "center",
  },
  track: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  main: {
    flex: 1,
    gap: 2,
  },
  wave: {
    flex: 1,
    height: waveHeight + 4,
    flexDirection: "row",
    alignItems: "center",
    gap: barGap,
    overflow: "visible",
  },
  bar: {
    width: barWidth,
    borderRadius: barWidth / 2,
  },
  knob: {
    position: "absolute",
    top: (waveHeight + 4 - knob) / 2,
    width: knob,
    height: knob,
    borderRadius: knob / 2,
  },
  footer: {
    paddingLeft: playSize + 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  duration: {
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
});
