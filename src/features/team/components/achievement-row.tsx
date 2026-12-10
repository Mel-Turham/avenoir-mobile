import { useTheme } from "@/shared/hooks/use-theme";
import { formatDuration } from "@/shared/utils/time";

import type { Achievement } from "../types";
import { ActivityRow } from "./activity-list";

export function dayLabel(date: Date) {
  return date.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function AchievementRow({
  item,
  onPress,
}: {
  item: Achievement;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  if (item.kind === "event") {
    return (
      <ActivityRow
        marker="bar"
        color={colors.system[item.color]}
        title={item.title}
        detail={[
          dayLabel(item.date),
          item.minutes ? formatDuration(item.minutes) : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        onPress={onPress}
      />
    );
  }

  return (
    <ActivityRow
      marker="check"
      color={colors.system[item.color]}
      title={item.title}
      detail={item.date ? `Tâche · ${dayLabel(item.date)}` : "Tâche"}
      onPress={onPress}
    />
  );
}
