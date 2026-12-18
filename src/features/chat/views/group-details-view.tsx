import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Fragment, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Badge } from "@/shared/components/atoms/badge";
import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { PresenceAvatar } from "../components/conversation-avatar";
import {
  DetailActions,
  DetailCard,
  DetailHero,
  DetailScreen,
  DetailSection,
  TextLink,
  TintedPill,
} from "../components/detail-parts";
import { GroupAvatar } from "../components/group-avatar";
import { SharedMedia } from "../components/shared-media";
import { GroupChatContext } from "../helpers/avatar-variant";
import { groupSlug } from "../helpers/format";
import { onlineMemberIds, presenceLabel } from "../helpers/mock-data";
import { useChat } from "../hooks/use-chat";
import { leaveConversation, togglePin } from "../store/chat-store";

const avatarSize = 40;
const heroSize = 96;

export function GroupDetailsView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { summaries, memberOf, meId } = useChat();
  const [leaving, setLeaving] = useState(false);
  const summary = summaries.find((item) => item.conversation.id === id);

  if (!summary) return <DetailScreen>{null}</DetailScreen>;

  const { conversation, title } = summary;
  const creator = memberOf(conversation.createdById);
  const members = conversation.memberIds
    .flatMap((memberId) => {
      const member = memberOf(memberId);
      return member ? [member] : [];
    })
    .sort((a, b) =>
      a.id === meId
        ? -1
        : b.id === meId
          ? 1
          : a.name.localeCompare(b.name, "fr"),
    );
  const link = `avenoir.app/chat/${groupSlug(title)}`;
  const creatorName =
    conversation.createdById === meId ? "vous" : creator?.name.split(" ")[0];

  function edit() {
    router.push({
      pathname: "/messages/edit/[id]",
      params: { id: conversation.id },
    });
  }

  function add() {
    router.push({
      pathname: "/messages/add/[id]",
      params: { id: conversation.id },
    });
  }

  return (
    <GroupChatContext value>
      <DetailScreen>
        <DetailHero
          avatar={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Modifier l’image du groupe"
              onPress={edit}
            >
              <GroupAvatar
                conversation={conversation}
                title={title}
                size={heroSize}
              />
              <View
                style={[
                  styles.editBadge,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.background,
                  },
                ]}
              >
                <SymbolView
                  name={{ ios: "pencil", android: "edit" }}
                  size={13}
                  weight="semibold"
                  tintColor={colors.foreground}
                />
              </View>
            </Pressable>
          }
          title={title}
          subtitle={`Groupe · ${conversation.memberIds.length} membres${creatorName ? ` · créé par ${creatorName}` : ""}`}
        />

        <DetailActions
          actions={[
            {
              key: "edit",
              label: "Modifier",
              icon: { ios: "pencil", android: "edit" },
              onPress: edit,
            },
            {
              key: "add",
              label: "Ajouter",
              icon: { ios: "person.badge.plus", android: "person_add" },
              onPress: add,
            },
            {
              key: "pin",
              label: conversation.pinned ? "Désépingler" : "Épingler",
              icon: conversation.pinned
                ? { ios: "pin.slash", android: "keep_off" }
                : { ios: "pin", android: "keep" },
              onPress: () => {
                Haptics.selectionAsync();
                togglePin(conversation.id);
              },
            },
            {
              key: "leave",
              label: "Quitter",
              icon: {
                ios: "rectangle.portrait.and.arrow.right",
                android: "logout",
              },
              destructive: true,
              onPress: () => setLeaving(true),
            },
          ]}
        />

        {conversation.description ? (
          <DetailSection label="Description">
            <DetailCard padded>
              <ThemedText variant="body">{conversation.description}</ThemedText>
            </DetailCard>
          </DetailSection>
        ) : null}

        <DetailSection label="Lien du groupe">
          <DetailCard>
            <View style={styles.link}>
              <SymbolView
                name={{ ios: "link", android: "link" }}
                size={16}
                tintColor={colors.mutedForeground}
              />
              <ThemedText
                variant="subheadline"
                tone="muted"
                numberOfLines={1}
                style={styles.flex}
              >
                {link}
              </ThemedText>
              <TintedPill
                label="Copier"
                icon={{ ios: "doc.on.doc", android: "content_copy" }}
                onPress={() => {
                  Clipboard.setStringAsync(`https://${link}`);
                  Haptics.notificationAsync(
                    Haptics.NotificationFeedbackType.Success,
                  );
                }}
              />
            </View>
          </DetailCard>
        </DetailSection>

        <DetailSection
          label={`Membres · ${members.length}`}
          trailing={
            <TextLink
              label="Ajouter"
              icon={{ ios: "person.badge.plus", android: "person_add" }}
              onPress={add}
            />
          }
        >
          <DetailCard>
            {members.map((member, index) => {
              const me = member.id === meId;
              const online = onlineMemberIds.has(member.id) || me;
              return (
                <Fragment key={member.id}>
                  {index > 0 ? <Divider style={styles.divider} /> : null}
                  <Pressable
                    accessibilityRole={me ? undefined : "button"}
                    disabled={me}
                    onPress={() =>
                      router.push({
                        pathname: "/messages/person/[id]",
                        params: { id: member.id },
                      })
                    }
                    style={({ pressed }) => [
                      styles.member,
                      pressed && {
                        backgroundColor: withAlpha(colors.foreground, 0.05),
                      },
                    ]}
                  >
                    <PresenceAvatar
                      member={member}
                      size={avatarSize}
                      ringColor={colors.card}
                    />
                    <View style={styles.flex}>
                      <View style={styles.nameRow}>
                        <ThemedText
                          variant="body"
                          numberOfLines={1}
                          style={styles.shrink}
                        >
                          {me ? "Vous" : member.name}
                        </ThemedText>
                        {member.id === conversation.createdById ? (
                          <Badge label="Créateur" color={colors.primary} />
                        ) : null}
                      </View>
                      <ThemedText
                        variant="footnote"
                        tone="muted"
                        style={online ? { color: colors.system.green } : null}
                      >
                        {me ? "En ligne" : presenceLabel(member.id)}
                      </ThemedText>
                    </View>
                    {me ? null : (
                      <View
                        style={[
                          styles.profile,
                          {
                            backgroundColor: withAlpha(colors.foreground, 0.06),
                          },
                        ]}
                      >
                        <SymbolView
                          name={{ ios: "person", android: "person" }}
                          size={14}
                          tintColor={colors.mutedForeground}
                        />
                      </View>
                    )}
                  </Pressable>
                </Fragment>
              );
            })}
          </DetailCard>
        </DetailSection>

        <DetailSection label="Contenus partagés">
          <SharedMedia conversationId={conversation.id} />
        </DetailSection>

        <ConfirmDialog
          visible={leaving}
          title="Quitter le groupe ?"
          message={`Vous ne recevrez plus les messages du groupe ${title}. Un membre pourra vous ajouter à nouveau.`}
          confirmLabel="Quitter"
          onConfirm={() => {
            setLeaving(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            router.dismissTo("/messages");
            setTimeout(() => leaveConversation(conversation.id), 400);
          }}
          onDismiss={() => setLeaving(false)}
        />
      </DetailScreen>
    </GroupChatContext>
  );
}

const styles = StyleSheet.create({
  editBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: spacing[4],
    paddingRight: spacing[2],
    paddingVertical: spacing[2],
  },
  flex: {
    flex: 1,
  },
  shrink: {
    flexShrink: 1,
  },
  divider: {
    marginLeft: spacing[4] + avatarSize + spacing[3],
  },
  member: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: 10,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  profile: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
});
