import { Pressable, StyleSheet, View } from "react-native";

import { priorityMeta } from "@/features/tasks";
import { roleLabels, type TeamMember } from "@/features/team";
import type { Workspace } from "@/features/workspace";
import { Avatar } from "@/shared/components/atoms/avatar";
import { Button } from "@/shared/components/atoms/button";
import {
  SkeletonCircle,
  SkeletonLine,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, type SystemColor, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";
import { capitalize } from "@/shared/utils/time";

import { relativeDue, sentence, timeAgo } from "../helpers/content";
import type { AppNotification, InvitationStatus } from "../types";
import {
  NotificationAvatar,
  notificationAvatarSize,
} from "./notification-avatar";

export const notificationRowInset =
  spacing[3] + spacing[3] + notificationAvatarSize - spacing[1.5] + spacing[3];

function shortDate(date: Date) {
  return capitalize(
    date.toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }),
  );
}

function CardIcon({ glyph, color }: { glyph: Glyph; color: SystemColor }) {
  return (
    <Avatar
      initials=""
      color={color}
      size={32}
      variant="symbol"
      symbol={glyph}
    />
  );
}

export function NotificationRow({
  notification,
  actor,
  workspace,
  now,
  onPress,
  onRespond,
}: {
  notification: AppNotification;
  actor?: TeamMember;
  workspace?: Workspace;
  now: Date;
  onPress: () => void;
  onRespond: (status: InvitationStatus) => void;
}) {
  const { colors } = useTheme();
  const { payload } = notification;
  const unread = !notification.readAt;
  const parts = sentence(notification, actor, workspace?.name, now);
  const clickable =
    payload.kind !== "invitation" || payload.status === "accepted";
  const inset = { backgroundColor: colors.muted };

  return (
    <View style={{ backgroundColor: colors.background }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[
          unread ? "Non lue" : null,
          parts.map((part) => part.text).join(""),
          timeAgo(notification.createdAt, now),
        ]
          .filter(Boolean)
          .join(", ")}
        disabled={!clickable}
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          pressed && { backgroundColor: withAlpha(colors.foreground, 0.05) },
        ]}
      >
        <View style={styles.unread}>
          {unread ? (
            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          ) : null}
        </View>
        <NotificationAvatar member={actor} />
        <View style={styles.body}>
          <View style={styles.text}>
            <ThemedText variant="subheadline" tone="muted">
              {parts.map((part) =>
                part.strong ? (
                  <ThemedText
                    key={part.key}
                    variant="subheadline"
                    style={styles.strong}
                  >
                    {part.text}
                  </ThemedText>
                ) : (
                  part.text
                ),
              )}
            </ThemedText>
            <ThemedText variant="caption1" tone="muted" numberOfLines={1}>
              {[timeAgo(notification.createdAt, now), workspace?.name]
                .filter(Boolean)
                .join(" · ")}
            </ThemedText>
          </View>

          {payload.kind === "message" ? (
            <View style={[styles.card, inset]}>
              <CardIcon
                glyph={{ ios: "ellipsis.bubble.fill", android: "chat" }}
                color="indigo"
              />
              <ThemedText
                variant="subheadline"
                numberOfLines={2}
                style={styles.cardText}
              >
                {payload.preview}
              </ThemedText>
            </View>
          ) : null}

          {payload.kind === "task_assigned" ? (
            <View style={[styles.card, inset]}>
              <CardIcon
                glyph={{ ios: "checklist", android: "checklist" }}
                color="blue"
              />
              <View style={styles.cardText}>
                <ThemedText
                  variant="subheadline"
                  numberOfLines={1}
                  style={styles.medium}
                >
                  {payload.taskTitle}
                </ThemedText>
                <View style={styles.meta}>
                  <View
                    style={[
                      styles.chip,
                      {
                        backgroundColor: withAlpha(
                          colors.system[priorityMeta[payload.priority].color],
                          0.14,
                        ),
                      },
                    ]}
                  >
                    <ThemedText
                      variant="caption2"
                      style={[
                        styles.medium,
                        {
                          color:
                            colors.system[priorityMeta[payload.priority].color],
                        },
                      ]}
                    >
                      {priorityMeta[payload.priority].label}
                    </ThemedText>
                  </View>
                  {payload.dueAt ? (
                    <ThemedText variant="caption1" tone="muted">
                      {shortDate(payload.dueAt)}
                    </ThemedText>
                  ) : null}
                </View>
              </View>
            </View>
          ) : null}

          {payload.kind === "task_reminder" ? (
            <View style={[styles.card, inset]}>
              <CardIcon
                glyph={{ ios: "clock.fill", android: "schedule" }}
                color="orange"
              />
              <View style={styles.cardText}>
                <ThemedText variant="subheadline" style={styles.medium}>
                  {`Échéance ${relativeDue(payload.dueAt, now)}`}
                </ThemedText>
                {payload.personal ? (
                  <ThemedText variant="caption1" tone="muted">
                    Tâche personnelle
                  </ThemedText>
                ) : null}
              </View>
            </View>
          ) : null}

          {payload.kind === "task_completed" ? (
            <View style={[styles.card, inset]}>
              <CardIcon
                glyph={{ ios: "checkmark", android: "check" }}
                color="green"
              />
              <ThemedText
                variant="subheadline"
                tone="muted"
                numberOfLines={1}
                style={styles.done}
              >
                {payload.taskTitle}
              </ThemedText>
            </View>
          ) : null}

          {payload.kind === "member_joined" ? (
            <View style={[styles.card, inset]}>
              <CardIcon
                glyph={{ ios: "person.fill.badge.plus", android: "person_add" }}
                color="green"
              />
              <View style={styles.cardText}>
                <ThemedText
                  variant="subheadline"
                  numberOfLines={1}
                  style={styles.medium}
                >
                  {actor?.name ?? "Nouveau membre"}
                </ThemedText>
                <ThemedText variant="caption1" tone="muted">
                  {`Rôle : ${roleLabels[payload.role]}`}
                </ThemedText>
              </View>
            </View>
          ) : null}

          {payload.kind === "invitation" ? (
            <View style={[styles.invite, inset]}>
              <View style={styles.inviteHead}>
                <CardIcon
                  glyph={{ ios: "envelope.fill", android: "mail" }}
                  color="purple"
                />
                <View style={styles.cardText}>
                  <ThemedText
                    variant="subheadline"
                    numberOfLines={1}
                    style={styles.medium}
                  >
                    {payload.workspaceName}
                  </ThemedText>
                  <ThemedText variant="caption1" tone="muted">
                    {`Rôle : ${roleLabels[payload.role]}`}
                  </ThemedText>
                </View>
              </View>
              {payload.status === "pending" ? (
                <View style={styles.inviteActions}>
                  <Button
                    title="Refuser"
                    variant="destructive"
                    size="small"
                    style={styles.flex}
                    onPress={() => onRespond("declined")}
                  />
                  <Button
                    title="Accepter"
                    size="small"
                    style={styles.flex}
                    onPress={() => onRespond("accepted")}
                  />
                </View>
              ) : (
                <ThemedText
                  variant="caption1"
                  style={[
                    styles.medium,
                    {
                      color:
                        payload.status === "accepted"
                          ? colors.system.green
                          : colors.mutedForeground,
                    },
                  ]}
                >
                  {payload.status === "accepted"
                    ? "Invitation acceptée"
                    : "Invitation refusée"}
                </ThemedText>
              )}
            </View>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

const skeletonSentences = [
  { first: "94%", second: "58%", card: false },
  { first: "88%", second: "42%", card: true },
  { first: "96%", second: "66%", card: false },
  { first: "82%", second: "50%", card: true },
] as const;

export function NotificationRowSkeleton({ index }: { index: number }) {
  const { colors } = useTheme();
  const line = skeletonSentences[index % skeletonSentences.length];

  return (
    <View style={styles.row}>
      <View style={styles.unread} />
      <SkeletonCircle size={notificationAvatarSize} />
      <View style={styles.body}>
        <View style={styles.text}>
          <View>
            <SkeletonLine variant="subheadline" width={line.first} />
            <SkeletonLine variant="subheadline" width={line.second} />
          </View>
          <SkeletonLine variant="caption1" width="34%" />
        </View>
        {line.card ? (
          <View style={[styles.card, { backgroundColor: colors.muted }]}>
            <SkeletonCircle size={32} />
            <View style={styles.cardText}>
              <SkeletonLine variant="subheadline" width="82%" />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
    paddingVertical: spacing[3],
    paddingRight: spacing[4],
  },
  unread: {
    width: spacing[3],
    height: notificationAvatarSize,
    alignItems: "flex-end",
    justifyContent: "center",
    marginRight: -spacing[1.5],
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  body: {
    flex: 1,
    gap: spacing[2],
  },
  text: {
    gap: 3,
  },
  strong: {
    fontWeight: "600",
  },
  medium: {
    fontWeight: "500",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  cardText: {
    flex: 1,
    gap: 3,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  chip: {
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  done: {
    flex: 1,
    textDecorationLine: "line-through",
  },
  invite: {
    gap: spacing[3],
    padding: spacing[3],
    borderRadius: radius.xl,
    borderCurve: "continuous",
  },
  inviteHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  flex: {
    flex: 1,
  },
  inviteActions: {
    flexDirection: "row",
    gap: spacing[2],
  },
});
