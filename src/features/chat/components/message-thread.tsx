import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Fragment, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import type { TeamMember } from "@/features/team";
import { Avatar } from "@/shared/components/atoms/avatar";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ContextMenu } from "@/shared/components/molecules/context-menu";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { usePersonAvatarVariant } from "../helpers/avatar-variant";
import { dayLabel } from "../helpers/format";
import { deleteMessage } from "../state/chat-store";
import type { Conversation, DaySection } from "../types";
import { ImageViewer, type ViewerState } from "./image-viewer";
import { bubbleMaxWidth, isVoiceOnly, MessageBubble } from "./message-bubble";
import { MessageMeta } from "./message-meta";

export const avatarSize = 30;

export function MessageThread({
  conversation,
  sections,
  meId,
  memberOf,
  now,
  timeFormat,
}: {
  conversation: Conversation;
  sections: DaySection[];
  meId: string;
  memberOf: (id: string) => TeamMember | undefined;
  now: Date;
  timeFormat: "12h" | "24h";
}) {
  const avatarVariant = usePersonAvatarVariant();
  const { colors } = useTheme();
  const [viewer, setViewer] = useState<ViewerState>(null);
  const group = conversation.kind === "group";

  return (
    <View style={styles.thread}>
      {sections.map((section) => (
        <View key={section.key} style={styles.section}>
          <ThemedText variant="caption1" tone="muted" style={styles.day}>
            {dayLabel(section.date, now, timeFormat)}
          </ThemedText>
          {section.blocks.map((block) => {
            const mine = block.authorId === meId;
            const author = memberOf(block.authorId);
            return (
              <View key={block.key} style={styles.block}>
                {block.messages.map((message, index) => {
                  const first = index === 0;
                  const copyable = message.body.trim().length > 0;
                  const groups = [
                    copyable
                      ? [
                          {
                            key: "copy",
                            label: "Copier",
                            icon: {
                              ios: "doc.on.doc",
                              android: "content_copy",
                            } as const,
                            onPress: () => {
                              Clipboard.setStringAsync(message.body);
                              Haptics.notificationAsync(
                                Haptics.NotificationFeedbackType.Success,
                              );
                            },
                          },
                        ]
                      : [],
                    mine
                      ? [
                          {
                            key: "delete",
                            label: "Supprimer",
                            icon: { ios: "trash", android: "delete" } as const,
                            destructive: true,
                            onPress: () => deleteMessage(message.id),
                          },
                        ]
                      : [],
                  ].filter((items) => items.length > 0);
                  return (
                    <Fragment key={message.id}>
                      <View style={[styles.row, mine ? styles.rowMine : null]}>
                        {mine ? null : (
                          <View style={styles.avatarSlot}>
                            {first && author ? (
                              <Avatar
                                variant={avatarVariant}
                                initials={author.initials}
                                color={author.color}
                                size={avatarSize}
                              />
                            ) : null}
                          </View>
                        )}
                        <View
                          style={[
                            styles.column,
                            mine ? styles.end : styles.start,
                            isVoiceOnly(message) && styles.wide,
                          ]}
                        >
                          {groups.length ? (
                            <ContextMenu
                              accessibilityLabel={message.body || "Message"}
                              groups={groups}
                            >
                              {() => (
                                <MessageBubble
                                  message={message}
                                  mine={mine}
                                  tail={first}
                                  header={
                                    first && group && !mine && author ? (
                                      <Text
                                        numberOfLines={1}
                                        style={[
                                          styles.author,
                                          {
                                            color: colors.system[author.color],
                                          },
                                        ]}
                                      >
                                        {author.name}
                                      </Text>
                                    ) : undefined
                                  }
                                  footer={
                                    <MessageMeta
                                      message={message}
                                      conversation={conversation}
                                      mine={mine}
                                      timeFormat={timeFormat}
                                    />
                                  }
                                  author={memberOf(message.authorId)}
                                  onOpenImage={(images, index) =>
                                    setViewer({ images, index })
                                  }
                                />
                              )}
                            </ContextMenu>
                          ) : (
                            <MessageBubble
                              message={message}
                              mine={mine}
                              tail={first}
                              header={
                                first && group && !mine && author ? (
                                  <Text
                                    numberOfLines={1}
                                    style={[
                                      styles.author,
                                      { color: colors.system[author.color] },
                                    ]}
                                  >
                                    {author.name}
                                  </Text>
                                ) : undefined
                              }
                              footer={
                                <MessageMeta
                                  message={message}
                                  conversation={conversation}
                                  mine={mine}
                                  timeFormat={timeFormat}
                                />
                              }
                              author={memberOf(message.authorId)}
                              onOpenImage={(images, index) =>
                                setViewer({ images, index })
                              }
                            />
                          )}
                        </View>
                      </View>
                    </Fragment>
                  );
                })}
              </View>
            );
          })}
        </View>
      ))}
      <ImageViewer state={viewer} onClose={() => setViewer(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  thread: {
    gap: spacing[4],
  },
  section: {
    gap: spacing[2],
  },
  day: {
    textAlign: "center",
    fontWeight: "600",
    marginBottom: spacing[1],
  },
  block: {
    gap: 4,
  },
  author: {
    fontSize: 13,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingTop: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  rowMine: {
    justifyContent: "flex-end",
  },
  avatarSlot: {
    width: avatarSize,
  },
  wide: {
    maxWidth: "100%",
  },
  column: {
    maxWidth: bubbleMaxWidth,
  },
  content: {
    gap: 4,
  },
  start: {
    alignItems: "flex-start",
  },
  end: {
    alignItems: "flex-end",
  },
  receipt: {
    flexDirection: "row",
    alignSelf: "flex-end",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  activity: {
    gap: 4,
  },
  activityBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 20,
  },
  activityBar: {
    width: 3,
    borderRadius: 1.5,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  activityLabel: {
    marginLeft: avatarSize + spacing[2],
  },
});
