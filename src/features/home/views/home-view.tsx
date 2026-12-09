import { router, Stack } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";

import { useEvents } from "@/features/calendar";
import { categoryMeta, toKey } from "@/features/tasks";
import { useWorkspace } from "@/features/workspace";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { AccountMenu } from "../components/account-menu";
import { AgendaCard } from "../components/agenda-card";
import { HomeToolbar } from "../components/home-toolbar";
import { KpiGrid } from "../components/kpi-grid";
import { PriorityTasksCard } from "../components/priority-tasks-card";
import { TeamNowCard } from "../components/team-now-card";
import { WeekLoadCard } from "../components/week-load-card";
import { WeekSplitCard } from "../components/week-split-card";
import { formatToday } from "../helpers/format";
import {
  agenda,
  categories,
  currentUser,
  kpis,
  people,
  priorityTasks,
  split,
  splitSummary,
  taskProgress,
  team,
  unreadNotifications,
  week,
  weekSummary,
} from "../helpers/mock-data";

export function HomeView() {
  const { colors } = useTheme();
  const { workspace } = useWorkspace();
  const isTeam = workspace.kind === "team";
  const me = people[currentUser.person];
  const { events } = useEvents();
  const today = toKey(new Date());
  const schedule = [
    ...agenda,
    ...events
      .filter((event) => event.date === today && !event.allDay)
      .map((event) => ({
        id: event.id,
        title: event.title,
        start: event.start ?? "",
        end: event.end ?? "",
        place: event.location ?? "",
        color: categoryMeta[event.categoryId].color,
        status: "upcoming" as const,
      })),
  ].sort((a, b) => a.start.localeCompare(b.start));

  return (
    <>
      <Stack.Screen options={{ title: `Bonjour, ${currentUser.firstName}` }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.View hidesSharedBackground>
          <HomeToolbar
            unread={unreadNotifications}
            onCreate={() => router.push("/home/create")}
            profile={
              <AccountMenu
                person={me}
                email={currentUser.email}
                onNavigate={(target) => {
                  if (target === "settings") router.push("/settings");
                  if (target === "profile") {
                    router.push({
                      pathname: "/settings/[section]",
                      params: { section: "profile" },
                    });
                  }
                }}
                onSignOut={() => router.replace("/sign-in")}
              />
            }
          />
        </Stack.Toolbar.View>
      </Stack.Toolbar>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
      >
        <ThemedText variant="footnote" tone="muted" style={styles.eyebrow}>
          {formatToday()}
        </ThemedText>
        <KpiGrid items={kpis} />
        <AgendaCard
          events={schedule}
          onOpenCalendar={() => router.navigate("/calendar")}
        />
        <PriorityTasksCard
          tasks={
            isTeam
              ? priorityTasks
              : priorityTasks.filter(
                  (task) => task.owner === currentUser.person,
                )
          }
          progress={taskProgress}
          subtitle={
            isTeam ? "Les plus urgentes de l’équipe" : "Vos plus urgentes"
          }
          onSeeAll={() => router.navigate("/tasks")}
        />
        <WeekLoadCard days={week} summary={weekSummary} />
        {isTeam ? <TeamNowCard members={team} /> : null}
        <WeekSplitCard
          days={split}
          categories={categories}
          summary={splitSummary}
        />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[8],
  },
  eyebrow: {
    fontWeight: "500",
  },
});
