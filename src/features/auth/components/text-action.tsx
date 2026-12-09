import { Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { controlHeight } from "@/shared/theme";

type TextActionProps = {
  title: string;
  onPress?: () => void;
  tone?: "default" | "muted" | "primary";
  compact?: boolean;
};

export function TextAction({
  title,
  onPress,
  tone = "default",
  compact = false,
}: TextActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={compact ? 8 : 0}
      style={({ pressed }) => [
        !compact && styles.action,
        { opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <ThemedText
        variant={compact ? "subheadline" : "headline"}
        tone={tone}
        style={compact ? styles.compact : undefined}
      >
        {title}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: {
    height: controlHeight.md,
    alignItems: "center",
    justifyContent: "center",
  },
  compact: {
    fontWeight: "500",
  },
});
