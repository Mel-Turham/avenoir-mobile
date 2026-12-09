import type { ReactNode } from "react";
import { ScrollView, StyleSheet } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

export function TabScreen({ children }: { children?: ReactNode }) {
  const { colors } = useTheme();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[16],
  },
});
