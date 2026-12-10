import { router, Stack } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { KpiGrid } from "@/shared/components/molecules/kpi-grid";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { formatDuration } from "@/shared/utils/time";

import { AchievementRow } from "../components/achievement-row";
import { ActivityList } from "../components/activity-list";
import { PerformanceCard } from "../components/performance-card";
import { WeekCard } from "../components/week-card";
import { useMyActivity } from "../hooks/use-my-activity";

const previewCount = 5;

export function MyActivityView() {
  const { colors } = useTheme();
  const { stats, now } = useMyActivity();

  return (
    <>
      <Stack.Screen options={{ title: "Mon activité" }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.scroll}
      >
        <ThemedText variant="subheadline" tone="muted">
          Vos performances sur vos tâches et votre semaine.
        </ThemedText>

        <PerformanceCard stats={stats} />

        <KpiGrid
          items={[
            {
              key: "done",
              label: "Terminées",
              value: String(stats.doneTasks),
              caption: `sur ${stats.totalTasks} tâches`,
              icon: { ios: "checkmark.circle.fill", android: "check_circle" },
              color: "green",
            },
            {
              key: "overdue",
              label: "En retard",
              value: String(stats.overdue),
              caption: stats.overdue ? "échéances dépassées" : "aucun retard",
              icon: {
                ios: "exclamationmark.circle.fill",
                android: "error",
              },
              color: stats.overdue ? "red" : "gray",
            },
            {
              key: "week",
              label: "Échéances tenues",
              value: `${stats.doneThisWeek}/${stats.dueThisWeek}`,
              caption: "prévues cette semaine",
              icon: { ios: "flag.checkered", android: "flag" },
              color: "purple",
            },
            {
              key: "held",
              label: "Événements tenus",
              value: String(stats.heldEvents),
              caption: `${formatDuration(stats.spentMinutes)} passées`,
              icon: { ios: "calendar", android: "calendar_today" },
              color: "blue",
            },
          ]}
        />

        <WeekCard
          weekDays={stats.weekDays}
          dailyMinutes={stats.dailyMinutes}
          total={stats.spentMinutes}
          now={now}
        />

        <ActivityList
          title="Réalisé"
          empty="Rien d’accompli pour l’instant cette semaine."
          onShowAll={
            stats.achievements.length > previewCount
              ? () => router.push("/home/achievements")
              : undefined
          }
        >
          {stats.achievements.slice(0, previewCount).map((item) => (
            <AchievementRow
              key={item.key}
              item={item}
              onPress={() =>
                router.push({
                  pathname: "/home/achievements",
                  params: { focus: item.key },
                })
              }
            />
          ))}
        </ActivityList>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[1],
    paddingBottom: spacing[16],
  },
});
