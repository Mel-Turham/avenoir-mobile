import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { people } from "@/shared/data/people";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import { priorityMeta, priorityOrder } from "../helpers/meta";
import type { PeriodFilter, TaskFilters, TaskPriority } from "../types";

const periods: { value: PeriodFilter; label: string }[] = [
  { value: "today", label: "Aujourd’hui" },
  { value: "week", label: "Cette semaine" },
  { value: "month", label: "Ce mois-ci" },
  { value: "all", label: "Toutes les dates" },
];

export const defaultFilters: TaskFilters = {
  period: "week",
  assignee: "all",
  priority: "all",
};

type FilterBarProps = {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
};

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const { colors, scheme } = useTheme();
  const active =
    Number(filters.period !== "all") +
    Number(filters.assignee !== "all") +
    Number(filters.priority !== "all");

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.bar}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Effacer les filtres, ${active} actifs`}
        onPress={() =>
          onChange({ period: "all", assignee: "all", priority: "all" })
        }
        style={[styles.reset, { backgroundColor: groupedFill[scheme] }]}
      >
        <SymbolView
          name={{ ios: "line.3.horizontal.decrease", android: "filter_list" }}
          size={15}
          tintColor={colors.foreground}
        />
        {active > 0 ? (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <ThemedText
              variant="caption2"
              style={[styles.badgeText, { color: colors.primaryForeground }]}
            >
              {active}
            </ThemedText>
          </View>
        ) : null}
      </Pressable>
      <SelectMenu
        variant="chip"
        accessibilityLabel="Période"
        value={filters.period}
        active={filters.period !== "all"}
        options={periods}
        onChange={(period) => onChange({ ...filters, period })}
      />
      <SelectMenu
        variant="chip"
        accessibilityLabel="Assignée"
        value={filters.assignee}
        active={filters.assignee !== "all"}
        label={filters.assignee === "all" ? "Assignée" : undefined}
        options={[
          { value: "all", label: "Tout le monde" },
          ...Object.values(people).map((person) => ({
            value: person.id,
            label: person.name,
          })),
        ]}
        onChange={(assignee) => onChange({ ...filters, assignee })}
      />
      <SelectMenu<TaskPriority | "all">
        variant="chip"
        accessibilityLabel="Priorité"
        value={filters.priority}
        active={filters.priority !== "all"}
        label={filters.priority === "all" ? "Priorité" : undefined}
        options={[
          { value: "all", label: "Toutes" },
          ...[...priorityOrder].reverse().map((priority) => ({
            value: priority,
            label: priorityMeta[priority].label,
          })),
        ]}
        onChange={(priority) => onChange({ ...filters, priority })}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    overflow: "visible",
  },
  bar: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[1.5],
  },
  reset: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 15,
    height: 15,
    borderRadius: 7.5,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: "700",
  },
});
