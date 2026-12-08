import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { screenPadding, spacing } from "@/theme";

export function Home() {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedText variant="largeTitle">Avenoir</ThemedText>
      <ThemedText tone="muted">Moins de bruit. Plus d'avance.</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    gap: spacing[2],
    padding: screenPadding,
  },
});
