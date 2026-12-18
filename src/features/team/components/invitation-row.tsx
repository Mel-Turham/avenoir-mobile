import { SymbolView } from "expo-symbols";
import { Linking, StyleSheet, View } from "react-native";
import {
  Skeleton,
  SkeletonCircle,
  SkeletonLine,
} from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { ActionMenu } from "@/shared/components/molecules/action-menu";
import type { ActionMenuItem } from "@/shared/components/molecules/action-menu.types";
import { ContextMenu } from "@/shared/components/molecules/context-menu";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import { invitationStatus } from "../helpers/members";
import type { Invitation, InvitationStatus } from "../types";
import { InvitationStatusBadge } from "./invitation-status-badge";
import { RoleBadge } from "./role-badge";

const dayMs = 86_400_000;

function ago(date: Date, now: Date) {
  const days = Math.floor((now.getTime() - date.getTime()) / dayMs);
  if (days <= 0) return "aujourd’hui";
  return `il y a ${days} jour${days > 1 ? "s" : ""}`;
}

function since(invitation: Invitation, status: InvitationStatus) {
  if (status === "pending") return invitation.invitedAt;
  if (status === "expired") return invitation.expiresAt;
  return invitation.respondedAt ?? invitation.invitedAt;
}

export function InvitationRow({
  invitation,
  now,
  onResend,
  onCancel,
}: {
  invitation: Invitation;
  now: Date;
  onResend: () => void;
  onCancel: () => void;
}) {
  const { colors, scheme } = useTheme();
  const status = invitationStatus(invitation, now);
  const open = status === "pending" || status === "expired";
  const email: ActionMenuItem = {
    key: "email",
    label: "Envoyer un email",
    icon: { ios: "envelope", android: "mail" },
    onPress: () => Linking.openURL(`mailto:${invitation.email}`),
  };
  const items: ActionMenuItem[] = open
    ? [
        {
          key: "resend",
          label: "Renvoyer",
          icon: { ios: "arrow.clockwise", android: "refresh" },
          onPress: onResend,
        },
        email,
        {
          key: "cancel",
          label: "Annuler l’invitation",
          icon: { ios: "trash", android: "delete" },
          destructive: true,
          onPress: onCancel,
        },
      ]
    : [email];

  return (
    <ContextMenu
      accessibilityLabel={`Invitation ${invitation.email}`}
      groups={[
        items.filter((item) => !item.destructive),
        items.filter((item) => item.destructive),
      ]}
    >
      {() => (
        <View style={[styles.row, { backgroundColor: colors.card }]}>
          <View style={[styles.icon, { backgroundColor: groupedFill[scheme] }]}>
            <SymbolView
              name={{ ios: "envelope", android: "mail" }}
              size={16}
              tintColor={colors.mutedForeground}
            />
          </View>
          <View style={styles.text}>
            <ThemedText variant="body" numberOfLines={1}>
              {invitation.email}
            </ThemedText>
            <View style={styles.meta}>
              <RoleBadge role={invitation.role} />
              <InvitationStatusBadge status={status} />
              <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
                {ago(since(invitation, status), now)}
              </ThemedText>
            </View>
          </View>
          <ActionMenu
            accessibilityLabel={`Actions pour ${invitation.email}`}
            items={items}
          />
        </View>
      )}
    </ContextMenu>
  );
}

const emailWidths = ["64%", "52%", "72%", "58%"] as const;

export function InvitationRowSkeleton({ index }: { index: number }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { backgroundColor: colors.card }]}>
      <SkeletonCircle size={40} />
      <View style={styles.text}>
        <SkeletonLine width={emailWidths[index % emailWidths.length]} />
        <View style={styles.meta}>
          <Skeleton width={54} height={18} radius={radius.full} />
          <Skeleton width={68} height={18} radius={radius.full} />
          <SkeletonLine variant="footnote" width={72} />
        </View>
      </View>
      <View style={styles.menuSlot}>
        <Skeleton width={18} height={4} radius={radius.full} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[2],
    paddingLeft: spacing[3],
    paddingRight: spacing[1],
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
    gap: 3,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
  },
  menuSlot: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
