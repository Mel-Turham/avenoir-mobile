import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius } from "@/shared/theme";

import type { Workspace } from "../types";

type WorkspaceBadgeProps = {
  workspace: Workspace;
  size?: number;
};

export function WorkspaceBadge({ workspace, size = 36 }: WorkspaceBadgeProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          backgroundColor: colors.system[workspace.color],
        },
      ]}
    >
      <ThemedText
        variant="headline"
        style={{ color: colors.primaryForeground }}
      >
        {workspace.initials}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.lg,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
});
