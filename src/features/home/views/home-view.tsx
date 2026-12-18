import { router, Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";

import { isSameDay, useEvents, WeekStrip, weekDays } from "@/features/calendar";
import { useUnreadNotifications } from "@/features/notifications";
import { useSettings } from "@/features/settings";
import { useWorkspace } from "@/features/workspace";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";

import { AccountMenu } from "../components/account-menu";
import { DayHeroCard } from "../components/day-hero-card";
import {
  DayHeroSkeleton,
  HoursChartSkeleton,
  UpcomingSkeleton,
} from "../components/home-skeletons";
import { HomeToolbar } from "../components/home-toolbar";
import { HoursChartCard } from "../components/hours-chart-card";
import { type QuickAction, QuickActions } from "../components/quick-actions";
import { TeamNowCard } from "../components/team-now-card";
import { UpcomingList } from "../components/upcoming-list";
import { WeekSplitCard } from "../components/week-split-card";
import {
  countByDay,
  dayCapacityHours,
  dayLabel,
  summarizeDay,
} from "../helpers/day";
import {
  categories,
  currentUser,
  monthHours,
  people,
  split,
  splitSummary,
  team,
  week,
} from "../helpers/mock-data";

export function HomeView() {
  const { colors } = useTheme();
  const { workspace } = useWorkspace();
  const { loading, reload } = useFirstLoad(`home-${workspace.id}`);
  const refresh = usePullRefresh(reload);
  const isTeam = workspace.kind === "team";
  const me = people[currentUser.person];
  const { events } = useEvents();
  const [now] = useState(() => new Date());
  const [selected, setSelected] = useState(now);
  const { settings } = useSettings();
  const days = weekDays(now, settings.weekStartsOn);
  const day = summarizeDay(events, selected, now, settings.timeFormat);
  const label = dayLabel(selected, now);
  const isToday = isSameDay(selected, now);
  const unreadNotifications = useUnreadNotifications();

  return (
    <>
      <Stack.Screen options={{ title: `Bonjour, ${currentUser.firstName}` }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.View hidesSharedBackground>
          <HomeToolbar
            unread={unreadNotifications}
            onNotifications={() => router.push("/home/notifications")}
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
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
      >
        <WeekStrip
          days={days}
          selected={selected}
          counts={countByDay(events, days)}
          onSelect={setSelected}
        />
        {loading ? (
          <DayHeroSkeleton />
        ) : (
          <DayHeroCard
            label={label}
            planned={day.planned}
            capacity={dayCapacityHours}
            remaining={day.remaining}
            done={day.done}
            total={day.total}
          />
        )}
        <QuickActions
          actions={[
            {
              key: "event",
              color: "red",
              label: "Événement",
              icon: { ios: "calendar.badge.plus", android: "event" },
              onPress: () =>
                router.push({
                  pathname: "/home/create",
                  params: { kind: "event" },
                }),
            },
            {
              key: "categories",
              color: "indigo",
              label: "Catégories",
              icon: { ios: "square.grid.2x2.fill", android: "category" },
              onPress: () => router.push("/home/categories"),
            },
            ...((isTeam
              ? [
                  {
                    key: "team",
                    color: "green",
                    label: "Équipe",
                    icon: { ios: "person.2.fill", android: "groups" },
                    onPress: () => router.push("/home/team"),
                  },
                  {
                    key: "invite",
                    color: "orange",
                    label: "Inviter",
                    icon: { ios: "person.badge.plus", android: "person_add" },
                    onPress: () => router.push("/home/invite"),
                  },
                ]
              : [
                  {
                    key: "activity",
                    color: "green",
                    label: "Activité",
                    icon: { ios: "chart.xyaxis.line", android: "monitoring" },
                    onPress: () => router.push("/home/activity"),
                  },
                  {
                    key: "achievements",
                    color: "orange",
                    label: "Succès",
                    icon: { ios: "trophy.fill", android: "emoji_events" },
                    onPress: () => router.push("/home/achievements"),
                  },
                ]) satisfies QuickAction[]),
          ]}
        />
        {loading ? (
          <>
            <UpcomingSkeleton />
            <HoursChartSkeleton />
          </>
        ) : (
          <>
            <UpcomingList
              title={isToday ? "Programme du jour" : label}
              events={day.agenda}
              emptyLabel={
                isToday
                  ? "Plus rien de prévu aujourd’hui"
                  : "Rien de prévu ce jour-là"
              }
              onOpenCalendar={() => router.navigate("/calendar")}
            />
            <HoursChartCard
              week={week.map((item) => ({
                key: item.key,
                label: item.label,
                value: item.hours,
                current: item.today,
              }))}
              month={monthHours}
            />
            <WeekSplitCard
              days={split}
              categories={categories}
              summary={splitSummary}
            />
            {isTeam ? <TeamNowCard members={team} /> : null}
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingBottom: screenBottom,
  },
});
