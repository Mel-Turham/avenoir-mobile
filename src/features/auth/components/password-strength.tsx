import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import {
  getPasswordStrength,
  passwordLevels,
} from "../helpers/password-strength";
import type { PasswordLevel } from "../types";

const labels: Record<PasswordLevel, string> = {
  weak: "Faible",
  medium: "Moyen",
  strong: "Fort",
};

type PasswordStrengthProps = {
  value: string;
};

export function PasswordStrength({ value }: PasswordStrengthProps) {
  const { colors } = useTheme();

  if (!value) {
    return null;
  }

  const { level, tip } = getPasswordStrength(value);
  const filled = passwordLevels.indexOf(level) + 1;
  const tone = {
    weak: colors.system.red,
    medium: colors.system.orange,
    strong: colors.system.green,
  }[level];

  return (
    <View style={styles.strength} accessibilityLiveRegion="polite">
      <View style={styles.gauge}>
        <View style={styles.bars}>
          {passwordLevels.map((key, index) => (
            <View
              key={key}
              style={[
                styles.bar,
                {
                  backgroundColor:
                    index < filled ? tone : withAlpha(colors.foreground, 0.1),
                },
              ]}
            />
          ))}
        </View>
        <ThemedText variant="footnote" style={[styles.level, { color: tone }]}>
          {labels[level]}
        </ThemedText>
      </View>
      <ThemedText variant="footnote" tone="muted">
        {tip}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  strength: {
    gap: spacing[1.5],
  },
  gauge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  bars: {
    flex: 1,
    flexDirection: "row",
    gap: spacing[1],
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  level: {
    fontWeight: "600",
  },
});
