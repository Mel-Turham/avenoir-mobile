import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";
import { listTime } from "@/shared/utils/time";

import {
  activityLabel,
  messagePreview,
  type PreviewKind,
  receiptOf,
} from "../helpers/format";
import { onlineMemberIds } from "../helpers/mock-data";
import type { ConversationSummary } from "../hooks/use-chat";
import { ConversationAvatar } from "./conversation-avatar";
import { Ticks } from "./message-meta";

const previewIcons: Partial<Record<PreviewKind, Glyph>> = {
  audio: { ios: "mic.fill", android: "mic" },
  image: { ios: "camera.fill", android: "photo_camera" },
  file: { ios: "doc.fill", android: "description" },
  link: { ios: "link", android: "link" },
};

export function ConversationRow({
  summary,
  meId,
  now,
  timeFormat,
  onPress,
}: {
  summary: ConversationSummary;
  meId: string;
  now: Date;
  timeFormat: "12h" | "24h";
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const { conversation, others, last, title, unread } = summary;
  const typers = conversation.typingIds.flatMap((id) => {
    const member = others.find((item) => item.id === id);
    return member ? [member.name.split(" ")[0]] : [];
  });
  const typing = typers.length > 0;
  const mine = last?.authorId === meId;
  const author =
    last && !mine && conversation.kind === "group"
      ? others.find((member) => member.id === last.authorId)?.name.split(" ")[0]
      : undefined;
  const content = last ? messagePreview(last) : null;
  const prefix = typing ? "" : mine ? "Vous : " : author ? `${author} : ` : "";
  const preview = typing
    ? conversation.kind === "group"
      ? activityLabel("typing", typers)
      : "écrit…"
    : content
      ? content.text
      : "Nouvelle discussion";
  const icon = typing || !content ? undefined : previewIcons[content.kind];
  const receipt =
    !typing && last && mine
      ? receiptOf(last, conversation, onlineMemberIds)
      : null;
  const tint = typing
    ? colors.primary
    : unread
      ? colors.foreground
      : colors.mutedForeground;
  return (
    <View style={{ backgroundColor: colors.background }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}${unread ? `, ${unread} non lus` : ""}, ${prefix}${content?.kind === "audio" ? "note vocale " : ""}${preview}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          pressed && { backgroundColor: withAlpha(colors.foreground, 0.05) },
        ]}
      >
        <View style={styles.unread}>
          {unread ? (
            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          ) : null}
        </View>
        <ConversationAvatar
          conversation={conversation}
          others={others}
          size={50}
        />
        <View style={styles.text}>
          <View style={styles.head}>
            <ThemedText
              variant="headline"
              numberOfLines={1}
              style={styles.flex}
            >
              {title}
            </ThemedText>
            {last ? (
              <ThemedText
                variant="footnote"
                style={{
                  color: unread ? colors.primary : colors.mutedForeground,
                }}
              >
                {listTime(last.sentAt, now, timeFormat)}
              </ThemedText>
            ) : null}
          </View>
          <View style={styles.preview}>
            {receipt ? (
              <Ticks
                receipt={receipt}
                color={
                  receipt === "read" ? colors.primary : colors.mutedForeground
                }
              />
            ) : null}
            {prefix ? (
              <ThemedText variant="subheadline" style={{ color: tint }}>
                {prefix}
              </ThemedText>
            ) : null}
            {icon ? (
              <SymbolView
                name={icon}
                size={14}
                tintColor={
                  content?.kind === "audio" && unread ? colors.primary : tint
                }
              />
            ) : null}
            <ThemedText
              variant="subheadline"
              numberOfLines={1}
              style={[styles.flex, { color: tint }]}
            >
              {preview}
            </ThemedText>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: 10,
    paddingRight: spacing[4],
  },
  unread: {
    width: spacing[3],
    alignItems: "flex-end",
    marginRight: -spacing[1.5],
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  flex: {
    flex: 1,
  },
});
