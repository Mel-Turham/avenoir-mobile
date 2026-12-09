import { SymbolView } from "expo-symbols";
import { Fragment, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { NativeSheet } from "@/shared/components/molecules/native-sheet";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import type { Workspace } from "../types";
import { WorkspaceBadge } from "./workspace-badge";

type WorkspaceSheetProps = {
  visible: boolean;
  workspaces: Workspace[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
};

export function WorkspaceSheet({
  visible,
  workspaces,
  activeId,
  onSelect,
  onClose,
}: WorkspaceSheetProps) {
  const { colors } = useTheme();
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
    <NativeSheet visible={visible} title="Espaces de travail" onClose={onClose}>
      <Group label="Personnel">{personal.map(renderRow)}</Group>
      <Group label="Équipes">{teams.map(renderRow)}</Group>

      <Group>
        <Pressable
          accessibilityRole="button"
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
    </NativeSheet>
  );
}

function Group({ label, children }: { label?: string; children: ReactNode }) {
  const { scheme } = useTheme();

  return (
    <View style={styles.group}>
      {label ? (
        <ThemedText variant="footnote" tone="muted" style={styles.label}>
          {label.toUpperCase()}
        </ThemedText>
      ) : null}
      <View style={[styles.card, { backgroundColor: groupedFill[scheme] }]}>
        {Array.isArray(children)
          ? children.map((child, index) => (
              <Fragment key={(child as { key?: string }).key ?? index}>
                {child}
              </Fragment>
            ))
          : children}
      </View>
    </View>
  );
}

const groupedFill = {
  light: "rgba(118, 118, 128, 0.12)",
  dark: "rgba(255, 255, 255, 0.1)",
} as const;

const styles = StyleSheet.create({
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
