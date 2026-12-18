import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import {
  Skeleton,
  SkeletonCircle,
  SkeletonLine,
  SkeletonRing,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import type { TeamEntry } from "../types";
import { LoadRing } from "./load-ring";
import { MemberAvatar } from "./member-avatar";
import { MemberLink } from "./member-link";
import type { MemberActions } from "./member-menu";
import { RoleBadge } from "./role-badge";
import { TaskCount } from "./task-count";

export function MemberRow({
  entry,
  actions,
}: {
  entry: TeamEntry;
  actions: MemberActions;
}) {
  const { colors } = useTheme();
  const { member, role, stats } = entry;

  return (
    <MemberLink entry={entry} actions={actions}>
      <View
        accessibilityLabel={`${member.name}, ${stats.activity}`}
        style={[styles.row, { backgroundColor: colors.card }]}
      >
        <MemberAvatar member={member} size={40} />
        <View style={styles.identity}>
          <View style={styles.name}>
            <ThemedText variant="body" numberOfLines={1} style={styles.shrink}>
              {member.name}
            </ThemedText>
            {role !== "member" ? <RoleBadge role={role} /> : null}
          </View>
          <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
            {member.role} · {stats.activity}
          </ThemedText>
        </View>
        <TaskCount value={stats.openTasks} />
        <LoadRing value={stats.load} size={38} stroke={3.5} />
        <SymbolView
          name={{ ios: "chevron.right", android: "chevron_right" }}
          size={12}
          weight="semibold"
          tintColor={colors.placeholder}
        />
      </View>
    </MemberLink>
  );
}

const memberWidths = ["52%", "40%", "60%", "46%", "56%", "44%"] as const;

export function MemberRowSkeleton({ index }: { index: number }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { backgroundColor: colors.card }]}>
      <SkeletonCircle size={40} />
      <View style={styles.identity}>
        <SkeletonLine width={memberWidths[index % memberWidths.length]} />
        <SkeletonLine variant="footnote" width="68%" />
      </View>
      <Skeleton width={30} height={16} radius={radius.sm} />
      <SkeletonRing size={38} stroke={3.5} />
      <Skeleton width={7} height={12} radius={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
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
});
