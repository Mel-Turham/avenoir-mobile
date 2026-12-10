import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from "react-native-reanimated";

import type { TeamMember } from "@/features/team";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { activityLabel } from "../helpers/format";
import { onlineMemberIds } from "../helpers/mock-data";
import type { Conversation } from "../types";
import { ConversationAvatar } from "./conversation-avatar";
import { GroupAvatar } from "./group-avatar";

const smooth = Easing.bezier(0.23, 1, 0.32, 1);

export function ChatTitle({
  conversation,
  others,
  title,
  onPress,
}: {
  conversation: Conversation;
  others: TeamMember[];
  title: string;
  onPress: () => void;
}) {
  const { colors, scheme } = useTheme();
  const glass = scheme === "dark" && isLiquidGlassAvailable();
  const typers = others.filter((member) =>
    conversation.typingIds.includes(member.id),
  );
  const typing = typers[0];
  const recording = others.find((member) =>
    conversation.recordingIds.includes(member.id),
  );
  const direct = conversation.kind === "direct";
  const online =
    direct && others[0] ? onlineMemberIds.has(others[0].id) : false;

  const subtitle = typing
    ? direct
      ? "écrit…"
      : activityLabel(
          "typing",
          typers.map((member) => member.name.split(" ")[0]),
        )
    : recording
      ? direct
        ? "enregistre un audio…"
        : `${recording.name.split(" ")[0]} enregistre…`
      : direct
        ? online
          ? "En ligne"
          : "Hors ligne"
        : `${conversation.memberIds.length} membres`;
  const tint =
    typing || recording
      ? colors.primary
      : online
        ? colors.system.green
        : colors.mutedForeground;

  return (
    <Pressable
      style={({ pressed }) => [styles.wrap, pressed && { opacity: 0.7 }]}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
      accessibilityHint="Affiche les détails"
      onPress={onPress}
    >
      {direct ? (
        <ConversationAvatar
          conversation={conversation}
          others={others}
          size={48}
          ringColor={colors.background}
        />
      ) : (
        <GroupAvatar conversation={conversation} title={title} size={44} />
      )}
      <Animated.View
        layout={LinearTransition.duration(220).easing(smooth)}
        style={styles.capsuleWrap}
      >
        <GlassView
          style={[
            styles.capsule,
            !glass && {
              backgroundColor: colors.card,
              borderColor:
                scheme === "dark" ? colors.border : "rgba(0,0,0,0.08)",
              borderWidth: StyleSheet.hairlineWidth,
              boxShadow:
                "0 1px 2px rgba(0,0,0,0.05), 0 3px 10px rgba(0,0,0,0.07)",
            },
          ]}
        >
          <ThemedText variant="footnote" numberOfLines={1} style={styles.name}>
            {title}
          </ThemedText>
          <View>
            <ThemedText
              variant="caption2"
              numberOfLines={1}
              style={styles.ghost}
              importantForAccessibility="no-hide-descendants"
            >
              {subtitle}
            </ThemedText>
            <Animated.View
              key={subtitle}
              entering={FadeInDown.duration(220).easing(smooth)}
              exiting={FadeOutUp.duration(160).easing(smooth)}
              style={styles.line}
            >
              <ThemedText
                variant="caption2"
                numberOfLines={1}
                style={[styles.center, { color: tint }]}
              >
                {subtitle}
              </ThemedText>
            </Animated.View>
          </View>
        </GlassView>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    marginTop: spacing[5],
  },
  capsuleWrap: {
    marginTop: -spacing[1.5],
  },
  ghost: {
    opacity: 0,
  },
  line: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
  },
  center: {
    textAlign: "center",
  },
  capsule: {
    alignItems: "center",
    paddingHorizontal: spacing[3],
    paddingVertical: 4,
    borderRadius: 14,
    maxWidth: 200,
  },
  name: {
    fontWeight: "600",
  },
});
