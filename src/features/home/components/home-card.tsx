import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

type HomeCardProps = {
  title?: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
  accessory?: ReactNode;
  gap?: number;
  children: ReactNode;
};

export function HomeCard({
  title,
  subtitle,
  action,
  onAction,
  accessory,
  gap = spacing[1],
  children,
}: HomeCardProps) {
  const { colors } = useTheme();

  return (
    <Surface style={[styles.card, { gap }]}>
      {title ? (
        <View style={styles.header}>
          <View style={styles.heading}>
            <ThemedText variant="headline" accessibilityRole="header">
              {title}
            </ThemedText>
            {subtitle ? (
              <ThemedText variant="footnote" tone="muted">
                {subtitle}
              </ThemedText>
            ) : null}
          </View>
          {action ? (
            <Pressable
              accessibilityRole="link"
              onPress={onAction}
              hitSlop={spacing[2]}
              style={({ pressed }) => [
                styles.action,
                { opacity: pressed ? 0.5 : 1 },
              ]}
            >
              <ThemedText variant="subheadline" tone="muted">
                {action}
              </ThemedText>
              <SymbolView
                name={{ ios: "chevron.right", android: "chevron_right" }}
                size={13}
                weight="semibold"
                tintColor={colors.mutedForeground}
              />
            </Pressable>
          ) : null}
          {accessory}
        </View>
      ) : null}
      {children}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing[4],
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
  },
  heading: {
    flex: 1,
    gap: spacing[0.5],
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[0.5],
  },
});
