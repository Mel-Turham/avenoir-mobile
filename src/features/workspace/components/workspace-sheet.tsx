import { BottomSheet, RNHostView } from "@expo/ui";
import { SymbolView } from "expo-symbols";
import { Fragment, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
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
  const insets = useSafeAreaInsets();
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
    <BottomSheet isPresented={visible} onDismiss={onClose} contentPadding={0}>
      <RNHostView matchContents={{ vertical: true }}>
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
              onPress={onClose}
            />
            <ThemedText
              variant="headline"
              accessibilityRole="header"
              style={styles.title}
            >
              Espaces de travail
            </ThemedText>
            <View style={styles.placeholder} />
          </View>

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
        </View>
      </RNHostView>
    </BottomSheet>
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
  sheet: {
    gap: spacing[5],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    flex: 1,
    textAlign: "center",
  },
  placeholder: {
    width: 50,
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
