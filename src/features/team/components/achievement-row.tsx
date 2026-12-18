import { useTheme } from "@/shared/hooks/use-theme";

import type { Achievement } from "../types";
import { ActivityRow } from "./activity-list";

export function shortDay(date: Date) {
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

  return (
    <ActivityRow
      color={colors.system[item.color]}
      title={item.title}
      detail={[
        item.categoryName,
        shortDay(item.date),
        item.onTime === false ? "en retard" : null,
      ]
        .filter(Boolean)
        .join(" · ")}
      onPress={item.archived ? undefined : onPress}
    />
  );
}
