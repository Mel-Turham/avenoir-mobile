import { ScrollView, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ContextMenu } from "@/shared/components/molecules/context-menu";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import type { ConversationSummary } from "../hooks/use-chat";
import { markRead, markUnread, togglePin } from "../store/chat-store";
import { TypingDots } from "./activity-indicator";
import { ConversationAvatar } from "./conversation-avatar";

const size = 64;

export function PinnedStrip({
  items,
  meId,
  onOpen,
}: {
  items: ConversationSummary[];
  meId: string;
  onOpen: (id: string) => void;
}) {
  const { colors } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {items.map((item) => {
        const label =
          item.conversation.kind === "direct"
            ? (item.others[0]?.name.split(" ")[0] ?? item.title)
            : item.title;
        const typing = item.conversation.typingIds.length > 0;
        return (
          <ContextMenu
            key={item.conversation.id}
            accessibilityLabel={`${item.title}, épinglée${item.unread ? `, ${item.unread} non lus` : ""}`}
            previewBackground={colors.background}
            onPress={() => onOpen(item.conversation.id)}
            groups={[
              [
                item.unread
                  ? {
                      key: "read",
                      label: "Marquer comme lu",
                      icon: { ios: "envelope.open", android: "drafts" },
                      onPress: () => markRead(item.conversation.id, meId),
                    }
                  : {
                      key: "unread",
                      label: "Marquer comme non lu",
                      icon: {
                        ios: "envelope.badge",
                        android: "mark_email_unread",
                      },
                      onPress: () => markUnread(item.conversation.id, meId),
                    },
                {
                  key: "unpin",
                  label: "Désépingler",
                  icon: { ios: "pin.slash", android: "keep_off" },
                  onPress: () => togglePin(item.conversation.id),
                },
              ],
            ]}
          >
            {() => (
              <View
                style={[styles.item, { backgroundColor: colors.background }]}
              >
                <View>
                  <ConversationAvatar
                    conversation={item.conversation}
                    others={item.others}
                    size={size}
                  />
                  {item.unread ? (
                    <View
                      style={[
                        styles.unread,
                        { backgroundColor: colors.primary },
                      ]}
                    />
                  ) : null}
                  {typing ? (
                    <View
                      style={[
                        styles.typing,
                        {
                          backgroundColor: colors.card,
                          boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
                        },
                      ]}
                    >
                      <TypingDots color={colors.mutedForeground} size={5} />
                    </View>
                  ) : null}
                </View>
                <ThemedText
                  variant="caption1"
                  numberOfLines={1}
                  style={[styles.label, item.unread ? styles.strong : null]}
                >
                  {label}
                </ThemedText>
              </View>
            )}
          </ContextMenu>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginHorizontal: -spacing[4],
    flexGrow: 0,
  },
  row: {
    gap: spacing[4],
    paddingHorizontal: spacing[5],
    paddingTop: spacing[2],
  },
  item: {
    paddingVertical: spacing[1.5],
    borderRadius: 18,
    width: size + 24,
    alignItems: "center",
    gap: spacing[1.5],
  },
  unread: {
    position: "absolute",
    top: 2,
    left: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  typing: {
    position: "absolute",
    top: -6,
    right: -14,
    flexDirection: "row",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 12,
  },
  typingDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  label: {
    fontWeight: "500",
    textAlign: "center",
  },
  strong: {
    fontWeight: "700",
  },
});
