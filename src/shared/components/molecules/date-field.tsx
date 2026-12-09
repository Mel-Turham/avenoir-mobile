import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import type { DateFieldProps } from "./date-field.types";

export function DateField({ value, mode }: DateFieldProps) {
  const { scheme } = useTheme();
  const label =
    mode === "date"
      ? value.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
      : value.toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        });

  return (
    <View style={[styles.pill, { backgroundColor: groupedFill[scheme] }]}>
      <ThemedText variant="subheadline">{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: radius.md,
  },
});
