import { router, Stack } from "expo-router";
import { useState } from "react";
import { Platform, ScrollView, StyleSheet } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";

import {
  type InvitationFilter,
  InvitationFilterChips,
} from "../components/invitation-filter";
import {
  InvitationList,
  InvitationListSkeleton,
} from "../components/invitation-list";
import { invitationStatus, invitationStatusLabels } from "../helpers/members";
import { useTeam } from "../hooks/use-team";

const labels: Record<InvitationFilter, string> = {
  ...invitationStatusLabels,
  all: "Toutes les invitations",
};

const empty: Record<InvitationFilter, string> = {
  pending: "Aucune invitation en attente.",
  expired: "Aucune invitation expirée.",
  accepted: "Aucune invitation acceptée.",
  declined: "Aucune invitation refusée.",
  revoked: "Aucune invitation annulée.",
  all: "Aucune invitation envoyée.",
};

export function InvitationsView() {
  const { colors } = useTheme();
  const { workspace, invitations, now, canManage } = useTeam();
  const { loading, reload } = useFirstLoad(`invitations-${workspace.id}`);
  const refresh = usePullRefresh(reload);
  const icons = useMaterialIcons({ invite: "person_add" }, colors.foreground);
  const [filter, setFilter] = useState<InvitationFilter>("pending");
  const statuses = invitations.map((invitation) =>
    invitationStatus(invitation, now),
  );
  const counts = {
    all: invitations.length,
    pending: 0,
    expired: 0,
    accepted: 0,
    declined: 0,
    revoked: 0,
  } satisfies Record<InvitationFilter, number>;
  for (const status of statuses) counts[status] += 1;
  const visible =
    filter === "all"
      ? invitations
      : invitations.filter((_, index) => statuses[index] === filter);

  return (
    <>
      <Stack.Screen options={{ title: "Invitations" }} />
      {canManage ? (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon={Platform.OS === "ios" ? "person.badge.plus" : icons.invite}
            accessibilityLabel="Inviter des membres"
            variant="prominent"
            tintColor={colors.primary}
            separateBackground
            onPress={() => router.push("/home/invite")}
          />
        </Stack.Toolbar>
      ) : null}
      <ScrollView
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.scroll}
      >
        <ThemedText variant="subheadline" tone="muted">
          {workspace.name} · {counts.pending} en attente
          {counts.expired
            ? ` · ${counts.expired} expirée${counts.expired > 1 ? "s" : ""}`
            : ""}
        </ThemedText>
        <InvitationFilterChips
          value={filter}
          counts={counts}
          onChange={setFilter}
        />
        {loading ? (
          <InvitationListSkeleton />
        ) : visible.length ? (
          <InvitationList
            workspaceId={workspace.id}
            invitations={visible}
            now={now}
            title={labels[filter].toUpperCase()}
            note={filter === "pending" || filter === "expired"}
          />
        ) : (
          <EmptyState
            illustration="envelope"
            title="Aucune invitation"
            message={empty[filter]}
          />
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingBottom: screenBottom,
  },
});
