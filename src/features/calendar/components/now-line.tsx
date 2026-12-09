import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";

export function NowLine({
  label,
  inset = 44,
}: {
  label: string;
  inset?: number;
}) {
  const { colors } = useTheme();
  const red = colors.system.red;

  return (
    <View style={styles.line} accessibilityLabel={`Maintenant, ${label}`}>
      <ThemedText
        variant="caption2"
        style={[styles.label, { width: inset, color: red }]}
      >
        {label}
      </ThemedText>
      <View style={[styles.dot, { backgroundColor: red }]} />
      <View style={[styles.rule, { backgroundColor: red }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: "row",
    alignItems: "center",
  },
  label: {
    textAlign: "right",
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    paddingRight: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  rule: {
    flex: 1,
    height: 1.5,
  },
});
