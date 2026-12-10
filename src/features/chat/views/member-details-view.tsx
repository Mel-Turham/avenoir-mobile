import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Linking, Pressable, StyleSheet, View } from "react-native";

import { statusLabels } from "@/features/team";
import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";

import { PresenceAvatar } from "../components/conversation-avatar";
import {
  DetailActions,
  DetailCard,
  DetailHero,
  DetailScreen,
} from "../components/detail-parts";
import { SharedMedia } from "../components/shared-media";
import { onlineMemberIds, presenceLabel } from "../helpers/mock-data";
import { useChat } from "../hooks/use-chat";
import { createConversation, togglePin } from "../state/chat-store";

const heroSize = 96;
const tileSize = 44;

function InfoRow({
  icon,
  label,
  value,
  tint,
  onPress,
}: {
  icon: Glyph;
  label: string;
  value: string;
  tint?: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? "link" : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.info,
        pressed && { backgroundColor: withAlpha(colors.foreground, 0.05) },
      ]}
    >
      <SymbolView name={icon} size={18} tintColor={colors.mutedForeground} />
      <View style={styles.flex}>
        <ThemedText variant="caption1" tone="muted">
          {label}
        </ThemedText>
        <ThemedText
          variant="body"
          numberOfLines={1}
          style={tint ? { color: tint } : null}
        >
          {value}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export function MemberDetailsView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { memberOf, summaries, meId, workspace } = useChat();
  const member = memberOf(id);

  if (!member) return <DetailScreen>{null}</DetailScreen>;

  const direct = summaries.find(
    (item) =>
      item.conversation.kind === "direct" &&
      item.conversation.memberIds.includes(member.id),
  );
  const online = onlineMemberIds.has(member.id);
  const presence = presenceLabel(member.id);

  const memberId = member.id;

  function message() {
    const conversationId = createConversation({
      workspaceId: workspace.id,
      meId,
      memberIds: [memberId],
    });
    router.dismissTo({
      pathname: "/messages/[id]",
      params: { id: conversationId },
    });
  }

  return (
    <DetailScreen>
      <DetailHero
        avatar={
          <PresenceAvatar
            member={member}
            size={heroSize}
            ringColor={colors.background}
          />
        }
        title={member.name}
        subtitle={`${presence} · ${member.role}`}
        subtitleColor={online ? colors.system.green : undefined}
      />

      <DetailActions
        actions={[
          {
            key: "message",
            label: "Message",
            icon: { ios: "message", android: "chat_bubble" },
            onPress: message,
          },
          {
            key: "mail",
            label: "E-mail",
            icon: { ios: "envelope", android: "mail" },
            onPress: () => Linking.openURL(`mailto:${member.email}`),
          },
          ...(direct
            ? [
                {
                  key: "pin",
                  label: direct.conversation.pinned
                    ? "Désépingler"
                    : "Épingler",
                  icon: direct.conversation.pinned
                    ? ({ ios: "pin.slash", android: "keep_off" } as const)
                    : ({ ios: "pin", android: "keep" } as const),
                  onPress: () => {
                    Haptics.selectionAsync();
                    togglePin(direct.conversation.id);
                  },
                },
              ]
            : []),
        ]}
      />

      <DetailCard>
        <InfoRow
          icon={{ ios: "envelope", android: "mail" }}
          label="Email"
          value={member.email}
          tint={colors.primary}
          onPress={() => Linking.openURL(`mailto:${member.email}`)}
        />
        <Divider style={styles.infoDivider} />
        <InfoRow
          icon={{ ios: "bubble.left", android: "chat_bubble_outline" }}
          label="Statut"
          value={statusLabels[member.status]}
        />
      </DetailCard>

      <SharedMedia conversationId={direct?.conversation.id} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  strong: {
    fontWeight: "600",
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: 10,
  },
  infoDivider: {
    marginLeft: spacing[4] + 18 + spacing[3],
  },
  shared: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },
  tile: {
    width: tileSize,
    height: tileSize,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  sharedDivider: {
    marginLeft: spacing[3] + tileSize + spacing[3],
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
  thumb: {
    width: "32.6%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  fill: {
    width: "100%",
    height: "100%",
  },
  empty: {
    textAlign: "center",
    paddingVertical: spacing[6],
  },
});
