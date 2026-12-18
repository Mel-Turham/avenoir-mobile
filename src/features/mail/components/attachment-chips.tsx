import { StyleSheet, View } from "react-native";

import { FileBadge } from "@/shared/components/atoms/file-badge";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import type { MailAttachment } from "../types";

const visibleCount = 2;
const chipHeight = 26;

export function AttachmentChips({
  attachments,
}: {
  attachments: MailAttachment[];
}) {
  const { scheme } = useTheme();
  const visible = attachments.slice(0, visibleCount);
  const rest = attachments.length - visible.length;

  return (
    <View style={styles.row}>
      {visible.map((attachment) => (
        <View
          key={attachment.id}
          style={[styles.chip, { backgroundColor: groupedFill[scheme] }]}
        >
          <FileBadge name={attachment.name} scale={0.36} />
          <ThemedText variant="caption1" numberOfLines={1} style={styles.name}>
            {attachment.name}
          </ThemedText>
        </View>
      ))}
      {rest > 0 ? (
        <View style={[styles.more, { backgroundColor: groupedFill[scheme] }]}>
          <ThemedText variant="caption1" tone="muted" style={styles.name}>
            {`+${rest}`}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    marginTop: spacing[1],
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    maxWidth: 150,
    paddingLeft: spacing[2],
    paddingRight: spacing[3],
    height: chipHeight,
    borderRadius: radius.full,
    flexShrink: 1,
  },
  more: {
    height: chipHeight,
    minWidth: chipHeight,
    paddingHorizontal: spacing[2],
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    flexShrink: 1,
    fontWeight: "500",
  },
});
