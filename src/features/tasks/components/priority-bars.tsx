import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

import { priorityMeta } from "../helpers/meta";
import type { TaskPriority } from "../types";

const heights = [5, 8, 11];

export function PriorityBars({ priority }: { priority: TaskPriority }) {
  const { colors } = useTheme();
  const meta = priorityMeta[priority];
  const color = colors.system[meta.color];

  return (
    <View
      accessible
      accessibilityLabel={`Priorité ${meta.label.toLowerCase()}`}
      style={styles.bars}
    >
      {heights.map((height, index) => (
        <View
          key={height}
          style={[
            styles.bar,
            {
              height,
              backgroundColor:
                index < meta.level && priority !== "low"
                  ? color
                  : withAlpha(colors.mutedForeground, 0.35),
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 1.5,
    height: 11,
  },
  bar: {
    width: 3,
    borderRadius: 1,
  },
});
