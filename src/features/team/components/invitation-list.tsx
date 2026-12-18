import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { Fragment } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Divider } from "@/shared/components/atoms/divider";
import { SkeletonLine } from "@/shared/components/atoms/skeleton";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

import { cancelInvitation, resendInvitation } from "../store/team-store";
import type { Invitation } from "../types";
import { InvitationRow, InvitationRowSkeleton } from "./invitation-row";

export function InvitationList({
  workspaceId,
  invitations,
  now,
  limit,
  title = "INVITATIONS EN ATTENTE",
  note = true,
  onShowAll,
}: {
  workspaceId: string;
  invitations: Invitation[];
  now: Date;
  limit?: number;
  title?: string;
  note?: boolean;
  onShowAll?: () => void;
}) {
  const { colors } = useTheme();
  const shown = limit ? invitations.slice(0, limit) : invitations;
  const more = limit !== undefined && invitations.length > limit;

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <ThemedText variant="footnote" tone="muted" style={styles.label}>
          {`${title} · ${invitations.length}`}
        </ThemedText>
        {more && onShowAll ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voir toutes les invitations"
            hitSlop={8}
            onPress={onShowAll}
            style={styles.more}
          >
            <ThemedText variant="subheadline" tone="primary">
              Voir tout
            </ThemedText>
            <SymbolView
              name={{ ios: "chevron.right", android: "chevron_right" }}
              size={11}
              weight="semibold"
              tintColor={colors.primary}
            />
          </Pressable>
        ) : null}
      </View>
      <Surface style={styles.list}>
        {shown.map((invitation, index) => (
          <Fragment key={invitation.id}>
            {index > 0 ? <Divider style={styles.divider} /> : null}
            <InvitationRow
              invitation={invitation}
              now={now}
              onResend={() => {
                resendInvitation(workspaceId, invitation.id);
                Haptics.notificationAsync(
                  Haptics.NotificationFeedbackType.Success,
                );
              }}
              onCancel={() => cancelInvitation(workspaceId, invitation.id)}
            />
          </Fragment>
        ))}
      </Surface>
      {note ? (
        <ThemedText variant="footnote" tone="muted" style={styles.note}>
          Les invitations expirent au bout de 7 jours. Renvoyez-en une pour
          prolonger sa validité.
        </ThemedText>
      ) : null}
    </View>
  );
}

const skeletonRows = ["i1", "i2", "i3", "i4"];

export function InvitationListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <SkeletonLine variant="footnote" width={150} />
      </View>
      <Surface style={styles.list}>
        {skeletonRows.slice(0, rows).map((key, index) => (
          <Fragment key={key}>
            {index > 0 ? <Divider style={styles.divider} /> : null}
            <InvitationRowSkeleton index={index} />
          </Fragment>
        ))}
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing[1.5],
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[1],
  },
  label: {
    fontWeight: "500",
  },
  more: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  list: {
    paddingVertical: spacing[1],
    overflow: "hidden",
  },
  divider: {
    marginLeft: spacing[3] + 40 + spacing[3],
  },
  note: {
    paddingHorizontal: spacing[1],
  },
});
