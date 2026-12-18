import * as Haptics from "expo-haptics";
import { router, Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { Divider } from "@/shared/components/atoms/divider";
import {
  Skeleton,
  SkeletonCircle,
  SkeletonLine,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";
import { snackbar } from "@/shared/utils/snackbar";
import { listTime } from "@/shared/utils/time";

import { AttachmentList } from "../components/attachment-list";
import { SenderAvatar } from "../components/sender-avatar";
import { folderMeta, folderOrder, isOutgoing } from "../helpers/folders";
import { addressLabel, fullDate } from "../helpers/format";
import { useMail } from "../hooks/use-mail";
import {
  moveTo,
  removeMail,
  restoreMail,
  setRead,
  toggleFlag,
} from "../store/mail-store";
import type { ComposeMode, Mail, MailAddress } from "../types";

function Recipients({ label, list }: { label: string; list: MailAddress[] }) {
  if (list.length === 0) return null;
  return (
    <ThemedText variant="footnote" tone="muted">
      <ThemedText variant="footnote" style={styles.detailLabel}>
        {label}
      </ThemedText>{" "}
      {list
        .map((address) =>
          address.name ? `${address.name} <${address.email}>` : address.email,
        )
        .join(", ")}
    </ThemedText>
  );
}

const bodyLines = [
  { key: "l1", width: "96%" },
  { key: "l2", width: "100%" },
  { key: "l3", width: "88%" },
  { key: "l4", width: "94%" },
  { key: "l5", width: "62%" },
  { key: "l6", width: "0%" },
  { key: "l7", width: "92%" },
  { key: "l8", width: "98%" },
  { key: "l9", width: "70%" },
] as const;

export function MailReaderView({ id }: { id: string }) {
  const { colors } = useTheme();
  const { accounts, mails, timeFormat } = useMail();
  const [expanded, setExpanded] = useState(false);
  const { loading, reload } = useFirstLoad(`mail-${id}`);
  const refresh = usePullRefresh(reload);
  const mail = mails.find((item) => item.id === id);
  const ios = Platform.OS === "ios";

  useEffect(() => {
    if (mail && !mail.isRead) setRead(mail.id, true);
  }, [mail]);

  if (!mail) {
    return (
      <>
        <Stack.Screen options={{ title: "" }} />
        <EmptyState
          illustration="error"
          title="Message introuvable"
          message="Ce message a peut-être été supprimé."
        />
      </>
    );
  }

  const current: Mail = mail;
  const account = accounts.find((item) => item.id === current.accountId);
  const outgoing = isOutgoing(current.folder);
  const toMe =
    !outgoing &&
    current.to.length === 1 &&
    current.to[0].email === account?.email &&
    current.cc.length === 0;

  const canReplyAll =
    new Set(
      [current.from, ...current.to, ...current.cc]
        .map((address) => address.email)
        .filter((email) => email !== account?.email),
    ).size > 1;

  function reply(mode: ComposeMode) {
    router.push({
      pathname: "/messages/mail/compose",
      params: { mode, source: current.id },
    });
  }

  function move(folder: Mail["folder"], title: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    moveTo(current.id, folder);
    router.back();
    snackbar.show({
      title,
      button: { title: "Annuler", onPress: () => restoreMail(current) },
    });
  }

  function trash() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    removeMail(current.id);
    router.back();
    snackbar.show({
      title:
        current.folder === "deleted"
          ? "Message supprimé"
          : "Déplacé dans la corbeille",
      button: { title: "Annuler", onPress: () => restoreMail(current) },
    });
  }

  return (
    <>
      <Stack.Screen options={{ title: "" }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="ellipsis" accessibilityLabel="Plus d’actions">
          {ios ? null : (
            <Stack.Toolbar.MenuAction
              icon="arrowshape.turn.up.left"
              onPress={() => reply("reply")}
            >
              Répondre
            </Stack.Toolbar.MenuAction>
          )}
          {canReplyAll ? (
            <Stack.Toolbar.MenuAction
              icon="arrowshape.turn.up.left.2"
              onPress={() => reply("replyAll")}
            >
              Répondre à tous
            </Stack.Toolbar.MenuAction>
          ) : null}
          <Stack.Toolbar.MenuAction
            icon="arrowshape.turn.up.right"
            onPress={() => reply("forward")}
          >
            Transférer
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon="envelope.badge"
            onPress={() => {
              setRead(current.id, false);
              router.back();
            }}
          >
            Marquer comme non lu
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon={current.folder === "junk" ? "tray" : "xmark.bin"}
            onPress={() =>
              current.folder === "junk"
                ? move("inbox", "Déplacé dans la réception")
                : move("junk", "Déplacé dans les indésirables")
            }
          >
            {current.folder === "junk"
              ? "Ce n’est pas indésirable"
              : "Courrier indésirable"}
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
      {ios ? (
        <Stack.Toolbar placement="bottom">
          <Stack.Toolbar.Button
            icon={current.flagged ? "flag.fill" : "flag"}
            accessibilityLabel={
              current.flagged ? "Retirer l’indicateur" : "Marquer"
            }
            onPress={() => {
              Haptics.selectionAsync();
              toggleFlag(current.id);
            }}
          />
          <Stack.Toolbar.Menu icon="folder" accessibilityLabel="Déplacer">
            {folderOrder
              .filter(
                (role) =>
                  role !== current.folder &&
                  role !== "drafts" &&
                  role !== "sent",
              )
              .map((role) => (
                <Stack.Toolbar.MenuAction
                  key={role}
                  icon={folderMeta[role].icon.ios}
                  onPress={() =>
                    move(role, `Déplacé : ${folderMeta[role].label}`)
                  }
                >
                  {folderMeta[role].label}
                </Stack.Toolbar.MenuAction>
              ))}
          </Stack.Toolbar.Menu>
          {current.folder === "archive" ? null : (
            <Stack.Toolbar.Button
              icon="archivebox"
              accessibilityLabel="Archiver"
              onPress={() => move("archive", "Archivé")}
            />
          )}
          <Stack.Toolbar.Button
            icon="trash"
            accessibilityLabel="Supprimer"
            onPress={trash}
          />
          <Stack.Toolbar.Spacer />
          <Stack.Toolbar.Button
            icon="arrowshape.turn.up.left"
            accessibilityLabel="Répondre"
            onPress={() => reply("reply")}
          />
          <Stack.Toolbar.Button
            icon="square.and.pencil"
            accessibilityLabel="Nouveau message"
            onPress={() => reply("new")}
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
        {loading ? (
          <>
            <View>
              <SkeletonLine variant="title2" width="92%" />
              <SkeletonLine variant="title2" width="54%" />
            </View>
            <View style={styles.sender}>
              <SkeletonCircle size={44} />
              <View style={styles.senderText}>
                <View style={styles.senderTop}>
                  <View style={styles.flex}>
                    <SkeletonLine variant="headline" width="48%" />
                  </View>
                  <SkeletonLine variant="footnote" width={40} />
                </View>
                <SkeletonLine variant="footnote" width="36%" />
              </View>
            </View>
            <Divider />
            <View>
              {bodyLines.map((line) => (
                <View key={line.key} style={styles.bodyLine}>
                  <Skeleton width={line.width} height={12} />
                </View>
              ))}
            </View>
          </>
        ) : (
          <>
            <View style={styles.titleRow}>
              <ThemedText
                variant="title2"
                accessibilityRole="header"
                selectable
                style={styles.subject}
              >
                {current.subject}
              </ThemedText>
              {current.flagged ? (
                <SymbolView
                  name={{ ios: "flag.fill", android: "flag" }}
                  size={16}
                  tintColor={colors.system.orange}
                  style={styles.flag}
                />
              ) : null}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                expanded ? "Masquer les détails" : "Afficher les détails"
              }
              onPress={() => setExpanded((value) => !value)}
              style={styles.sender}
            >
              <SenderAvatar address={current.from} size={44} />
              <View style={styles.senderText}>
                <View style={styles.senderTop}>
                  <ThemedText
                    variant="headline"
                    numberOfLines={1}
                    style={styles.flex}
                  >
                    {addressLabel(current.from)}
                  </ThemedText>
                  <ThemedText variant="footnote" tone="muted">
                    {listTime(current.date, new Date(), timeFormat)}
                  </ThemedText>
                </View>
                <View style={styles.senderTop}>
                  <ThemedText
                    variant="footnote"
                    tone="muted"
                    numberOfLines={1}
                    style={styles.flex}
                  >
                    {toMe
                      ? "À moi"
                      : `À : ${current.to.map(addressLabel).join(", ")}${current.cc.length ? ` · Cc : ${current.cc.map(addressLabel).join(", ")}` : ""}`}
                  </ThemedText>
                  <SymbolView
                    name={
                      expanded
                        ? { ios: "chevron.up", android: "expand_less" }
                        : { ios: "chevron.down", android: "expand_more" }
                    }
                    size={11}
                    weight="semibold"
                    tintColor={colors.mutedForeground}
                  />
                </View>
              </View>
            </Pressable>

            {expanded ? (
              <View style={styles.details}>
                <Recipients label="De" list={[current.from]} />
                <Recipients label="À" list={current.to} />
                <Recipients label="Cc" list={current.cc} />
                <ThemedText variant="footnote" tone="muted">
                  {fullDate(current.date, timeFormat)}
                </ThemedText>
              </View>
            ) : null}

            <Divider />

            <ThemedText variant="body" selectable style={styles.body}>
              {current.body}
            </ThemedText>

            {current.attachments.length ? (
              <AttachmentList
                mailId={current.id}
                attachments={current.attachments}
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
    paddingTop: spacing[2],
    paddingBottom: screenBottom,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
  },
  subject: {
    flex: 1,
    fontWeight: "700",
  },
  flag: {
    marginTop: 6,
  },
  sender: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  senderText: {
    flex: 1,
    gap: 2,
  },
  senderTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  flex: {
    flex: 1,
  },
  details: {
    gap: spacing[1],
    paddingLeft: 44 + spacing[3],
  },
  detailLabel: {
    fontWeight: "600",
  },
  body: {
    lineHeight: 25,
  },
  bodyLine: {
    height: 25,
    justifyContent: "center",
  },
});
