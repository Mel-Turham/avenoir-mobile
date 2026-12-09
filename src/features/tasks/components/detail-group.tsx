import { SymbolView } from "expo-symbols";
import { Children, Fragment, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

import { surfaces } from "../helpers/meta";

export function DetailGroup({ children }: { children: ReactNode }) {
  const { colors, scheme } = useTheme();
  const rows = Children.toArray(children);

  return (
    <View style={[styles.group, { backgroundColor: surfaces[scheme].group }]}>
      {rows.map((row, index) => (
        <Fragment key={(row as { key?: string }).key ?? index}>
          {index > 0 ? (
            <View
              style={[styles.separator, { backgroundColor: colors.border }]}
            />
          ) : null}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

export function DetailRow({
  icon,
  label,
  children,
}: {
  icon: Glyph;
  label: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <SymbolView
        name={icon}
        size={17}
        tintColor={colors.mutedForeground}
        style={styles.icon}
      />
      <ThemedText variant="subheadline" style={styles.label}>
        {label}
      </ThemedText>
      {children}
    </View>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return (
    <ThemedText variant="caption1" tone="muted" style={styles.section}>
      {children.toUpperCase()}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  group: {
    borderRadius: radius.xl,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 44,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 46,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
  },
  icon: {
    width: 20,
    height: 20,
  },
  label: {
    flex: 1,
  },
  section: {
    fontWeight: "500",
    paddingHorizontal: spacing[1],
  },
});
