import { router } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useWorkspace } from "@/features/workspace";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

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
  week,
  weekSummary,
} from "../helpers/mock-data";

const toolbarHeight = 46;

export function HomeView() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { workspace } = useWorkspace();
  const isTeam = workspace.kind === "team";
  const me = people[currentUser.person];

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + toolbarHeight + spacing[1] },
        ]}
      >
        <View style={styles.title}>
          <ThemedText variant="footnote" tone="muted" style={styles.eyebrow}>
            {formatToday()}
          </ThemedText>
          <ThemedText variant="largeTitle" accessibilityRole="header">
            Bonjour, {currentUser.firstName}
          </ThemedText>
        </View>
        <KpiGrid items={kpis} />
        <AgendaCard
          events={agenda}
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
      <View
        pointerEvents="box-none"
        style={[
          styles.header,
          {
            height: insets.top + toolbarHeight + spacing[3],
            paddingTop: insets.top,
            backgroundImage: `linear-gradient(to bottom, ${colors.background} 55%, ${withAlpha(colors.background, 0)} 100%)`,
          },
        ]}
      >
        <HomeToolbar
          unread
          profile={
            <AccountMenu
              person={me}
              email={currentUser.email}
              onNavigate={() => {}}
              onSignOut={() => router.replace("/sign-in")}
            />
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[8],
  },
  title: {
    gap: spacing[0.5],
  },
  eyebrow: {
    fontWeight: "500",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: spacing[4],
  },
});
