import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { type MailBrand, MailBrandLogo } from "@/features/settings";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import { listTime } from "@/shared/utils/time";

import { isOutgoing } from "../helpers/folders";
import { counterpart } from "../helpers/format";
import type { Mail } from "../types";
import { AttachmentChips } from "./attachment-chips";
import { SenderAvatar } from "./sender-avatar";

const avatarSize = 50;

export const mailRowInset =
  spacing[3] + spacing[3] + avatarSize - spacing[1.5] + spacing[3];

export function MailRow({
  mail,
  now,
  timeFormat,
  brand,
  onPress,
}: {
  mail: Mail;
  now: Date;
  timeFormat: "12h" | "24h";
  brand?: MailBrand;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const outgoing = isOutgoing(mail.folder);
  const unread = !mail.isRead && !outgoing;
  const title = counterpart(mail, outgoing);
  const time = listTime(mail.date, now, timeFormat);
  const tint = unread ? colors.foreground : colors.mutedForeground;

  return (
    <View style={{ backgroundColor: colors.background }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[
          unread ? "Non lu" : null,
          title,
          mail.subject,
          time,
        ]
          .filter(Boolean)
          .join(", ")}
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
        <SenderAvatar
          address={outgoing ? (mail.to[0] ?? mail.from) : mail.from}
          size={avatarSize}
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
            {brand ? <MailBrandLogo brand={brand} size={12} /> : null}
            <ThemedText
              variant="footnote"
              style={{
                color: unread ? colors.primary : colors.mutedForeground,
              }}
            >
              {time}
            </ThemedText>
          </View>
          <View style={styles.preview}>
            <ThemedText
              variant="subheadline"
              numberOfLines={1}
              style={[styles.flex, { color: tint }, unread && styles.subject]}
            >
              {mail.subject}
            </ThemedText>
            {mail.flagged ? (
              <SymbolView
                name={{ ios: "flag.fill", android: "flag" }}
                size={12}
                tintColor={colors.system.orange}
              />
            ) : null}
          </View>
          <ThemedText variant="subheadline" tone="muted" numberOfLines={1}>
            {mail.preview || "Aucun contenu"}
          </ThemedText>
          {mail.attachments.length ? (
            <AttachmentChips attachments={mail.attachments} />
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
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
  preview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  flex: {
    flex: 1,
  },
  subject: {
    fontWeight: "500",
  },
});
