import * as Haptics from "expo-haptics";
import { router, Stack } from "expo-router";
import { Fragment, useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { useSettings } from "@/features/settings";
import { useWorkspace } from "@/features/workspace";
import { Button } from "@/shared/components/atoms/button";
import { Divider } from "@/shared/components/atoms/divider";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { InboxRowSkeleton } from "@/shared/components/molecules/inbox-row-skeleton";
import { SearchField } from "@/shared/components/molecules/search-field";
import { SwipeActions } from "@/shared/components/molecules/swipe-actions";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";
import { normalizeText } from "@/shared/utils/text";
import { ChatFilterChips } from "../components/chat-filter";
import { ConversationRow } from "../components/conversation-row";
import { PinnedStrip } from "../components/pinned-strip";
import { messagePreview } from "../helpers/format";
import { useChat } from "../hooks/use-chat";
import { markRead, markUnread, togglePin } from "../store/chat-store";
import type { ChatFilter } from "../types";

const skeletonKeys = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"];

export function ConversationsView() {
  const { colors } = useTheme();
  const { settings } = useSettings();
  const { summaries, meId } = useChat();
  const [filter, setFilter] = useState<ChatFilter>("all");
  const [query, setQuery] = useState("");
  const now = useMemo(() => new Date(), []);
  const ios = Platform.OS === "ios";
  const icons = useMaterialIcons(
    { compose: "edit_square", more: "more_horiz" },
    colors.foreground,
  );

  const { workspace } = useWorkspace();
  const { loading, reload } = useFirstLoad(`conversations-${workspace.id}`);
  const refresh = usePullRefresh(reload);
  const term = normalizeText(query.trim());
  const visible = summaries.filter((summary) => {
    if (filter !== "all" && summary.conversation.kind !== filter) return false;
    if (!term) return true;
    return (
      normalizeText(summary.title).includes(term) ||
      summary.others.some((member) =>
        normalizeText(member.name).includes(term),
      ) ||
      (summary.last
        ? normalizeText(messagePreview(summary.last).text).includes(term)
        : false)
    );
  });
  const pinned = term ? [] : visible.filter((item) => item.conversation.pinned);
  const rest = term
    ? visible
    : visible.filter((item) => !item.conversation.pinned);
  const unread = summaries.filter((item) => item.unread > 0);

  function open(id: string) {
    router.push({ pathname: "/messages/[id]", params: { id } });
  }

  return (
    <>
      <Stack.Screen options={{ title: "Messages" }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu
          icon={ios ? "ellipsis" : icons.more}
          accessibilityLabel="Plus d’options"
        >
          <Stack.Toolbar.MenuAction
            icon="checkmark.message"
            disabled={unread.length === 0}
            onPress={() => {
              for (const item of unread) markRead(item.conversation.id, meId);
            }}
          >
            Tout marquer comme lu
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Button
          icon={ios ? "square.and.pencil" : icons.compose}
          accessibilityLabel="Nouvelle discussion"
          onPress={() => router.push("/messages/new")}
        />
      </Stack.Toolbar>

      <ScrollView
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        stickyHeaderIndices={[0]}
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.search, { backgroundColor: colors.background }]}>
          <SearchField
            placeholder="Rechercher…"
            accessibilityLabel="Rechercher une discussion"
            onChangeText={setQuery}
          />
        </View>
        {loading ? (
          <>
            <ChatFilterChips value={filter} onChange={setFilter} />
            <View style={styles.list}>
              {skeletonKeys.map((key, index) => (
                <Fragment key={key}>
                  {index > 0 ? <Divider style={styles.divider} /> : null}
                  <InboxRowSkeleton index={index} />
                </Fragment>
              ))}
            </View>
          </>
        ) : summaries.length === 0 ? (
          <EmptyState
            illustration="chat"
            title="Aucune discussion"
            message="Démarrez une nouvelle discussion avec un membre de l’espace."
          >
            <Button
              title="Nouvelle discussion"
              systemImage="square.and.pencil"
              onPress={() => router.push("/messages/new")}
            />
          </EmptyState>
        ) : (
          <>
            {term ? null : (
              <ChatFilterChips value={filter} onChange={setFilter} />
            )}
            {pinned.length ? (
              <PinnedStrip items={pinned} meId={meId} onOpen={open} />
            ) : null}
            <View style={styles.list}>
              {rest.map((summary, index) => (
                <Fragment key={summary.conversation.id}>
                  {index > 0 ? <Divider style={styles.divider} /> : null}
                  <SwipeActions
                    actions={[
                      summary.unread
                        ? {
                            key: "read",
                            label: "Lu",
                            icon: {
                              ios: "envelope.open.fill",
                              android: "drafts",
                            },
                            color: colors.system.blue,
                            onPress: () =>
                              markRead(summary.conversation.id, meId),
                          }
                        : {
                            key: "unread",
                            label: "Non lu",
                            icon: {
                              ios: "envelope.badge.fill",
                              android: "mark_email_unread",
                            },
                            color: colors.system.blue,
                            onPress: () =>
                              markUnread(summary.conversation.id, meId),
                          },
                      {
                        key: "pin",
                        label: "Épingler",
                        icon: { ios: "pin.fill", android: "keep" },
                        color: colors.system.orange,
                        onPress: () => {
                          Haptics.selectionAsync();
                          togglePin(summary.conversation.id);
                        },
                      },
                    ]}
                  >
                    <ConversationRow
                      summary={summary}
                      meId={meId}
                      now={now}
                      timeFormat={settings.timeFormat}
                      onPress={() => open(summary.conversation.id)}
                    />
                  </SwipeActions>
                </Fragment>
              ))}
            </View>
            {visible.length === 0 ? (
              <EmptyState
                illustration={term ? "search" : "chat"}
                title={term ? "Aucun résultat" : "Rien ici"}
                message={
                  term
                    ? "Aucune discussion ne correspond à votre recherche."
                    : "Aucune discussion dans ce filtre."
                }
              />
            ) : null}
          </>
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
  list: {
    marginHorizontal: -spacing[4],
    marginLeft: -spacing[3],
    overflow: "hidden",
  },
  search: {
    marginHorizontal: -spacing[4],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    zIndex: 1,
  },
  divider: {
    marginLeft: spacing[3] + spacing[3] + 50 - spacing[1.5] + spacing[3],
  },
});
