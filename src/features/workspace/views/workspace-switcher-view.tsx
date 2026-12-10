import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Children, Fragment, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Divider } from "@/shared/components/atoms/divider";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, surfaces } from "@/shared/theme";

import { WorkspaceBadge } from "../components/workspace-badge";
import { useWorkspace } from "../providers/workspace-provider";
import type { Workspace } from "../types";

export function WorkspaceSwitcherView() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { workspace, workspaces, selectWorkspace } = useWorkspace();
  const activeId = workspace.id;

  function onSelect(id: string) {
    if (id !== activeId) {
      selectWorkspace(id);
      Haptics.selectionAsync();
    }
    router.back();
  }
  const personal = workspaces.filter((item) => item.kind === "personal");
  const teams = workspaces.filter((item) => item.kind === "team");

  function renderRow(item: Workspace) {
    const active = item.id === activeId;

    return (
      <Pressable
        key={item.id}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => onSelect(item.id)}
        style={({ pressed }) => [
          styles.row,
          pressed && { backgroundColor: colors.sidebarAccent },
        ]}
      >
        <WorkspaceBadge workspace={item} />
        <View style={styles.flex}>
          <ThemedText variant="body" style={active ? styles.strong : undefined}>
            {item.name}
          </ThemedText>
          <View style={styles.caption}>
            {item.kind === "personal" ? (
              <SymbolView
                name={{ ios: "lock", android: "lock" }}
                size={11}
                tintColor={colors.mutedForeground}
              />
            ) : null}
            <ThemedText variant="footnote" tone="muted">
              {item.kind === "personal"
                ? "Privé, visible par vous seul"
                : `${item.members} membres`}
            </ThemedText>
          </View>
        </View>
        {active ? (
          <SymbolView
            name={{ ios: "checkmark", android: "check" }}
            size={16}
            weight="semibold"
            tintColor={colors.primary}
          />
        ) : null}
      </Pressable>
    );
  }

  return (
    <View
      style={[
        styles.sheet,
        { paddingBottom: Math.max(insets.bottom, spacing[4]) },
      ]}
    >
      <View style={styles.header}>
        <IconButton
          icon={{ ios: "xmark", android: "close" }}
          accessibilityLabel="Fermer"
          onPress={() => router.back()}
        />
        <ThemedText variant="headline" accessibilityRole="header">
          Espaces de travail
        </ThemedText>
        <View style={styles.spacer} />
      </View>

      <Group label="Personnel">{personal.map(renderRow)}</Group>
      <Group label="Équipes">{teams.map(renderRow)}</Group>

      <Group inset={22}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            router.back();
            router.navigate({
              pathname: "/settings/[section]",
              params: { section: "workspace" },
            });
          }}
          style={({ pressed }) => [
            styles.row,
            pressed && { backgroundColor: colors.sidebarAccent },
          ]}
        >
          <SymbolView
            name={{ ios: "gearshape", android: "settings" }}
            size={20}
            tintColor={colors.foreground}
            style={styles.icon}
          />
          <ThemedText variant="body" style={styles.flex}>
            Paramètres de l’espace
          </ThemedText>
          <SymbolView
            name={{ ios: "chevron.right", android: "chevron_right" }}
            size={13}
            weight="semibold"
            tintColor={colors.mutedForeground}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/home/new-workspace")}
          style={({ pressed }) => [
            styles.row,
            pressed && { backgroundColor: colors.sidebarAccent },
          ]}
        >
          <SymbolView
            name={{ ios: "plus", android: "add" }}
            size={20}
            tintColor={colors.primary}
            style={styles.icon}
          />
          <ThemedText variant="body" tone="primary">
            Nouvel espace de travail
          </ThemedText>
        </Pressable>
      </Group>
    </View>
  );
}

function Group({
  label,
  inset = 36,
  children,
}: {
  label?: string;
  inset?: number;
  children: ReactNode;
}) {
  const { scheme } = useTheme();

  return (
    <View style={styles.group}>
      {label ? (
        <ThemedText variant="footnote" tone="muted" style={styles.label}>
          {label.toUpperCase()}
        </ThemedText>
      ) : null}
      <View style={[styles.card, { backgroundColor: surfaces[scheme].group }]}>
        {Children.toArray(children).map((child, index) => (
          <Fragment key={(child as { key?: string }).key ?? index}>
            {index > 0 ? (
              <Divider style={{ marginLeft: spacing[3] * 2 + inset }} />
            ) : null}
            {child}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  spacer: {
    width: 36,
  },
  group: {
    gap: spacing[2],
  },
  label: {
    fontWeight: "500",
    paddingHorizontal: spacing[1],
  },
  card: {
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: 11,
  },
  flex: {
    flex: 1,
  },
  strong: {
    fontWeight: "600",
  },
  caption: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  icon: {
    width: 22,
    height: 22,
  },
});
