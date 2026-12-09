import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

export function OrDivider() {
  const { colors } = useTheme();
  const line = [styles.line, { backgroundColor: colors.border }];

  return (
    <View style={styles.divider}>
      <View style={line} />
      <ThemedText variant="footnote" tone="muted">
        ou
      </ThemedText>
      <View style={line} />
    </View>
  );
}

const styles = StyleSheet.create({
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
});
