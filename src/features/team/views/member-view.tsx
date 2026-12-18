import * as Haptics from "expo-haptics";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Fragment, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Divider } from "@/shared/components/atoms/divider";
import {
  Skeleton,
  SkeletonLine,
  SkeletonRing,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { Surface } from "@/shared/components/molecules/surface";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, screenBottom, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { systemTint, withAlpha } from "@/shared/utils/color";
import { formatClock, formatDuration } from "@/shared/utils/time";

import { shortDay } from "../components/achievement-row";
import { LoadRing } from "../components/load-ring";
import { MemberAvatar } from "../components/member-avatar";
import { memberLinks } from "../components/member-menu";
import { RoleBadge } from "../components/role-badge";
import {
  CURRENT_MEMBER_ID,
  departmentLabels,
  roleDescriptions,
  roleLabels,
  statusColors,
} from "../helpers/members";
import { useTeam } from "../hooks/use-team";
import { changeRole, removeMember } from "../store/team-store";

function hour(value: number, timeFormat: "12h" | "24h") {
  const date = new Date();
  date.setHours(value, 0, 0, 0);
  return formatClock(date, timeFormat);
}

export function MemberView() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workspace, entries, canManage, timeFormat } = useTeam();
  const { loading, reload } = useFirstLoad(`member-${id}`);
  const refresh = usePullRefresh(reload);
  const [removing, setRemoving] = useState(false);
  const entry = entries.find((item) => item.member.id === id);

  if (!entry) return null;

  const { member, role, stats } = entry;
  const links = memberLinks(entry);
  const tone = statusColors[member.status];
  const statusTint = systemTint(colors, tone);
  const editable =
    canManage && member.id !== CURRENT_MEMBER_ID && role !== "owner";

  const quick: {
    key: string;
    label: string;
    icon: Glyph;
    onPress: () => void;
  }[] = [
    {
      key: "message",
      label: "Message",
      icon: { ios: "message", android: "chat" },
      onPress: () => router.navigate("/messages"),
    },
    {
      key: "email",
      label: "E-mail",
      icon: { ios: "envelope", android: "mail" },
      onPress: links.email,
    },
    {
      key: "call",
      label: "Appeler",
      icon: { ios: "phone", android: "call" },
      onPress: links.call,
    },
    {
      key: "planning",
      label: "Planning",
      icon: { ios: "calendar", android: "calendar_today" },
      onPress: links.planning,
    },
  ];

  const details: {
    key: string;
    label: string;
    value: string;
    icon: Glyph;
    onPress?: () => void;
  }[] = [
    {
      key: "email",
      label: "Email",
      value: member.email,
      icon: { ios: "envelope", android: "mail" },
      onPress: links.email,
    },
    {
      key: "phone",
      label: "Téléphone",
      value: member.phone,
      icon: { ios: "phone", android: "call" },
      onPress: links.call,
    },
    {
      key: "city",
      label: "Ville",
      value: member.location,
      icon: { ios: "mappin.and.ellipse", android: "location_on" },
    },
    {
      key: "team",
      label: "Équipe",
      value: member.department
        ? departmentLabels[member.department]
        : "Sans département",
      icon: { ios: "building.2", android: "apartment" },
    },
    {
      key: "hours",
      label: "Horaires",
      value: `${hour(member.workHours[0], timeFormat)} – ${hour(member.workHours[1], timeFormat)}`,
      icon: { ios: "clock", android: "schedule" },
    },
  ];

  return (
    <>
      <Stack.Screen options={{ title: "", headerLargeTitle: false }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="ellipsis" accessibilityLabel="Plus d’options">
          <Stack.Toolbar.MenuAction icon="doc.on.doc" onPress={links.copy}>
            Copier l’email
          </Stack.Toolbar.MenuAction>
          {editable ? (
            <Stack.Toolbar.Menu title="Rôle" icon="person.badge.key">
              {(["admin", "member"] as const).map((key) => (
                <Stack.Toolbar.MenuAction
                  key={key}
                  isOn={role === key}
                  subtitle={roleDescriptions[key]}
                  onPress={() => {
                    changeRole(workspace.id, member.id, key);
                    Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Success,
                    );
                  }}
                >
                  {roleLabels[key]}
                </Stack.Toolbar.MenuAction>
              ))}
            </Stack.Toolbar.Menu>
          ) : null}
          {editable ? (
            <Stack.Toolbar.MenuAction
              icon="person.badge.minus"
              destructive
              onPress={() => setRemoving(true)}
            >
              Retirer de l’espace
            </Stack.Toolbar.MenuAction>
          ) : null}
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>

      <ScrollView
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.hero}>
          <MemberAvatar member={member} size={96} />
          <View style={styles.name}>
            <ThemedText variant="title2" style={styles.bold}>
              {member.name}
            </ThemedText>
            {role !== "member" ? <RoleBadge role={role} /> : null}
          </View>
          <ThemedText variant="subheadline" tone="muted">
            {member.role}
          </ThemedText>
          <View
            style={[
              styles.pill,
              { backgroundColor: withAlpha(statusTint, 0.14) },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: statusTint }]} />
            <ThemedText
              variant="footnote"
              style={[styles.medium, { color: statusTint }]}
            >
              {stats.activity}
            </ThemedText>
          </View>
        </View>
        <View style={styles.quick}>
          {quick.map((item) => (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              onPress={item.onPress}
              style={styles.flex}
            >
              {({ pressed }) => (
                <Surface
                  radius={radius.xl}
                  style={[styles.tile, pressed && styles.pressed]}
                >
                  <SymbolView
                    name={item.icon}
                    size={20}
                    tintColor={colors.primary}
                  />
                  <ThemedText
                    variant="caption1"
                    tone="primary"
                    style={styles.medium}
                  >
                    {item.label}
                  </ThemedText>
                </Surface>
              )}
            </Pressable>
          ))}
        </View>
        {loading ? (
          <MemberDetailsSkeleton />
        ) : (
          <>
            <Surface radius={radius["2xl"]} style={styles.group}>
              {details.map((item, index) => (
                <Fragment key={item.key}>
                  {index > 0 ? <Divider style={styles.divider} /> : null}
                  <Pressable
                    disabled={!item.onPress}
                    onPress={item.onPress}
                    style={styles.detail}
                  >
                    <SymbolView
                      name={item.icon}
                      size={17}
                      tintColor={colors.mutedForeground}
                      style={styles.icon}
                    />
                    <View style={styles.flex}>
                      <ThemedText variant="caption1" tone="muted">
                        {item.label}
                      </ThemedText>
                      <ThemedText
                        variant="body"
                        tone={item.onPress ? "primary" : "default"}
                        numberOfLines={1}
                      >
                        {item.value}
                      </ThemedText>
                    </View>
                  </Pressable>
                </Fragment>
              ))}
            </Surface>

            <View style={styles.section}>
              <ThemedText variant="footnote" tone="muted" style={styles.label}>
                CETTE SEMAINE
              </ThemedText>
              <Surface radius={radius["2xl"]} style={styles.week}>
                <LoadRing value={stats.load} size={64} stroke={6} />
                <Stat
                  value={formatDuration(stats.weekMinutes)}
                  label="Planifié"
                />
                <Stat value={String(stats.weekEvents)} label="Événements" />
                <Stat value={String(stats.openTasks)} label="Tâches ouvertes" />
              </Surface>
            </View>

            <View style={styles.section}>
              <ThemedText variant="footnote" tone="muted" style={styles.label}>
                PROCHAINS ÉVÉNEMENTS
              </ThemedText>
              <Surface radius={radius["2xl"]} style={styles.group}>
                {stats.upcoming.length === 0 ? (
                  <EmptyState
                    illustration="calendar"
                    width={110}
                    message="Aucun événement à venir"
                  />
                ) : (
                  stats.upcoming.map((event, index) => (
                    <Fragment key={event.id}>
                      {index > 0 ? <Divider style={styles.divider} /> : null}
                      <View style={styles.detail}>
                        <View
                          style={[
                            styles.bar,
                            { backgroundColor: colors.system[event.color] },
                          ]}
                        />
                        <View style={styles.flex}>
                          <ThemedText variant="body" numberOfLines={1}>
                            {event.title}
                          </ThemedText>
                          <ThemedText variant="footnote" tone="muted">
                            {shortDay(event.start)} ·{" "}
                            {event.allDay
                              ? "Toute la journée"
                              : formatClock(event.start, timeFormat)}
                          </ThemedText>
                        </View>
                      </View>
                    </Fragment>
                  ))
                )}
              </Surface>
            </View>

            <View style={styles.section}>
              <ThemedText variant="footnote" tone="muted" style={styles.label}>
                {`TÂCHES OUVERTES · ${stats.openTasks}`}
              </ThemedText>
              <Surface radius={radius["2xl"]} style={styles.group}>
                {stats.open.length === 0 ? (
                  <EmptyState
                    illustration="done"
                    width={110}
                    message="Aucune tâche ouverte"
                  />
                ) : (
                  stats.open.map((task, index) => (
                    <Fragment key={task.id}>
                      {index > 0 ? <Divider style={styles.divider} /> : null}
                      <View style={styles.detail}>
                        <View
                          style={[
                            styles.circle,
                            { borderColor: colors.system[task.color] },
                          ]}
                        />
                        <View style={styles.flex}>
                          <ThemedText variant="body" numberOfLines={1}>
                            {task.title}
                          </ThemedText>
                          <ThemedText variant="footnote" tone="muted">
                            {task.dueDate
                              ? `Échéance ${shortDay(task.dueDate)}`
                              : "Sans échéance"}
                          </ThemedText>
                        </View>
                      </View>
                    </Fragment>
                  ))
                )}
              </Surface>
            </View>
          </>
        )}
      </ScrollView>

      <ConfirmDialog
        visible={removing}
        title={`Retirer ${member.name} ?`}
        message={`${member.name.split(" ")[0]} n’aura plus accès à ${workspace.name}. Ses tâches et événements restent dans l’espace.`}
        confirmLabel="Retirer"
        onConfirm={() => {
          setRemoving(false);
          router.back();
          removeMember(workspace.id, member.id);
        }}
        onDismiss={() => setRemoving(false)}
      />
    </>
  );
}

