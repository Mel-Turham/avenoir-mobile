import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Avatar } from "@/shared/components/atoms/avatar";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, type SystemColor, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { people } from "../helpers/mock-data";
import type { Priority, PriorityTask } from "../types";
import { HomeCard } from "./home-card";

const priorities: Record<Priority, { label: string; color: SystemColor }> = {
  urgent: { label: "Urgente", color: "red" },
  high: { label: "Haute", color: "orange" },
  medium: { label: "Moyenne", color: "blue" },
};

type PriorityTasksCardProps = {
  tasks: PriorityTask[];
  progress: { done: number; total: number };
  subtitle: string;
  onSeeAll?: () => void;
};

export function PriorityTasksCard({
  tasks,
  progress,
  subtitle,
  onSeeAll,
}: PriorityTasksCardProps) {
  const { colors } = useTheme();
  const [done, setDone] = useState<string[]>([]);
  const completed = progress.done + done.length;

  function toggle(id: string) {
    setDone((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  return (
    <HomeCard
      title="Tâches prioritaires"
      subtitle={subtitle}
      action="Tout voir"
      onAction={onSeeAll}
    >
      {tasks.map((task) => {
        const priority = priorities[task.priority];
        const tone = colors.system[priority.color];
        const checked = done.includes(task.id);

        return (
          <View key={task.id} style={styles.row}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              accessibilityLabel={task.title}
              hitSlop={spacing[2]}
              onPress={() => toggle(task.id)}
            >
              <SymbolView
                name={
                  checked
                    ? { ios: "checkmark.circle.fill", android: "check_circle" }
                    : { ios: "circle", android: "radio_button_unchecked" }
                }
                size={22}
                tintColor={
                  checked ? colors.system.green : colors.mutedForeground
                }
              />
            </Pressable>
            <View style={styles.text}>
              <ThemedText
                variant="subheadline"
                numberOfLines={1}
                tone={checked ? "muted" : "default"}
                style={[styles.title, checked && styles.struck]}
              >
                {task.title}
              </ThemedText>
              <View style={styles.meta}>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: withAlpha(tone, colors.tint) },
                  ]}
                >
                  <ThemedText
                    variant="caption1"
                    style={[styles.badgeText, { color: tone }]}
                  >
                    {priority.label}
                  </ThemedText>
                </View>
                <ThemedText
                  variant="caption1"
                  tone={task.overdue ? "destructive" : "muted"}
                  style={task.overdue ? styles.title : undefined}
                >
                  {task.due}
                </ThemedText>
              </View>
            </View>
            <Avatar
              initials={people[task.owner].initials}
              color={people[task.owner].color}
            />
          </View>
        );
      })}
      <View style={styles.footer}>
        <View style={[styles.track, { backgroundColor: colors.secondary }]}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: colors.system.green,
                width: `${(completed / progress.total) * 100}%`,
              },
            ]}
          />
        </View>
        <ThemedText variant="footnote" tone="muted">
          {completed}/{progress.total} terminées
        </ThemedText>
      </View>
    </HomeCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: 10,
  },
  text: {
    flex: 1,
    gap: spacing[1],
  },
  title: {
    fontWeight: "500",
  },
  struck: {
    textDecorationLine: "line-through",
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  badge: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[0.5],
    borderRadius: radius.full,
  },
  badgeText: {
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingTop: 10,
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
});
