import { router, Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { useSettings } from "@/features/settings";
import { SkeletonLine } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import {
  HatchedBarChart,
  HatchedBarChartSkeleton,
} from "@/shared/components/molecules/hatched-bar-chart";
import {
  KpiStrip,
  KpiStripSkeleton,
} from "@/shared/components/molecules/kpi-strip";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { Surface } from "@/shared/components/molecules/surface";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";

import { AchievementRow } from "../components/achievement-row";
import {
  ActivityList,
  ActivityListSkeleton,
} from "../components/activity-list";
import { summarizeActivity } from "../helpers/activity";
import { useMyActivity } from "../hooks/use-my-activity";
import type { ActivityPeriod } from "../types";

const previewCount = 5;

const roundedFont = Platform.select({
  ios: "ui-rounded",
  default: undefined,
});

const periods: Record<
  ActivityPeriod,
  { label: string; current: string; previous: string; step: number }
> = {
  week: {
    label: "Semaine",
    current: "Cette semaine",
    previous: "la semaine dernière",
    step: 4,
  },
  month: {
    label: "Mois",
    current: "Ce mois-ci",
    previous: "le mois dernier",
    step: 8,
  },
  year: {
    label: "Année",
    current: "Cette année",
    previous: "l’an dernier",
    step: 40,
  },
};

function plural(count: number, word: string) {
  return `${count} ${word}${count > 1 ? "s" : ""}`;
}

export function MyActivityView() {
  const { loading, reload } = useFirstLoad("my-activity");
  const refresh = usePullRefresh(reload);
  const { colors } = useTheme();
  const { settings } = useSettings();
  const { achievements, completions, now } = useMyActivity();
  const [period, setPeriod] = useState<ActivityPeriod>("week");
  const meta = periods[period];

  const summary = useMemo(
    () =>
      summarizeActivity({
        completions,
        period,
        now,
        weekStartsOn: settings.weekStartsOn,
      }),
    [completions, period, now, settings.weekStartsOn],
  );

  const done = achievements.filter(
    (item) =>
      item.date.getTime() >= summary.range.start.getTime() &&
      item.date.getTime() < summary.range.end.getTime(),
  );
  const delta = summary.total - summary.previous;
  const trend =
    delta > 0
      ? {
          icon: { ios: "arrow.up.right", android: "trending_up" } as const,
          color: colors.system.green,
          text: `${delta} de plus qu’à ce stade ${meta.previous}`,
        }
      : delta < 0
        ? {
            icon: {
              ios: "arrow.down.right",
              android: "trending_down",
            } as const,
            color: colors.system.orange,
            text: `${-delta} de moins qu’à ce stade ${meta.previous}`,
          }
        : {
            icon: { ios: "equal", android: "drag_handle" } as const,
            color: colors.mutedForeground,
            text: `Autant qu’à ce stade ${meta.previous}`,
          };

  return (
    <>
      <Stack.Screen options={{ title: "Mon activité" }} />
      <ScrollView
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.scroll}
      >
        <SegmentedControl
          value={period}
          onChange={setPeriod}
          options={(Object.keys(periods) as ActivityPeriod[]).map((value) => ({
            value,
            label: periods[value].label,
          }))}
        />
        {loading ? (
          <>
            <KpiStripSkeleton />
            <Surface style={styles.card}>
              <View style={styles.summary}>
                <SkeletonLine variant="subheadline" width={110} />
                <View style={[styles.total, styles.skeletonTotal]}>
                  <SkeletonLine variant="largeTitle" width={44} />
                  <SkeletonLine variant="body" width={130} />
                </View>
                <SkeletonLine variant="footnote" width={150} />
              </View>
              <HatchedBarChartSkeleton />
            </Surface>
            <ActivityListSkeleton />
          </>
        ) : (
          <>
            <KpiStrip
              items={[
                {
                  key: "streak",
                  label: "Série",
                  value: plural(summary.streak, "jour"),
                  caption: summary.streak
                    ? "d’affilée avec une tâche terminée"
                    : "Terminez une tâche pour la lancer",
                  icon: { ios: "flame.fill", android: "local_fire_department" },
                  color: "orange",
                },
                {
                  key: "on-time",
                  label: "À l’heure",
                  value:
                    summary.onTime === null
                      ? "—"
                      : `${Math.round(summary.onTime * 100)} %`,
                  caption: "terminées avant l’échéance",
                  icon: { ios: "clock.fill", android: "schedule" },
                  color: "green",
                },
                {
                  key: "priority",
                  label: "Prioritaires",
                  value: String(summary.highPriority),
                  caption: "tâches haute priorité bouclées",
                  icon: { ios: "flag.fill", android: "flag" },
                  color: "red",
                },
                {
                  key: "rhythm",
                  label: "Rythme",
                  value: summary.perActiveDay.toLocaleString("fr-FR", {
                    maximumFractionDigits: 1,
                  }),
                  caption: `tâches par jour actif · ${plural(summary.activeDays, "jour")}`,
                  icon: { ios: "bolt.fill", android: "bolt" },
                  color: "blue",
                },
              ]}
            />

            <Surface style={styles.card}>
              <View style={styles.summary}>
                <ThemedText variant="subheadline" tone="muted">
                  {meta.current}
                </ThemedText>
                <View style={styles.total}>
                  <ThemedText variant="largeTitle" style={styles.count}>
                    {summary.total}
                  </ThemedText>
                  <ThemedText variant="body" tone="muted">
                    {summary.total > 1 ? "tâches terminées" : "tâche terminée"}
                  </ThemedText>
                </View>
                <View style={styles.trend}>
                  <SymbolView
                    name={trend.icon}
                    size={13}
                    weight="semibold"
                    tintColor={trend.color}
                  />
                  <ThemedText variant="footnote" style={{ color: trend.color }}>
                    {trend.text}
                  </ThemedText>
                </View>
              </View>
              <HatchedBarChart
                key={period}
                bars={summary.bars}
                step={meta.step}
                formatTick={(value) => String(Math.round(value))}
                formatValue={(value) => plural(value, "tâche")}
              />
            </Surface>

            <ActivityList
              title="Réalisé"
              empty="Les tâches que vous terminez apparaîtront ici."
              onShowAll={
                done.length > previewCount
                  ? () =>
                      router.push({
                        pathname: "/home/achievements",
                        params: { period },
                      })
                  : undefined
              }
            >
              {done.slice(0, previewCount).map((item) => (
                <AchievementRow
                  key={item.key}
                  item={item}
                  onPress={() =>
                    router.push({
                      pathname: "/home/achievements",
                      params: { focus: item.key, period },
                    })
                  }
                />
              ))}
            </ActivityList>
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[1],
    paddingBottom: screenBottom,
  },
  card: {
    gap: spacing[5],
    padding: spacing[4],
  },
  summary: {
    gap: spacing[1],
  },
  total: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing[2],
  },
  count: {
    fontFamily: roundedFont,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  skeletonTotal: {
    alignItems: "center",
  },
  trend: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
});
