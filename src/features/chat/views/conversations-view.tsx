import * as Haptics from "expo-haptics";
import { router, Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Fragment, useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { useSettings } from "@/features/settings";
import { Button } from "@/shared/components/atoms/button";
import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { SearchField } from "@/shared/components/molecules/search-field";
import { SwipeActions } from "@/shared/components/molecules/swipe-actions";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { ChatFilterChips } from "../components/chat-filter";
import { ConversationRow } from "../components/conversation-row";
import { PinnedStrip } from "../components/pinned-strip";
import { messagePreview } from "../helpers/format";
import { useChat } from "../hooks/use-chat";
import { markRead, markUnread, togglePin } from "../state/chat-store";
import type { ChatFilter } from "../types";

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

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

  const term = normalize(query.trim());
  const visible = summaries.filter((summary) => {
    if (filter !== "all" && summary.conversation.kind !== filter) return false;
    if (!term) return true;
    return (
      normalize(summary.title).includes(term) ||
      summary.others.some((member) => normalize(member.name).includes(term)) ||
      (summary.last
        ? normalize(messagePreview(summary.last).text).includes(term)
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
        {summaries.length === 0 ? (
          <View style={styles.empty}>
            <SymbolView
              name={{ ios: "bubble.left", android: "chat_bubble_outline" }}
              size={44}
              tintColor={colors.mutedForeground}
            />
            <ThemedText variant="title3" style={styles.emptyTitle}>
              Aucune discussion
            </ThemedText>
            <ThemedText
              variant="subheadline"
              tone="muted"
              style={styles.center}
            >
              Démarrez une nouvelle discussion avec un membre de l’espace.
            </ThemedText>
            <Button
              title="Nouvelle discussion"
              systemImage="square.and.pencil"
              onPress={() => router.push("/messages/new")}
            />
          </View>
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
              <ThemedText
                variant="subheadline"
                tone="muted"
                style={styles.none}
              >
                {term ? "Aucun résultat." : "Aucune discussion dans ce filtre."}
              </ThemedText>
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
    paddingBottom: spacing[16],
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
  empty: {
    alignItems: "center",
    gap: spacing[2],
    paddingTop: spacing[16] + spacing[4],
    paddingHorizontal: spacing[6],
  },
  emptyTitle: {
    fontWeight: "700",
    marginTop: spacing[2],
  },
  center: {
    textAlign: "center",
    marginBottom: spacing[4],
  },
  none: {
    textAlign: "center",
    paddingVertical: spacing[8],
  },
});
