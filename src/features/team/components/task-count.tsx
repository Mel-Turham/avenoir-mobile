import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";

export function TaskCount({
  value,
  total,
  large = false,
}: {
  value: number;
  total?: number;
  large?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <View
      style={styles.tasks}
      accessibilityLabel={
        total === undefined
          ? `${value} tâches ouvertes`
          : `${value} tâches effectuées sur ${total}`
      }
    >
      <SymbolView
        name={{ ios: "pencil.and.list.clipboard", android: "assignment" }}
        size={large ? 16 : 13}
        tintColor={colors.mutedForeground}
      />
      <ThemedText
        variant={large ? "subheadline" : "footnote"}
        tone="muted"
        style={styles.count}
      >
        {total === undefined ? value : `${value}/${total}`}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  tasks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  count: {
    fontVariant: ["tabular-nums"],
  },
});
