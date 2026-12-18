import { Platform, StyleSheet, View } from "react-native";

import type { TimeFormat } from "@/features/settings";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import {
  type AvatarPerson,
  AvatarStack,
} from "@/shared/components/molecules/avatar-stack";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { mix, withAlpha } from "@/shared/utils/color";

import { type CategoryStats, formatClock } from "../helpers/stats";
import type { Category } from "../types";
import { CategoryMark, categoryMarkSize as markSize } from "./category-mark";
import type { CategoryActions } from "./category-menu";
import { CategoryMore } from "./category-more";

const letters = ["D", "L", "M", "M", "J", "V", "S"];
const shortDays = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const roundedFont = Platform.select({ ios: "ui-rounded", default: undefined });
const chartHeight = 30;

type CategoryCardProps = {
  category: Category;
  stats: CategoryStats;
  weekDays: Date[];
  timeFormat: TimeFormat;
  actions: CategoryActions;
  people: AvatarPerson[];
};

export function CategoryCard({
  category,
  stats,
  weekDays,
  timeFormat,
  actions,
  people: everyone,
}: CategoryCardProps) {
  const { colors, scheme } = useTheme();
  const dark = scheme === "dark";
  const accent = colors.system[category.color];
  const base = dark ? colors.card : colors.background;
  const peak = Math.max(...stats.dailyMinutes, 1);
  const people = everyone.filter((person) =>
    stats.peopleIds.includes(person.id),
  );
  const next = stats.nextEvent;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: mix(accent, base, dark ? 0.2 : 0.1) },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.mark}>
          <CategoryMark category={category} />
        </View>
        <ThemedText variant="headline" numberOfLines={1} style={styles.flex}>
          {category.name}
        </ThemedText>
        <View
          style={[
            styles.share,
            { backgroundColor: withAlpha(accent, dark ? 0.24 : 0.16) },
          ]}
        >
          <ThemedText
            variant="caption1"
            style={[styles.shareText, { color: accent }]}
          >
            {stats.share} % du temps
          </ThemedText>
        </View>
        <CategoryMore category={category} actions={actions} />
      </View>
      {category.description ? (
        <ThemedText
          variant="footnote"
          tone="muted"
          numberOfLines={2}
          style={styles.description}
        >
          {category.description}
        </ThemedText>
      ) : null}

      <View style={styles.body}>
        <View style={styles.chart} accessibilityElementsHidden>
          {stats.dailyMinutes.map((minutes, index) => {
            const day = weekDays[index];
            return (
              <View key={day.toISOString()} style={styles.column}>
                <View style={styles.barSlot}>
                  <View
                    style={[
                      styles.bar,
                      minutes
                        ? {
                            height: Math.max((minutes / peak) * chartHeight, 4),
                            backgroundColor: accent,
                          }
                        : {
                            height: 2,
                            backgroundColor: withAlpha(accent, 0.35),
                          },
                    ]}
                  />
                </View>
                <ThemedText
                  variant="caption2"
                  tone="muted"
                  style={styles.letter}
                >
                  {letters[day.getDay()]}
                </ThemedText>
              </View>
            );
          })}
        </View>
        <View style={styles.counts}>
          <Count value={stats.upcoming} label="à venir" />
          <Count value={stats.weekEvents} label="cette sem." />
          <Count value={stats.openTasks} label="tâches" />
        </View>
      </View>

      <View style={styles.footer}>
        {people.length > 0 ? (
          <AvatarStack people={people} max={3} size={22} />
        ) : null}
        <ThemedText
          variant="caption1"
          tone="muted"
          numberOfLines={1}
          style={[styles.flex, people.length > 0 && styles.next]}
        >
          {next
            ? `Prochain : ${next.title} · ${shortDays[next.start.getDay()]}${next.allDay ? "" : ` ${formatClock(next.start, timeFormat)}`}`
            : "Rien de prévu"}
        </ThemedText>
      </View>
    </View>
  );
}

function Count({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.count}>
      <ThemedText variant="title3" numberOfLines={1} style={styles.countValue}>
        {value}
      </ThemedText>
      <ThemedText variant="caption2" tone="muted" numberOfLines={1}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
    paddingLeft: spacing[4],
    paddingRight: spacing[2],
    borderRadius: radius["3xl"],
    borderCurve: "continuous",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  mark: {
    width: markSize + 2,
    alignItems: "center",
  },
  description: {
    marginTop: -spacing[3],
    paddingLeft: markSize + 2 + spacing[2],
    paddingRight: spacing[2],
  },
  flex: {
    flex: 1,
  },
  share: {
    flexShrink: 0,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  shareText: {
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  body: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: spacing[4],
    paddingRight: spacing[2],
  },
  chart: {
    flexDirection: "row",
    gap: 5,
  },
  column: {
    alignItems: "center",
    gap: 3,
  },
  barSlot: {
    height: chartHeight,
    justifyContent: "flex-end",
  },
  bar: {
    width: 9,
    borderRadius: 2.5,
    borderCurve: "continuous",
  },
  letter: {
    fontSize: 9,
    lineHeight: 11,
  },
  counts: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing[2],
  },
  count: {
    flexShrink: 1,
    minWidth: 0,
    alignItems: "center",
  },
  countValue: {
    fontFamily: roundedFont,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingRight: spacing[2],
  },
  next: {
    textAlign: "right",
  },
});
