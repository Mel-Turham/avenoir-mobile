import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, surfaces } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";

export function useDetailSurfaces() {
  const { colors, scheme } = useTheme();
  return {
    screen: scheme === "dark" ? colors.background : colors.muted,
    card: surfaces[scheme].group,
  };
}

export function DetailScreen({ children }: { children: ReactNode }) {
  const tones = useDetailSurfaces();

  return (
    <>
      <Stack.Screen
        options={{
          title: "",
          headerLargeTitle: false,
          headerTransparent: true,
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: tones.screen }}
        contentContainerStyle={styles.screen}
      >
        {children}
      </ScrollView>
    </>
  );
}

export function DetailHero({
  avatar,
  title,
  subtitle,
  subtitleColor,
}: {
  avatar: ReactNode;
  title: string;
  subtitle: string;
  subtitleColor?: string;
}) {
  return (
    <View style={styles.hero}>
      {avatar}
      <ThemedText
        variant="title2"
        style={styles.title}
        accessibilityRole="header"
      >
        {title}
      </ThemedText>
      <ThemedText
        variant="subheadline"
        tone="muted"
        style={[styles.center, subtitleColor ? { color: subtitleColor } : null]}
      >
        {subtitle}
      </ThemedText>
    </View>
  );
}

export type DetailAction = {
  key: string;
  label: string;
  icon: Glyph;
  destructive?: boolean;
  onPress: () => void;
};

export function DetailActions({ actions }: { actions: DetailAction[] }) {
  const { colors } = useTheme();
  const tones = useDetailSurfaces();

  return (
    <View style={styles.actions}>
      {actions.map((action) => {
        const tint = action.destructive ? colors.destructive : colors.primary;
        return (
          <Pressable
            key={action.key}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={action.onPress}
            style={({ pressed }) => [
              styles.action,
              { backgroundColor: tones.card },
              pressed && { opacity: 0.6 },
            ]}
          >
            <SymbolView name={action.icon} size={19} tintColor={tint} />
            <ThemedText
              variant="caption1"
              numberOfLines={1}
              style={[styles.actionLabel, { color: tint }]}
            >
              {action.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function DetailSection({
  label,
  trailing,
  children,
}: {
  label?: string;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      {label || trailing ? (
        <View style={styles.sectionHead}>
          {label ? (
            <ThemedText variant="footnote" tone="muted" style={styles.label}>
              {label.toUpperCase()}
            </ThemedText>
          ) : null}
          {trailing}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function DetailCard({
  children,
  padded = false,
}: {
  children: ReactNode;
  padded?: boolean;
}) {
  const tones = useDetailSurfaces();

  return (
    <View
      style={[
        styles.card,
        padded && styles.padded,
        { backgroundColor: tones.card },
      ]}
    >
      {children}
    </View>
  );
}

export function TextLink({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon?: Glyph;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={styles.textLink}
    >
      {icon ? (
        <SymbolView name={icon} size={15} tintColor={colors.primary} />
      ) : null}
      <ThemedText
        variant="subheadline"
        style={[styles.strong, { color: colors.primary }]}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function TintedPill({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: Glyph;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: withAlpha(colors.primary, 0.12) },
        pressed && { opacity: 0.6 },
      ]}
    >
      <SymbolView name={icon} size={14} tintColor={colors.primary} />
      <ThemedText
        variant="subheadline"
        style={[styles.strong, { color: colors.primary }]}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[16],
  },
  hero: {
    alignItems: "center",
    gap: spacing[1],
    marginTop: spacing[2],
  },
  title: {
    fontWeight: "700",
    marginTop: spacing[3],
    textAlign: "center",
  },
  center: {
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: spacing[2],
  },
  action: {
    flex: 1,
    alignItems: "center",
    gap: spacing[1],
    paddingVertical: spacing[3],
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
  actionLabel: {
    fontWeight: "600",
  },
  section: {
    gap: spacing[1.5],
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
  },
  label: {
    fontWeight: "500",
  },
  card: {
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
  padded: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  textLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  strong: {
    fontWeight: "600",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
  },
});
