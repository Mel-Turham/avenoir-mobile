import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenPadding, spacing } from "@/shared/theme";

export function HomeView() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedText variant="largeTitle">Avenoir</ThemedText>
      <ThemedText tone="muted">Moins de bruit. Plus d’avance.</ThemedText>
      <Pressable
        accessibilityRole="link"
        hitSlop={spacing[3]}
        onPress={() => router.replace("/")}
      >
        <ThemedText tone="primary">Voir l’onboarding</ThemedText>
      </Pressable>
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
