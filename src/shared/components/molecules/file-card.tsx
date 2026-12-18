import { Pressable, StyleSheet, View } from "react-native";

import { FileBadge } from "@/shared/components/atoms/file-badge";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";
import { formatFileSize } from "@/shared/utils/files";

export type FileCardItem = {
  id: string;
  name: string;
  size?: number;
  meta?: string;
  onPress?: () => void;
};

export function FileCard({
  item,
  width,
}: {
  item: FileCardItem;
  width: number;
}) {
  const { scheme } = useTheme();
  const details = [
    item.size === undefined ? null : formatFileSize(item.size),
    item.meta,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[item.name, details].filter(Boolean).join(", ")}
      disabled={!item.onPress}
      onPress={item.onPress}
      style={({ pressed }) => [
        styles.card,
        { width, backgroundColor: groupedFill[scheme] },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.badge, { height: width * 0.62 }]}>
        <FileBadge name={item.name} scale={1.1} />
      </View>
      <View style={styles.text}>
        <ThemedText variant="footnote" numberOfLines={1} style={styles.name}>
          {item.name}
        </ThemedText>
        {details ? (
          <ThemedText
            variant="caption2"
            tone="muted"
            numberOfLines={1}
            style={styles.meta}
          >
            {details}
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing[1.5],
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    gap: spacing[2],
  },
  badge: {
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    gap: 1,
    paddingHorizontal: spacing[1.5],
    paddingBottom: spacing[1],
  },
  name: {
    fontWeight: "500",
  },
  meta: {
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.7,
  },
});
