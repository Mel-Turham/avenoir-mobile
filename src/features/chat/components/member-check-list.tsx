import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { Fragment } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import type { TeamMember } from "@/features/team";
import { Avatar } from "@/shared/components/atoms/avatar";
import { Divider } from "@/shared/components/atoms/divider";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, surfaces } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

const avatarSize = 36;

export function MemberCheckList({
  members,
  selected,
  onToggle,
}: {
  members: TeamMember[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const { colors, scheme } = useTheme();

  return (
    <View style={[styles.group, { backgroundColor: surfaces[scheme].group }]}>
      {members.map((member, index) => {
        const checked = selected.includes(member.id);
        return (
          <Fragment key={member.id}>
            {index > 0 ? <Divider style={styles.divider} /> : null}
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel={member.name}
              accessibilityState={{ checked }}
              onPress={() => {
                Haptics.selectionAsync();
                onToggle(member.id);
              }}
              style={({ pressed }) => [
                styles.row,
                pressed && {
                  backgroundColor: withAlpha(colors.foreground, 0.05),
                },
              ]}
            >
              <Avatar
                initials={member.initials}
                color={member.color}
                size={avatarSize}
              />
              <View style={styles.text}>
                <ThemedText variant="body" numberOfLines={1}>
                  {member.name}
                </ThemedText>
                <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
                  {member.email}
                </ThemedText>
              </View>
              <View
                style={[
                  styles.check,
                  checked
                    ? {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      }
                    : { borderColor: withAlpha(colors.foreground, 0.25) },
                ]}
              >
                {checked ? (
                  <SymbolView
                    name={{ ios: "checkmark", android: "check" }}
                    size={11}
                    weight="bold"
                    tintColor={colors.primaryForeground}
                  />
                ) : null}
              </View>
            </Pressable>
          </Fragment>
        );
      })}
      {members.length === 0 ? (
        <EmptyState
          illustration="search"
          title="Aucun résultat"
          message="Aucun membre ne correspond à votre recherche."
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    borderRadius: radius["3xl"],
    borderCurve: "continuous",
    overflow: "hidden",
    paddingVertical: spacing[1],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: 10,
  },
  text: {
    flex: 1,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    marginLeft: spacing[4] + avatarSize + spacing[3],
  },
});
