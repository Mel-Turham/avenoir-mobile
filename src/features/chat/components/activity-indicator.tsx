import { SymbolView } from "expo-symbols";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeOutDown,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
  ZoomOut,
} from "react-native-reanimated";

import type { TeamMember } from "@/features/team";
import { Avatar } from "@/shared/components/atoms/avatar";
import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";
import { usePersonAvatarVariant } from "../helpers/avatar-variant";
import { activityLabel } from "../helpers/format";
import { BubbleTail, useBubbleColors } from "./message-bubble";

const ease = Easing.bezier(0.42, 0, 0.58, 1);
const smooth = Easing.bezier(0.23, 1, 0.32, 1);

function useLoop(delay: number, period: number) {
  const progress = useSharedValue(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: period / 2, easing: ease }),
          withTiming(0, { duration: period / 2, easing: ease }),
        ),
        -1,
      ),
    );
  }, [delay, period, progress]);

  return { progress, reduce };
}

function Dot({
  delay,
  color,
  size,
}: {
  delay: number;
  color: string;
  size: number;
}) {
  const { progress, reduce } = useLoop(delay, 720);
  const style = useAnimatedStyle(() => ({
    opacity: 0.4 + progress.value * 0.6,
    transform: reduce
      ? []
      : [
          { translateY: -2 * progress.value },
          { scale: 0.85 + progress.value * 0.15 },
        ],
  }));
  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

function Bar({ delay, color }: { delay: number; color: string }) {
  const { progress, reduce } = useLoop(delay, 900);
  const style = useAnimatedStyle(() => ({
    transform: [{ scaleY: reduce ? 0.7 : 0.35 + progress.value * 0.65 }],
  }));
  return (
    <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />
  );
}

function Mic({ color }: { color: string }) {
  const { progress } = useLoop(0, 1400);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value * 0.55,
  }));
  return (
    <Animated.View style={style}>
      <SymbolView
        name={{ ios: "mic.fill", android: "mic" }}
        size={13}
        tintColor={color}
      />
    </Animated.View>
  );
}

export function TypingDots({
  color,
  size = 7,
}: {
  color: string;
  size?: number;
}) {
  return (
    <View style={[styles.dots, { gap: size * 0.55 }]}>
      {[0, 150, 300].map((delay) => (
        <Dot key={delay} delay={delay} color={color} size={size} />
      ))}
    </View>
  );
}

function Faces({ members, size }: { members: TeamMember[]; size: number }) {
  const avatarVariant = usePersonAvatarVariant();
  const { colors } = useTheme();
  const shown = members.slice(0, 3);
  const extra = members.length - shown.length;
  const small = members.length > 1 ? Math.round(size * 0.8) : size;

  return (
    <View style={styles.faces}>
      {shown.map((member, index) => (
        <Animated.View
          key={member.id}
          entering={ZoomIn.duration(220).easing(smooth)}
          exiting={ZoomOut.duration(160).easing(smooth)}
          layout={LinearTransition.duration(220).easing(smooth)}
          style={{
            marginLeft: index > 0 ? -small * 0.38 : 0,
            zIndex: 3 - index,
          }}
        >
          <Avatar
            variant={avatarVariant}
            initials={member.initials}
            color={member.color}
            size={small}
            ring={members.length > 1}
          />
        </Animated.View>
      ))}
      {extra > 0 ? (
        <Animated.View
          entering={ZoomIn.duration(220).easing(smooth)}
          exiting={ZoomOut.duration(160).easing(smooth)}
          layout={LinearTransition.duration(220).easing(smooth)}
          style={[
            styles.extra,
            {
              width: small,
              height: small,
              borderRadius: small / 2,
              marginLeft: -small * 0.38,
              backgroundColor: colors.muted,
              borderColor: colors.background,
            },
          ]}
        >
          <Text style={[styles.extraText, { color: colors.mutedForeground }]}>
            +{extra}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

export function ActivityIndicator({
  members,
  recording,
  avatarSize,
}: {
  members: TeamMember[];
  recording: boolean;
  avatarSize: number;
}) {
  const { colors } = useTheme();
  const tone = useBubbleColors(false);
  const ink = withAlpha(colors.mutedForeground, 0.7);
  const label = activityLabel(
    recording ? "recording" : "typing",
    members.map((member) => member.name.split(" ")[0]),
  );

  if (members.length === 0) return null;

  return (
    <Animated.View
      entering={FadeInDown.duration(240).easing(smooth)}
      exiting={FadeOutDown.duration(180).easing(smooth)}
      layout={LinearTransition.duration(220).easing(smooth)}
      accessibilityRole="text"
      accessibilityLabel={label}
      style={styles.row}
    >
      <Faces members={members} size={avatarSize} />
      <View
        style={[
          styles.bubble,
          { backgroundColor: tone.fill, boxShadow: tone.shadow },
        ]}
      >
        <BubbleTail mine={false} color={tone.fill} />
        {recording ? (
          <View style={styles.inline}>
            <Mic color={colors.system.red} />
            <View style={styles.bars}>
              {[0, 120, 240, 360].map((delay) => (
                <Bar key={delay} delay={delay} color={ink} />
              ))}
            </View>
          </View>
        ) : (
          <TypingDots color={ink} />
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  faces: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  extra: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  extraText: {
    fontSize: 10,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingTop: 8,
  },
  bubble: {
    borderRadius: 18,
    borderTopLeftRadius: 4,
    borderCurve: "continuous",
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  dots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 12,
    paddingHorizontal: 2,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  inline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 14,
  },
  bars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    height: 14,
  },
  bar: {
    width: 3,
    height: 14,
    borderRadius: 1.5,
  },
});
