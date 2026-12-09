import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { useWorkspace, WorkspaceBadge } from "@/features/workspace";
import { Avatar } from "@/shared/components/atoms/avatar";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

import type { AccountMenuProps, AccountTarget } from "./account-menu.types";

type AccountMenuContentProps = AccountMenuProps & {
  onSwitchWorkspace: () => void;
};

export function AccountMenuContent({
  person,
  email,
  onNavigate,
  onSignOut,
  onSwitchWorkspace,
}: AccountMenuContentProps) {
  const { colors, scheme } = useTheme();
  const { workspace } = useWorkspace();
  const pressed = { backgroundColor: colors.sidebarAccent };

  const links: { key: AccountTarget; label: string; icon: Glyph }[] = [
    {
      key: "categories",
      label: "Catégories",
      icon: { ios: "tag", android: "sell" },
    },
    {
      key: "team",
      label: workspace.kind === "team" ? "Équipe" : "Mon activité",
      icon: { ios: "person.2", android: "group" },
    },
    {
      key: "settings",
      label: "Réglages",
      icon: { ios: "gearshape", android: "settings" },
    },
  ];

  return (
    <View style={styles.menu}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onNavigate("profile")}
        style={styles.identity}
      >
        <Avatar initials={person.initials} color={person.color} size={40} />
        <View style={styles.flex}>
          <ThemedText variant="headline" numberOfLines={1}>
            {person.name}
          </ThemedText>
          <ThemedText variant="footnote" tone="muted" numberOfLines={1}>
            {email}
          </ThemedText>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Espace ${workspace.name}, changer d’espace`}
        onPress={onSwitchWorkspace}
        style={({ pressed: active }) => [
          styles.workspace,
          { backgroundColor: groupedFill[scheme] },
          active && pressed,
        ]}
      >
        <WorkspaceBadge workspace={workspace} size={32} />
        <View style={styles.flex}>
          <ThemedText variant="caption2" tone="muted" style={styles.kicker}>
            ESPACE
          </ThemedText>
          <ThemedText variant="headline" numberOfLines={1}>
            {workspace.name}
          </ThemedText>
        </View>
        <SymbolView
          name={{ ios: "chevron.up.chevron.down", android: "unfold_more" }}
          size={13}
          tintColor={colors.mutedForeground}
        />
      </Pressable>

      <View style={[styles.separator, { backgroundColor: colors.border }]} />

      {links.map((link) => (
        <Pressable
          key={link.key}
          accessibilityRole="button"
          onPress={() => onNavigate(link.key)}
          style={({ pressed: active }) => [
            styles.row,
            link.key === "settings" && styles.spaced,
            active && pressed,
          ]}
        >
          <SymbolView
            name={link.icon}
            size={19}
            tintColor={colors.foreground}
            style={styles.icon}
          />
          <ThemedText variant="body" style={styles.flex}>
            {link.label}
          </ThemedText>
          <SymbolView
            name={{ ios: "chevron.right", android: "chevron_right" }}
            size={12}
            weight="semibold"
            tintColor={colors.mutedForeground}
          />
        </Pressable>
      ))}

      <View style={[styles.separator, { backgroundColor: colors.border }]} />

      <Pressable
        accessibilityRole="button"
        onPress={onSignOut}
        style={({ pressed: active }) => [styles.row, active && pressed]}
      >
        <SymbolView
          name={{
            ios: "rectangle.portrait.and.arrow.right",
            android: "logout",
          }}
          size={19}
          tintColor={colors.destructive}
          style={styles.icon}
        />
        <ThemedText variant="body" tone="destructive">
          Se déconnecter
        </ThemedText>
      </Pressable>
    </View>
  );
}

const groupedFill = {
  light: "rgba(118, 118, 128, 0.12)",
  dark: "rgba(255, 255, 255, 0.1)",
} as const;

const styles = StyleSheet.create({
  menu: {
    width: 260,
    padding: spacing[1.5],
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: 10,
    paddingTop: spacing[2],
    paddingBottom: spacing[3],
  },
  flex: {
    flex: 1,
  },
  workspace: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    padding: spacing[2],
    paddingRight: spacing[3],
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
  kicker: {
    fontWeight: "600",
    letterSpacing: 0.4,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 10,
    marginVertical: spacing[1.5],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: 10,
    paddingVertical: spacing[2],
    borderRadius: radius.xl,
  },
  spaced: {
    marginTop: spacing[2],
  },
  icon: {
    width: 22,
    height: 22,
  },
});
