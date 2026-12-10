import { router, Stack } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";

import { categoryOf, useEvents } from "@/features/calendar";
import { useWorkspace } from "@/features/workspace";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { KpiGrid } from "@/shared/components/molecules/kpi-grid";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { AccountMenu } from "../components/account-menu";
import { AgendaCard } from "../components/agenda-card";
import { HomeToolbar } from "../components/home-toolbar";
import { PriorityTasksCard } from "../components/priority-tasks-card";
import { TeamNowCard } from "../components/team-now-card";
import { WeekLoadCard } from "../components/week-load-card";
import { WeekSplitCard } from "../components/week-split-card";
import { formatToday } from "../helpers/format";
import {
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
import type { AgendaEvent } from "../types";

function clock(date: Date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function HomeView() {
  const { colors } = useTheme();
  const { workspace } = useWorkspace();
  const isTeam = workspace.kind === "team";
  const me = people[currentUser.person];
  const { events } = useEvents();
  const now = new Date();
  const schedule: AgendaEvent[] = events
    .filter(
      (event) =>
        !event.allDay && event.start.toDateString() === now.toDateString(),
    )
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .map((event) => {
      const startMs = event.start.getTime();
      const endMs = event.end.getTime();
      const live = startMs <= now.getTime() && now.getTime() < endMs;
      return {
        id: event.id,
        title: event.title,
        start: clock(event.start),
        end: clock(event.end),
        place: event.location ?? "",
        color: categoryOf(event.categoryId).color,
        status: live ? "live" : endMs <= now.getTime() ? "past" : "upcoming",
        progress: live
          ? (now.getTime() - startMs) / (endMs - startMs)
          : undefined,
      };
    });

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
                  if (target === "categories") router.push("/home/categories");
                  if (target === "team") {
                    router.push(isTeam ? "/home/team" : "/home/activity");
                  }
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
