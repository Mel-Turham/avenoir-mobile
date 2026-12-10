import { router, useLocalSearchParams } from "expo-router";
import { Fragment, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInLeft, FadeInRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EventDetailView } from "@/features/calendar";
import { TaskDetailView } from "@/features/tasks";
import { Divider } from "@/shared/components/atoms/divider";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, surfaces } from "@/shared/theme";
import { startOfDay } from "@/shared/utils/time";

import { AchievementRow } from "../components/achievement-row";
import { useMyActivity } from "../hooks/use-my-activity";
import type { Achievement } from "../types";

const dayMs = 86_400_000;

const forward = FadeInRight.duration(220).withInitialValues({
  opacity: 0,
  transform: [{ translateX: 16 }],
});

const backward = FadeInLeft.duration(220).withInitialValues({
  opacity: 0,
  transform: [{ translateX: -16 }],
});

function sectionLabel(date: Date | undefined, today: number) {
  if (!date) return "Sans date";
  const day = startOfDay(date).getTime();
  if (day === today) return "Aujourd’hui";
  if (day === today - dayMs) return "Hier";
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function AchievementsView() {
  const { scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { stats, now } = useMyActivity();
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const [selectedKey, setSelectedKey] = useState(focus ?? null);
  const selected = stats.achievements.find((item) => item.key === selectedKey);
  const today = startOfDay(now).getTime();
  const back = () => setSelectedKey(null);

  const sections: { label: string; items: Achievement[] }[] = [];
  for (const item of stats.achievements) {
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
        { paddingBottom: insets.bottom + spacing[4] },
      ]}
    >
      {selected ? (
        <Animated.View key={selected.key} entering={forward}>
          {selected.kind === "event" ? (
            <EventDetailView id={selected.id} onBack={back} />
          ) : (
            <TaskDetailView id={selected.id} onBack={back} />
          )}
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

          {sections.map((section) => (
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
