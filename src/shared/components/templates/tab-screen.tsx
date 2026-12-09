import type { ReactNode } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

type TabScreenProps = {
  title: string;
  children?: ReactNode;
};

export function TabScreen({ title, children }: TabScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing[4] },
      ]}
    >
      <ThemedText variant="largeTitle" accessibilityRole="header">
        {title}
      </ThemedText>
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
