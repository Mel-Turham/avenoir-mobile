import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import {
  Skeleton,
  SkeletonCircle,
  SkeletonLine,
  SkeletonRing,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill, systemTint } from "@/shared/utils/color";
import { formatClock, formatDuration } from "@/shared/utils/time";

import { departmentLabels, statusColors } from "../helpers/members";
import type { TeamEntry } from "../types";
import { LoadRing } from "./load-ring";
import { MemberAvatar } from "./member-avatar";
import { MemberLink } from "./member-link";
import type { MemberActions } from "./member-menu";
import { MemberMore } from "./member-more";
import { RoleBadge } from "./role-badge";

function shortDay(date: Date) {
  return date.toLocaleDateString("fr-FR", { weekday: "short" });
}

export function MemberCard({
  entry,
  actions,
  timeFormat,
}: {
  entry: TeamEntry;
  actions: MemberActions;
  timeFormat: "12h" | "24h";
}) {
  const { colors, scheme } = useTheme();
  const { member, role, stats } = entry;
  const tone = statusColors[member.status];
  const statusTint = systemTint(colors, tone);

  return (
    <MemberLink entry={entry} actions={actions}>
      <Surface style={styles.card}>
        <View style={styles.head}>
          <MemberAvatar member={member} size={48} />
          <View style={styles.identity}>
            <View style={styles.name}>
              <ThemedText
                variant="headline"
                numberOfLines={1}
                style={styles.shrink}
              >
                {member.name}
              </ThemedText>
              {role !== "member" ? <RoleBadge role={role} /> : null}
            </View>
            <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
              {member.role}
              {member.department
                ? ` · ${departmentLabels[member.department]}`
                : ""}
            </ThemedText>
            <View style={styles.status}>
              <View style={[styles.dot, { backgroundColor: statusTint }]} />
              <ThemedText
                variant="footnote"
                numberOfLines={1}
                style={[styles.shrink, { color: statusTint }]}
              >
                {stats.activity}
              </ThemedText>
            </View>
          </View>
          <MemberMore entry={entry} actions={actions} />
        </View>

        <View style={[styles.stats, { backgroundColor: groupedFill[scheme] }]}>
          <LoadRing value={stats.load} />
          <Stat value={formatDuration(stats.weekMinutes)} label="Planifié" />
          <Stat value={String(stats.weekEvents)} label="Événements" />
          <Stat
            value={`${stats.openTasks}/${stats.totalTasks}`}
            label="Tâches"
          />
        </View>

        <View style={styles.footer}>
          <View style={styles.meta}>
            <SymbolView
              name={{ ios: "mappin.and.ellipse", android: "location_on" }}
              size={12}
              tintColor={colors.mutedForeground}
            />
            <ThemedText variant="caption1" tone="muted">
              {member.location}
            </ThemedText>
          </View>
          {stats.nextEvent ? (
            <View style={[styles.meta, styles.shrink]}>
              <SymbolView
                name={{ ios: "calendar", android: "calendar_today" }}
                size={12}
                tintColor={colors.mutedForeground}
              />
              <ThemedText
                variant="caption1"
                tone="muted"
                numberOfLines={1}
                style={styles.shrink}
              >
                {stats.nextEvent.title} · {shortDay(stats.nextEvent.start)}{" "}
                {formatClock(stats.nextEvent.start, timeFormat)}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </Surface>
    </MemberLink>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <ThemedText variant="headline" style={styles.value}>
        {value}
      </ThemedText>
      <ThemedText variant="caption2" tone="muted">
        {label}
      </ThemedText>
    </View>
  );
}

const cardStats = ["planned", "events", "tasks"];

export function MemberCardSkeleton({ index }: { index: number }) {
  const { scheme } = useTheme();
  const names = ["48%", "60%", "42%"] as const;

  return (
    <Surface style={styles.card}>
      <View style={styles.head}>
        <SkeletonCircle size={48} />
        <View style={styles.identity}>
          <SkeletonLine
            variant="headline"
            width={names[index % names.length]}
          />
          <SkeletonLine variant="footnote" width="66%" />
          <SkeletonLine variant="footnote" width="38%" />
        </View>
        <Skeleton width={18} height={4} radius={radius.full} />
      </View>
      <View style={[styles.stats, { backgroundColor: groupedFill[scheme] }]}>
        <SkeletonRing />
        {cardStats.map((key) => (
          <View key={key} style={styles.stat}>
            <SkeletonLine variant="headline" width={40} />
            <SkeletonLine variant="caption2" width={52} />
          </View>
        ))}
      </View>
      <View style={styles.footer}>
        <SkeletonLine variant="caption1" width={84} />
        <SkeletonLine variant="caption1" width={120} />
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[3],
    padding: spacing[4],
  },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  name: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  shrink: {
    flexShrink: 1,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing[3],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  stat: {
    alignItems: "center",
  },
  value: {
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing[3],
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
});
