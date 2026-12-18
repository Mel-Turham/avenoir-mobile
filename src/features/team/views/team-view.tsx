import * as Haptics from "expo-haptics";
import { router, Stack } from "expo-router";
import { type ComponentRef, Fragment, useMemo, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { KpiStrip } from "@/shared/components/molecules/kpi-strip";
import { SearchField } from "@/shared/components/molecules/search-field";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { Surface } from "@/shared/components/molecules/surface";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";

import { InvitationList } from "../components/invitation-list";
import { MemberCard, MemberCardSkeleton } from "../components/member-card";
import { MemberRow, MemberRowSkeleton } from "../components/member-row";
import { StatusChips, type StatusFilter } from "../components/status-chips";
import { CURRENT_MEMBER_ID, departmentLabels } from "../helpers/members";
import { useTeam } from "../hooks/use-team";
import { changeRole, removeMember } from "../store/team-store";
import type { Department, TeamEntry } from "../types";

type Layout = "cards" | "list";

const skeletonKeys = ["t1", "t2", "t3", "t4", "t5", "t6"];

export function TeamView() {
  const { colors } = useTheme();
  const {
    workspace,
    entries,
    openInvitations: invitations,
    now,
    canManage,
    timeFormat,
  } = useTeam();
  const { loading, reload } = useFirstLoad(`team-${workspace.id}`);
  const refresh = usePullRefresh(reload);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [department, setDepartment] = useState<Department | "all">("all");
  const [layout, setLayout] = useState<Layout>("cards");
  const [removing, setRemoving] = useState<TeamEntry | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const ios = Platform.OS === "ios";
  const icons = useMaterialIcons(
    { invite: "person_add", search: "search", more: "more_horiz" },
    colors.foreground,
  );

  const total = entries.length;
  const available = entries.filter(
    (e) => e.member.status === "available",
  ).length;
  const away = entries.filter((e) => e.member.status === "away").length;
  const averageLoad = total
    ? entries.reduce((sum, e) => sum + e.stats.load, 0) / total
    : 0;

  const counts = useMemo(
    () => ({
      all: total,
      available,
      busy: entries.filter((e) => e.member.status === "busy").length,
      away,
    }),
    [entries, total, available, away],
  );

  const departments = [
    ...new Set(
      entries
        .map((e) => e.member.department)
        .filter((d): d is Department => d !== null),
    ),
  ];

  const visible = entries.filter(({ member }) => {
    const needle = query.trim().toLowerCase();
    const matches =
      !needle ||
      [member.name, member.role, member.location].some((field) =>
        field.toLowerCase().includes(needle),
      );
    return (
      matches &&
      (status === "all" || member.status === status) &&
      (department === "all" || member.department === department)
    );
  });

  function actionsFor(entry: TeamEntry) {
    return {
      canManage,
      isSelf: entry.member.id === CURRENT_MEMBER_ID,
      onRole: (role: "admin" | "member") => {
        changeRole(workspace.id, entry.member.id, role);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      },
      onRemove: () => setRemoving(entry),
    };
  }

  return (
    <>
      <Stack.Screen options={{ title: "Équipe" }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={ios ? "magnifyingglass" : icons.search}
          accessibilityLabel="Rechercher un membre"
          onPress={() => {
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
        />
        {canManage ? (
          <Stack.Toolbar.Menu
            icon={ios ? "ellipsis" : icons.more}
            accessibilityLabel="Plus d’options"
          >
            <Stack.Toolbar.MenuAction
              icon="envelope"
              subtitle={`${invitations.length} en attente`}
              onPress={() => router.push("/home/invitations")}
            >
              Invitations en attente
            </Stack.Toolbar.MenuAction>
          </Stack.Toolbar.Menu>
        ) : null}
        {canManage ? (
          <Stack.Toolbar.Button
            icon={ios ? "person.badge.plus" : icons.invite}
            accessibilityLabel="Inviter des membres"
            variant="prominent"
            tintColor={colors.primary}
            separateBackground
            onPress={() => router.push("/home/invite")}
          />
        ) : null}
      </Stack.Toolbar>

      <ScrollView
        ref={scrollRef}
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.scroll}
      >
        <ThemedText variant="subheadline" tone="muted">
          {total} membre{total > 1 ? "s" : ""} · {available} disponible
          {available > 1 ? "s" : ""} maintenant
        </ThemedText>

        <KpiStrip
          items={[
            {
              key: "members",
              label: "Membres",
              value: String(total),
              caption: invitations.length
                ? `+ ${invitations.length} invitation${invitations.length > 1 ? "s" : ""} en attente`
                : "dans l’espace",
              icon: { ios: "person.2.fill", android: "group" },
              color: "blue",
            },
            {
              key: "available",
              label: "Disponibles",
              value: String(available),
              caption: `sur ${total} membres`,
              icon: {
                ios: "checkmark.circle.fill",
                android: "check_circle",
              },
              color: "green",
            },
            {
              key: "load",
              label: "Charge moyenne",
              value: `${Math.round(averageLoad * 100)} %`,
              caption: "de la capacité planifiée cette semaine",
              icon: { ios: "gauge.with.needle.fill", android: "speed" },
              color: "orange",
            },
            {
              key: "away",
              label: "Absents",
              value: String(away),
              caption: `sur ${total} membres`,
              icon: {
                ios: "minus.circle.fill",
                android: "do_not_disturb_on",
              },
              color: "gray",
            },
          ]}
        />

        <View style={styles.filters}>
          <SearchField
            placeholder="Nom, rôle, ville…"
            accessibilityLabel="Rechercher un membre"
            onChangeText={setQuery}
          />
          <StatusChips value={status} counts={counts} onChange={setStatus} />
          <View style={styles.controls}>
            <SelectMenu
              accessibilityLabel="Équipe"
              variant="chip"
              value={department}
              options={[
                { value: "all" as const, label: "Toutes les équipes" },
                ...departments.map((key) => ({
                  value: key,
                  label: departmentLabels[key],
                })),
              ]}
              onChange={setDepartment}
            />
            <SegmentedControl
              value={layout}
              options={[
                { value: "cards", label: "Cartes" },
                { value: "list", label: "Liste" },
              ]}
              onChange={setLayout}
              style={styles.segmented}
            />
          </View>
        </View>

        {loading ? (
          layout === "cards" ? (
            <View style={styles.cards}>
              {skeletonKeys.slice(0, 3).map((key, index) => (
                <MemberCardSkeleton key={key} index={index} />
              ))}
            </View>
          ) : (
            <Surface style={styles.list}>
              {skeletonKeys.map((key, index) => (
                <Fragment key={key}>
                  {index > 0 ? <Divider style={styles.memberDivider} /> : null}
                  <MemberRowSkeleton index={index} />
                </Fragment>
              ))}
            </Surface>
          )
        ) : visible.length === 0 ? (
          <EmptyState
            illustration="search"
            title="Aucun résultat"
            message="Aucun membre ne correspond à votre recherche."
          />
        ) : layout === "cards" ? (
          <View style={styles.cards}>
            {visible.map((entry) => (
              <MemberCard
                key={entry.member.id}
                entry={entry}
                actions={actionsFor(entry)}
                timeFormat={timeFormat}
              />
            ))}
          </View>
        ) : (
          <Surface style={styles.list}>
            {visible.map((entry, index) => (
              <Fragment key={entry.member.id}>
                {index > 0 ? <Divider style={styles.memberDivider} /> : null}
                <MemberRow entry={entry} actions={actionsFor(entry)} />
              </Fragment>
            ))}
          </Surface>
        )}

        {canManage && invitations.length > 0 ? (
          <InvitationList
            workspaceId={workspace.id}
            invitations={invitations}
            now={now}
            limit={3}
            onShowAll={() => router.push("/home/invitations")}
          />
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={removing !== null}
        title={`Retirer ${removing?.member.name ?? ""} ?`}
        message={`${removing?.member.name.split(" ")[0] ?? ""} n’aura plus accès à ${workspace.name}. Ses tâches et événements restent dans l’espace.`}
        confirmLabel="Retirer"
        onConfirm={() => {
          if (removing) removeMember(workspace.id, removing.member.id);
          setRemoving(null);
        }}
        onDismiss={() => setRemoving(null)}
      />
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
  filters: {
    gap: spacing[3],
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[3],
  },
  segmented: {
    flex: 1,
    maxWidth: 160,
  },
  cards: {
    gap: spacing[3],
  },
  list: {
    paddingVertical: spacing[1],
    overflow: "hidden",
  },
  memberDivider: {
    marginLeft: spacing[3] + 40 + spacing[3],
  },
});
