import { SymbolView } from "expo-symbols";
import { Children, Fragment, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

export function ActivityList({
  title,
  empty,
  onShowAll,
  children,
}: {
  title: string;
  empty: string;
  onShowAll?: () => void;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const rows = Children.toArray(children);

  return (
    <Surface style={styles.card}>
      <View style={styles.head}>
        <ThemedText variant="headline">{title}</ThemedText>
        {onShowAll ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={onShowAll}
            style={styles.more}
          >
            <ThemedText variant="subheadline" tone="primary">
              Voir tout
            </ThemedText>
            <SymbolView
              name={{ ios: "chevron.right", android: "chevron_right" }}
              size={11}
              weight="semibold"
              tintColor={colors.primary}
            />
          </Pressable>
        ) : null}
      </View>
      {rows.length === 0 ? (
        <ThemedText variant="subheadline" tone="muted" style={styles.empty}>
          {empty}
        </ThemedText>
      ) : (
        rows.map((row, index) => (
          <Fragment key={(row as { key?: string }).key ?? index}>
            {index > 0 ? <Divider style={styles.divider} /> : null}
            {row}
          </Fragment>
        ))
      )}
    </Surface>
  );
}

export function ActivityRow({
  color,
  marker,
  title,
  detail,
  onPress,
}: {
  color: string;
  marker: "bar" | "check";
  title: string;
  detail: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${detail}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: withAlpha(colors.foreground, 0.05) },
      ]}
    >
      <View style={styles.marker}>
        {marker === "bar" ? (
          <View style={[styles.bar, { backgroundColor: color }]} />
        ) : (
          <SymbolView
            name={{ ios: "checkmark.circle.fill", android: "check_circle" }}
            size={18}
            tintColor={color}
          />
        )}
      </View>
      <View style={styles.text}>
        <ThemedText variant="body" numberOfLines={1}>
          {title}
        </ThemedText>
        <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
          {detail}
        </ThemedText>
      </View>
      <SymbolView
        name={{ ios: "chevron.right", android: "chevron_right" }}
        size={12}
        weight="semibold"
        tintColor={colors.placeholder}
      />
    </Pressable>
  );
}

const markerWidth = 18;

const styles = StyleSheet.create({
  card: {
    paddingTop: spacing[4],
    paddingBottom: spacing[1],
    overflow: "hidden",
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
  },
  more: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  empty: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  marker: {
    width: markerWidth,
    alignItems: "center",
  },
  bar: {
    width: 4,
    height: 34,
    borderRadius: 2,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  divider: {
    marginLeft: spacing[4] + markerWidth + spacing[3],
  },
});
