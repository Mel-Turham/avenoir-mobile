import { StyleSheet, View } from "react-native";

import { GlossRim } from "@/shared/components/atoms/gloss-rim";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { gloss, glossText, radius } from "@/shared/theme";

import type { Workspace } from "../types";

type WorkspaceBadgeProps = {
  workspace: Workspace;
  size?: number;
};

export function WorkspaceBadge({ workspace, size = 36 }: WorkspaceBadgeProps) {
  const { colors, scheme } = useTheme();

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          backgroundColor: colors.system[workspace.color],
        },
        gloss(scheme),
      ]}
    >
      <ThemedText
        variant="headline"
        style={[{ color: colors.primaryForeground }, glossText]}
      >
        {workspace.initials}
      </ThemedText>
      <GlossRim radius={radius.lg} />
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
