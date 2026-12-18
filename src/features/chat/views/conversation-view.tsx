import { router, Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import {
  KeyboardChatScrollView,
  KeyboardStickyView,
} from "react-native-keyboard-controller";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSettings } from "@/features/settings";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { ActivityIndicator } from "../components/activity-indicator";
import { ChatBackdrop } from "../components/chat-backdrop";
import { ChatTitle } from "../components/chat-title";
import { Composer, type OutgoingMessage } from "../components/composer";
import { EdgeBlur } from "../components/edge-blur";
import {
  avatarSize,
  MessageThread,
  MessageThreadSkeleton,
} from "../components/message-thread";
import { GroupChatContext } from "../helpers/avatar-variant";
import { groupMessages } from "../helpers/format";
import { useChat } from "../hooks/use-chat";
import { useSendSound } from "../hooks/use-send-sound";
import { useTypingSimulation } from "../hooks/use-typing-simulation";
import { markRead, sendMessage } from "../store/chat-store";

export function ConversationView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const { loading } = useFirstLoad(`conversation-${id}`);
  const { summaries, state, meId, memberOf } = useChat();
  const scroll = useRef<ComponentRef<typeof KeyboardChatScrollView>>(null);
  const [composerHeight, setComposerHeight] = useState(64);
  const [atEnd, setAtEnd] = useState(true);
  const [missed, setMissed] = useState(0);
  const settled = useRef(false);
  const now = useMemo(() => new Date(), []);
  const ios = Platform.OS === "ios";
  const icons = useMaterialIcons({ info: "info" }, colors.foreground);

  const summary = summaries.find((item) => item.conversation.id === id);
  useTypingSimulation(summary?.conversation, meId);
  const playSent = useSendSound();
  const messages = useMemo(
    () => state.messages.filter((message) => message.conversationId === id),
    [state.messages, id],
  );
  const sections = useMemo(() => groupMessages(messages), [messages]);
  const count = messages.length;
  const previousCount = useRef(count);

  useEffect(() => {
    if (id && messages.length) markRead(id, meId);
  }, [id, meId, messages]);

  useEffect(() => {
    if (count > previousCount.current) {
      const last = messages.at(-1);
      if (last?.authorId === meId || atEnd) {
        requestAnimationFrame(() =>
          scroll.current?.scrollToEnd({ animated: true }),
        );
      } else {
        setMissed((value) => value + count - previousCount.current);
      }
    }
    previousCount.current = count;
  }, [count, messages, meId, atEnd]);

  if (!summary) {
    return (
      <View style={[styles.missing, { backgroundColor: colors.background }]}>
        <Stack.Screen
          options={{ title: "Discussion", headerLargeTitle: false }}
        />
        <ThemedText variant="subheadline" tone="muted">
          Cette discussion n’existe plus.
        </ThemedText>
      </View>
    );
  }

  const { conversation, others, title } = summary;
  const recorders = others.filter((member) =>
    conversation.recordingIds.includes(member.id),
  );
  const typers = others.filter(
    (member) =>
      conversation.typingIds.includes(member.id) &&
      !conversation.recordingIds.includes(member.id),
  );

  function openDetails() {
    if (conversation.kind === "group") {
      router.push({
        pathname: "/messages/info/[id]",
        params: { id: conversation.id },
      });
    } else if (others[0]) {
      router.push({
        pathname: "/messages/person/[id]",
        params: { id: others[0].id },
      });
    }
  }

  function send(message: OutgoingMessage) {
    sendMessage(conversation.id, meId, message.body, message.attachments);
    playSent();
  }

  return (
    <GroupChatContext value={conversation.kind === "group"}>
      <Stack.Screen
        options={{
          title,
          headerLargeTitle: false,
          headerTransparent: true,
          headerBlurEffect: undefined,
          headerTitle: () => (
            <ChatTitle
              conversation={conversation}
              others={others}
              title={title}
              onPress={openDetails}
            />
          ),
        }}
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={ios ? "info.circle" : icons.info}
          accessibilityLabel={
            conversation.kind === "group"
              ? "Détails du groupe"
              : `Détails de ${title}`
          }
          onPress={openDetails}
        />
      </Stack.Toolbar>

      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <ChatBackdrop />
        <KeyboardChatScrollView
          ref={scroll}
          offset={insets.bottom}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
          onEndVisible={(visible) => {
            setAtEnd(visible);
            if (visible) setMissed(0);
          }}
          onContentSizeChange={() => {
            if (settled.current) return;
            settled.current = true;
            scroll.current?.scrollToEnd({ animated: false });
          }}
          contentContainerStyle={[
            styles.content,
            { paddingTop: 60, paddingBottom: composerHeight + spacing[3] },
          ]}
        >
          {loading ? (
            <MessageThreadSkeleton />
          ) : (
            <MessageThread
              conversation={conversation}
              sections={sections}
              meId={meId}
              memberOf={memberOf}
              now={now}
              timeFormat={settings.timeFormat}
            />
          )}
          {recorders.length ? (
            <ActivityIndicator
              members={recorders}
              recording
              avatarSize={avatarSize}
            />
          ) : null}
          {typers.length ? (
            <ActivityIndicator
              members={typers}
              recording={false}
              avatarSize={avatarSize}
            />
          ) : null}
        </KeyboardChatScrollView>

        <EdgeBlur edge="top" height={insets.top + 96} />

        <KeyboardStickyView
          offset={{ closed: 0, opened: insets.bottom }}
          style={styles.sticky}
        >
          {atEnd ? null : (
            <Animated.View
              entering={FadeIn.duration(150)}
              exiting={FadeOut.duration(120)}
              style={styles.downWrap}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Aller au dernier message"
                onPress={() => scroll.current?.scrollToEnd({ animated: true })}
                style={[
                  styles.down,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    boxShadow: "0 2px 10px rgba(0,0,0,0.12)",
                  },
                ]}
              >
                <SymbolView
                  name={{ ios: "arrow.down", android: "arrow_downward" }}
                  size={16}
                  weight="semibold"
                  tintColor={colors.foreground}
                />
                {missed ? (
                  <View
                    style={[styles.missed, { backgroundColor: colors.primary }]}
                  >
                    <ThemedText variant="caption2" style={styles.missedText}>
                      {missed}
                    </ThemedText>
                  </View>
                ) : null}
              </Pressable>
            </Animated.View>
          )}
          <View
            onLayout={(event) =>
              setComposerHeight(event.nativeEvent.layout.height)
            }
            style={{ paddingBottom: insets.bottom }}
          >
            <EdgeBlur
              edge="bottom"
              visible={!atEnd}
              style={styles.bottomBlur}
            />
            <Composer onSend={send} />
          </View>
        </KeyboardStickyView>
      </View>
    </GroupChatContext>
  );
}

const styles = StyleSheet.create({
  bottomBlur: {
    top: -spacing[6],
  },
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing[3],
  },
  sticky: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  downWrap: {
    alignItems: "flex-end",
    paddingHorizontal: spacing[4],
  },
  down: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  missed: {
    position: "absolute",
    top: -6,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  missedText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  missing: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