const skeletonDetails = ["d1", "d2", "d3"];
const skeletonUpcoming = ["u1", "u2"];
const skeletonStats = ["planned", "events", "tasks"];

function MemberDetailsSkeleton() {
  return (
    <>
      <Surface radius={radius["2xl"]} style={styles.group}>
        {skeletonDetails.map((key, index) => (
          <Fragment key={key}>
            {index > 0 ? <Divider style={styles.divider} /> : null}
            <View style={styles.detail}>
              <View style={styles.icon}>
                <Skeleton width={18} height={18} radius={radius.sm} />
              </View>
              <View style={styles.flex}>
                <SkeletonLine variant="caption1" width={64} />
                <SkeletonLine width={index === 1 ? "44%" : "58%"} />
              </View>
            </View>
          </Fragment>
        ))}
      </Surface>
      <View style={styles.section}>
        <View style={styles.label}>
          <SkeletonLine variant="footnote" width={96} />
        </View>
        <Surface radius={radius["2xl"]} style={styles.week}>
          <SkeletonRing size={64} stroke={6} />
          {skeletonStats.map((key) => (
            <View key={key} style={styles.stat}>
              <SkeletonLine variant="title3" width={40} />
              <SkeletonLine variant="caption2" width={56} />
            </View>
          ))}
        </Surface>
      </View>
      <View style={styles.section}>
        <View style={styles.label}>
          <SkeletonLine variant="footnote" width={140} />
        </View>
        <Surface radius={radius["2xl"]} style={styles.group}>
          {skeletonUpcoming.map((key, index) => (
            <Fragment key={key}>
              {index > 0 ? <Divider style={styles.divider} /> : null}
              <View style={styles.detail}>
                <Skeleton
                  width={4}
                  height={34}
                  radius={2}
                  style={styles.barSlot}
                />
                <View style={styles.flex}>
                  <SkeletonLine width={index ? "48%" : "62%"} />
                  <SkeletonLine variant="footnote" width="30%" />
                </View>
              </View>
            </Fragment>
          ))}
        </Surface>
      </View>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <ThemedText variant="title3" style={styles.bold}>
        {value}
      </ThemedText>
      <ThemedText variant="caption2" tone="muted">
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingBottom: screenBottom,
  },
  hero: {
    alignItems: "center",
    gap: spacing[1.5],
    paddingTop: spacing[2],
  },
  name: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginTop: spacing[2],
  },
  bold: {
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  medium: {
    fontWeight: "500",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radius.full,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  quick: {
    flexDirection: "row",
    gap: spacing[2],
  },
  flex: {
    flex: 1,
  },
  tile: {
    alignItems: "center",
    gap: spacing[1],
    paddingVertical: spacing[3],
  },
  pressed: {
    opacity: 0.7,
  },
  group: {
    overflow: "hidden",
  },
  detail: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: 10,
  },
  icon: {
    width: 20,
    height: 20,
  },
  divider: {
    marginLeft: spacing[4] + 20 + spacing[3],
  },
  section: {
    gap: spacing[1.5],
  },
  label: {
    fontWeight: "500",
    paddingHorizontal: spacing[1],
  },
  week: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing[4],
  },
  stat: {
    alignItems: "center",
  },
  bar: {
    width: 4,
    height: 34,
    borderRadius: 2,
    marginHorizontal: 8,
  },
  barSlot: {
    marginHorizontal: 8,
  },
  circle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    marginHorizontal: 1,
  },
});
