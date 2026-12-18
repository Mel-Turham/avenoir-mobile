import * as Haptics from "expo-haptics";
import { router, Stack } from "expo-router";
import { Fragment, useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { Button } from "@/shared/components/atoms/button";
import { Divider } from "@/shared/components/atoms/divider";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { FilterChips } from "@/shared/components/molecules/filter-chips";
import { InboxRowSkeleton } from "@/shared/components/molecules/inbox-row-skeleton";
import { SearchField } from "@/shared/components/molecules/search-field";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { SwipeActions } from "@/shared/components/molecules/swipe-actions";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";
import { snackbar } from "@/shared/utils/snackbar";
import { normalizeText } from "@/shared/utils/text";
import { MailRow, mailRowInset } from "../components/mail-row";
import { folderCount, folderMeta, folderOrder } from "../helpers/folders";
import { useMail } from "../hooks/use-mail";
import {
  markAllRead,
  removeMail,
  restoreMail,
  setRead,
  toggleFlag,
} from "../store/mail-store";
import {
  type Mail,
  type MailFilter,
  type MailFolderRole,
  UNIFIED_INBOX,
} from "../types";

function matches(mail: Mail, term: string) {
  return [
    mail.from.name ?? "",
    mail.from.email,
    mail.subject,
    mail.preview,
    ...mail.to.map((address) => address.name ?? address.email),
  ].some((value) => normalizeText(value).includes(term));
}

const mailSkeletons = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8"];

export function MailboxView() {
  const { loading, reload } = useFirstLoad("mailbox");
  const refresh = usePullRefresh(reload);
  const { colors } = useTheme();
  const { accounts, mails, timeFormat } = useMail();
  const [scope, setScope] = useState<string>(UNIFIED_INBOX);
  const [folder, setFolder] = useState<MailFolderRole>("inbox");
  const [filter, setFilter] = useState<MailFilter>("all");
  const [query, setQuery] = useState("");
  const now = useMemo(() => new Date(), []);
  const ios = Platform.OS === "ios";
  const icons = useMaterialIcons(
    { compose: "edit_square", more: "more_horiz" },
    colors.foreground,
  );

  const unified = scope === UNIFIED_INBOX || accounts.length < 2;
  const account = accounts.find((item) => item.id === scope) ?? accounts[0];
  const activeFolder = unified ? "inbox" : folder;
  const inScope = mails.filter(
    (mail) =>
      mail.folder === activeFolder &&
      (unified || mail.accountId === account?.id),
  );
  const term = normalizeText(query.trim());
  const visible = inScope
    .filter((mail) => (filter === "unread" ? !mail.isRead : true))
    .filter((mail) => (term ? matches(mail, term) : true))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  const unread = inScope.filter((mail) => !mail.isRead);
  const brands = Object.fromEntries(
    accounts.map((item) => [item.id, item.brand]),
  );

  function changeScope(value: string) {
    setScope(value);
    setFolder("inbox");
    setFilter("all");
  }

  function open(mail: Mail) {
    router.push({ pathname: "/messages/mail/[id]", params: { id: mail.id } });
  }

  function trash(mail: Mail) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    removeMail(mail.id);
    snackbar.show({
      title:
        mail.folder === "deleted"
          ? "Message supprimé"
          : "Déplacé dans la corbeille",
      button: { title: "Annuler", onPress: () => restoreMail(mail) },
    });
  }

  const compose = () => router.push("/messages/mail/compose");

  if (accounts.length === 0) {
    return (
      <>
        <Stack.Screen options={{ title: "E-mails" }} />
        <ScrollView
          refreshControl={refresh}
          contentInsetAdjustmentBehavior="automatic"
          style={{ backgroundColor: colors.background }}
          contentContainerStyle={styles.scroll}
        >
          <EmptyState
            illustration="envelope"
            title="Aucun compte connecté"
            message="Connectez Gmail, Outlook ou une autre boîte pour retrouver vos e-mails ici."
          >
            <Button
              title="Connecter un compte"
              systemImage="plus"
              onPress={() => router.push("/settings/integrations")}
            />
          </EmptyState>
        </ScrollView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: "E-mails" }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu
          icon={ios ? "ellipsis" : icons.more}
          accessibilityLabel="Plus d’options"
        >
          <Stack.Toolbar.MenuAction
            icon="envelope.open"
            disabled={unread.length === 0}
            onPress={() => markAllRead(unread.map((mail) => mail.id))}
          >
            Tout marquer comme lu
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon="person.crop.circle.badge.plus"
            onPress={() => router.push("/settings/integrations")}
          >
            Gérer les comptes
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Button
          icon={ios ? "square.and.pencil" : icons.compose}
          accessibilityLabel="Nouveau message"
          onPress={compose}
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
        <View style={[styles.header, { backgroundColor: colors.background }]}>
          <SearchField
            placeholder="Rechercher dans les e-mails…"
            accessibilityLabel="Rechercher un e-mail"
            onChangeText={setQuery}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.controls}
          contentContainerStyle={styles.controlsContent}
        >
          {accounts.length > 1 ? (
            <SelectMenu
              variant="chip"
              accessibilityLabel="Boîte aux lettres"
              value={unified ? UNIFIED_INBOX : scope}
              onChange={changeScope}
              active={!unified}
              options={[
                {
                  value: UNIFIED_INBOX,
                  label: "Toutes les boîtes",
                  icon: { ios: "tray.2", android: "all_inbox" },
                },
                ...accounts.map((item) => ({
                  value: item.id,
                  label: item.label ?? item.email,
                  icon: { ios: "envelope", android: "mail" } as const,
                })),
              ]}
            />
          ) : null}
          {unified ? null : (
            <SelectMenu
              variant="chip"
              accessibilityLabel="Dossier"
              value={folder}
              onChange={(value) => {
                setFolder(value);
                setFilter("all");
              }}
              active={folder !== "inbox"}
              options={folderOrder.map((role) => {
                const items = mails.filter(
                  (mail) =>
                    mail.accountId === account?.id && mail.folder === role,
                );
                const count = folderCount(
                  role,
                  items.length,
                  items.filter((mail) => !mail.isRead).length,
                );
                return {
                  value: role,
                  label: count
                    ? `${folderMeta[role].label} · ${count}`
                    : folderMeta[role].label,
                  icon: folderMeta[role].icon,
                };
              })}
            />
          )}
          <FilterChips
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "Tous" },
              { value: "unread", label: "Non lus", count: unread.length },
            ]}
          />
        </ScrollView>

        {loading ? (
          <View style={styles.list}>
            {mailSkeletons.map((key, index) => (
              <Fragment key={key}>
                {index > 0 ? <Divider style={styles.divider} /> : null}
                <InboxRowSkeleton index={index} lines={2} />
              </Fragment>
            ))}
          </View>
        ) : visible.length === 0 ? (
          <EmptyState
            illustration={
              term ? "search" : filter === "unread" ? "done" : "inbox"
            }
            title={
              term
                ? "Aucun résultat"
                : filter === "unread"
                  ? "Tout est lu"
                  : "Dossier vide"
            }
            message={
              term
                ? "Aucun e-mail ne correspond à votre recherche."
                : filter === "unread"
                  ? "Vous avez lu tous vos e-mails."
                  : "Les e-mails de ce dossier apparaîtront ici."
            }
          />
        ) : (
          <View style={styles.list}>
            {visible.map((mail, index) => (
              <Fragment key={mail.id}>
                {index > 0 ? <Divider style={styles.divider} /> : null}
                <SwipeActions
                  actions={[
                    mail.isRead
                      ? {
                          key: "unread",
                          label: "Non lu",
                          icon: {
                            ios: "envelope.badge.fill",
                            android: "mark_email_unread",
                          },
                          color: colors.system.blue,
                          onPress: () => setRead(mail.id, false),
                        }
                      : {
                          key: "read",
                          label: "Lu",
                          icon: {
                            ios: "envelope.open.fill",
                            android: "drafts",
                          },
                          color: colors.system.blue,
                          onPress: () => setRead(mail.id, true),
                        },
                    {
                      key: "flag",
                      label: mail.flagged ? "Retirer" : "Marquer",
                      icon: { ios: "flag.fill", android: "flag" },
                      color: colors.system.orange,
                      onPress: () => {
                        Haptics.selectionAsync();
                        toggleFlag(mail.id);
                      },
                    },
                    {
                      key: "trash",
                      label: "Corbeille",
                      icon: { ios: "trash.fill", android: "delete" },
                      color: colors.system.red,
                      onPress: () => trash(mail),
                    },
                  ]}
                >
                  <MailRow
                    mail={mail}
                    now={now}
                    timeFormat={timeFormat}
                    brand={
                      unified && accounts.length > 1
                        ? brands[mail.accountId]
                        : undefined
                    }
                    onPress={() => open(mail)}
                  />
                </SwipeActions>
              </Fragment>
            ))}
          </View>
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
  header: {
    gap: spacing[3],
    marginHorizontal: -spacing[4],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    zIndex: 1,
  },
  controls: {
    marginHorizontal: -spacing[4],
    flexGrow: 0,
  },
  controlsContent: {
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    alignItems: "center",
  },
  list: {
    marginHorizontal: -spacing[4],
    marginLeft: -spacing[3],
    overflow: "hidden",
  },
  divider: {
    marginLeft: mailRowInset,
  },
});
