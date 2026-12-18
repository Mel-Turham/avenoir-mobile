import { router, useLocalSearchParams } from "expo-router";
import { Fragment, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInLeft, FadeInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSettings } from "@/features/settings";
import { TaskDetailView } from "@/features/tasks";
import { Divider } from "@/shared/components/atoms/divider";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, sheetBottom, spacing, surfaces } from "@/shared/theme";
import { startOfDay } from "@/shared/utils/time";
import { AchievementRow } from "../components/achievement-row";
import { ActivityRowSkeleton } from "../components/activity-list";
import { rangeOf } from "../helpers/activity";
import { useMyActivity } from "../hooks/use-my-activity";
import type { Achievement, ActivityPeriod } from "../types";

const dayMs = 86_400_000;

const forward = FadeInRight.duration(220).withInitialValues({
  opacity: 0,
  transform: [{ translateX: 16 }],
});

const backward = FadeInLeft.duration(220).withInitialValues({
  opacity: 0,
  transform: [{ translateX: -16 }],
});

function sectionLabel(date: Date, today: number) {
  const day = startOfDay(date).getTime();
  if (day === today) return "Aujourd’hui";
  if (day === today - dayMs) return "Hier";
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

const skeletonRows = ["r1", "r2", "r3", "r4", "r5"];

export function AchievementsView() {
  const { loading } = useFirstLoad("achievements");
  const { scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { achievements: all, now } = useMyActivity();
  const { settings } = useSettings();
  const { focus, period = "week" } = useLocalSearchParams<{
    focus?: string;
    period?: ActivityPeriod;
  }>();
  const range = rangeOf(period, now, settings.weekStartsOn);
  const achievements = all.filter(
    (item) =>
      item.date.getTime() >= range.start.getTime() &&
      item.date.getTime() < range.end.getTime(),
  );
  const [selectedKey, setSelectedKey] = useState(focus ?? null);
  const selected = achievements.find((item) => item.key === selectedKey);
  const today = startOfDay(now).getTime();
  const back = () => setSelectedKey(null);

  const sections: { label: string; items: Achievement[] }[] = [];
  for (const item of achievements) {
    const label = sectionLabel(item.date, today);
    const last = sections.at(-1);
    if (last?.label === label) last.items.push(item);
    else sections.push({ label, items: [item] });
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.sheet,
        { paddingBottom: insets.bottom + sheetBottom },
      ]}
    >
      {selected ? (
        <Animated.View key={selected.key} entering={forward}>
          <TaskDetailView id={selected.id} onBack={back} />
        </Animated.View>
      ) : (
        <Animated.View entering={backward} style={styles.list}>
          <View style={styles.header}>
            <IconButton
              icon={{ ios: "xmark", android: "close" }}
              accessibilityLabel="Fermer"
              onPress={() => router.back()}
            />
            <ThemedText variant="headline" accessibilityRole="header">
              Réalisé
            </ThemedText>
            <View style={styles.spacer} />
          </View>

          {loading ? (
            <View
              style={[
                styles.group,
                { backgroundColor: surfaces[scheme].group },
              ]}
            >
              {skeletonRows.map((key, index) => (
                <Fragment key={key}>
                  {index > 0 ? <Divider style={styles.divider} /> : null}
                  <ActivityRowSkeleton index={index} />
                </Fragment>
              ))}
            </View>
          ) : sections.length === 0 ? (
            <EmptyState
              illustration="done"
              title="Rien de terminé pour l’instant"
              message="Les tâches que vous cochez sur cette période apparaîtront ici."
            />
          ) : null}
          {(loading ? [] : sections).map((section) => (
            <View key={section.label} style={styles.section}>
              <ThemedText variant="footnote" tone="muted" style={styles.label}>
                {section.label.toUpperCase()}
              </ThemedText>
              <View
                style={[
                  styles.group,
                  { backgroundColor: surfaces[scheme].group },
                ]}
              >
                {section.items.map((item, index) => (
                  <Fragment key={item.key}>
                    {index > 0 ? <Divider style={styles.divider} /> : null}
                    <AchievementRow
                      item={item}
                      onPress={() => setSelectedKey(item.key)}
                    />
                  </Fragment>
                ))}
              </View>
            </View>
          ))}
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  list: {
    gap: spacing[5],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  spacer: {
    width: 36,
  },
  section: {
    gap: spacing[1.5],
  },
  label: {
    fontWeight: "500",
    paddingHorizontal: spacing[1],
  },
  group: {
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
  divider: {
    marginLeft: spacing[4] + 18 + spacing[3],
  },
});
