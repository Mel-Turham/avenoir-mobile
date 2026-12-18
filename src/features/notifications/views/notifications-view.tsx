import * as Haptics from "expo-haptics";
import { Stack } from "expo-router";
import { Fragment, useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { teamMembers } from "@/features/team";
import { useWorkspace } from "@/features/workspace";
import { Divider } from "@/shared/components/atoms/divider";
import { SkeletonLine } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { FilterChips } from "@/shared/components/molecules/filter-chips";
import { SwipeActions } from "@/shared/components/molecules/swipe-actions";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";
import { snackbar } from "@/shared/utils/snackbar";

import {
  NotificationRow,
  NotificationRowSkeleton,
  notificationRowInset,
} from "../components/notification-row";
import { dayGroup } from "../helpers/content";
import { useOpenNotification } from "../hooks/use-open-notification";
import {
  markAllNotificationsRead,
  respondToInvitation,
  setNotificationArchived,
  setNotificationRead,
  useNotificationsState,
} from "../store/notifications-store";
import type {
  AppNotification,
  InvitationStatus,
  NotificationFilter,
} from "../types";

const empty: Record<
  NotificationFilter,
  { illustration: "bell" | "done" | "inbox"; title: string; message: string }
> = {
  all: {
    illustration: "bell",
    title: "Aucune notification",
    message:
      "Les invitations, messages et tâches qui vous concernent apparaîtront ici.",
  },
  unread: {
    illustration: "done",
    title: "Vous êtes à jour",
    message: "Toutes vos notifications ont été lues.",
  },
  archived: {
    illustration: "inbox",
    title: "Aucune archive",
    message: "Les notifications archivées sont rangées ici.",
  },
};

const skeletonKeys = ["n1", "n2", "n3", "n4", "n5", "n6"];

export function NotificationsView() {
  const { colors } = useTheme();
  const { workspaces } = useWorkspace();
  const { loading, reload } = useFirstLoad("notifications");
  const refresh = usePullRefresh(reload);
  const notifications = useNotificationsState();
  const open = useOpenNotification();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const now = useMemo(() => new Date(), []);
  const ios = Platform.OS === "ios";
  const icons = useMaterialIcons({ read: "done_all" }, colors.foreground);

  const active = notifications.filter((item) => !item.archivedAt);
  const unread = active.filter((item) => !item.readAt).length;
  const visible = notifications
    .filter((item) =>
      filter === "archived"
        ? item.archivedAt
        : !item.archivedAt && (filter === "all" || !item.readAt),
    )
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const groups: { label: string; items: AppNotification[] }[] = [];
  for (const item of visible) {
    const label = dayGroup(item.createdAt, now);
    const last = groups.at(-1);
    if (last?.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }

  function respond(item: AppNotification, status: InvitationStatus) {
    if (item.payload.kind !== "invitation") return;
    const name = item.payload.workspaceName;
    Haptics.notificationAsync(
      status === "accepted"
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning,
    );
    respondToInvitation(item.id, status);
    if (status === "accepted") {
      snackbar.success({
        title: "Invitation acceptée",
        description: `Vous avez rejoint ${name}.`,
      });
    } else {
      snackbar.info({ title: "Invitation refusée", description: name });
    }
  }

  function archive(item: AppNotification) {
    const archived = !item.archivedAt;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNotificationArchived(item.id, archived);
    snackbar.show({
      title: archived ? "Notification archivée" : "Notification restaurée",
      button: {
        title: "Annuler",
        onPress: () => setNotificationArchived(item.id, !archived),
      },
    });
  }

  return (
    <>
      <Stack.Screen options={{ title: "Notifications" }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={ios ? "checkmark.circle" : icons.read}
          accessibilityLabel="Tout marquer comme lu"
          disabled={unread === 0}
          onPress={() => {
            Haptics.selectionAsync();
            markAllNotificationsRead();
          }}
        />
      </Stack.Toolbar>
      <ScrollView
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.scroll}
      >
        <FilterChips
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Toutes", count: active.length },
            { value: "unread", label: "Non lues", count: unread },
            {
              value: "archived",
              label: "Archivées",
              count: notifications.length - active.length,
            },
          ]}
        />

        {loading ? (
          <View style={styles.group}>
            <View style={styles.labelSlot}>
              <SkeletonLine variant="footnote" width={84} />
            </View>
            <View style={styles.list}>
              {skeletonKeys.map((key, index) => (
                <Fragment key={key}>
                  {index > 0 ? <Divider style={styles.divider} /> : null}
                  <NotificationRowSkeleton index={index} />
                </Fragment>
              ))}
            </View>
          </View>
        ) : groups.length === 0 ? (
          <EmptyState
            illustration={empty[filter].illustration}
            title={empty[filter].title}
            message={empty[filter].message}
          />
        ) : (
          groups.map((group) => (
            <View key={group.label} style={styles.group}>
              <ThemedText
                variant="footnote"
                tone="muted"
                accessibilityRole="header"
                style={styles.label}
              >
                {group.label}
              </ThemedText>
              <View style={styles.list}>
                {group.items.map((item, index) => (
                  <Fragment key={item.id}>
                    {index > 0 ? <Divider style={styles.divider} /> : null}
                    <SwipeActions
                      actions={[
                        item.readAt
                          ? {
                              key: "unread",
                              label: "Non lue",
                              icon: {
                                ios: "envelope.badge.fill",
                                android: "mark_email_unread",
                              },
                              color: colors.system.blue,
                              onPress: () =>
                                setNotificationRead(item.id, false),
                            }
                          : {
                              key: "read",
                              label: "Lue",
                              icon: {
                                ios: "envelope.open.fill",
                                android: "drafts",
                              },
                              color: colors.system.blue,
                              onPress: () => setNotificationRead(item.id, true),
                            },
                        {
                          key: "archive",
                          label: item.archivedAt ? "Restaurer" : "Archiver",
                          icon: item.archivedAt
                            ? {
                                ios: "tray.and.arrow.up.fill",
                                android: "unarchive",
                              }
                            : { ios: "archivebox.fill", android: "archive" },
                          color: colors.system.orange,
                          onPress: () => archive(item),
                        },
                      ]}
                    >
                      <NotificationRow
                        notification={item}
                        actor={teamMembers.find(
                          (member) => member.id === item.actorId,
                        )}
                        workspace={workspaces.find(
                          (workspace) => workspace.id === item.workspaceId,
                        )}
                        now={now}
                        onPress={() => open(item)}
                        onRespond={(status) => respond(item, status)}
                      />
                    </SwipeActions>
                  </Fragment>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: screenBottom,
  },
  group: {
    gap: spacing[1],
  },
  label: {
    fontWeight: "600",
  },
  labelSlot: {
    alignItems: "flex-start",
  },
  list: {
    marginHorizontal: -spacing[4],
    marginLeft: -spacing[3],
    overflow: "hidden",
  },
  divider: {
    marginLeft: notificationRowInset,
  },
});
