import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, spring } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { goals } from "../helpers/steps";
import { useReveal } from "../helpers/use-reveal";
import type { OnboardingGoal } from "../types";

type GoalsListProps = {
  active: boolean;
  selected: string[];
  onToggle: (key: string) => void;
};

function GoalRow({
  goal,
  index,
  active,
  checked,
  onToggle,
}: {
  goal: OnboardingGoal;
  index: number;
  active: boolean;
  checked: boolean;
  onToggle: (key: string) => void;
}) {
  const { colors, shadows } = useTheme();
  const reducedMotion = useReducedMotion();
  const revealStyle = useReveal(active, 160 + index * 50, 10);
  const pressed = useSharedValue(0);
  const selection = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    const target = checked ? 1 : 0;
    selection.value = reducedMotion
      ? target
      : withSpring(target, spring.snappy);
  }, [checked, reducedMotion, selection]);

  const restColor = colors.card;
  const selectedColor = withAlpha(colors.primary, 0.1);

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.025 }],
    backgroundColor: interpolateColor(
      selection.value,
      [0, 1],
      [restColor, selectedColor],
    ),
  }));

  const fillStyle = useAnimatedStyle(() => ({
    opacity: selection.value,
    transform: [{ scale: 0.5 + selection.value * 0.5 }],
  }));

  function press(to: number) {
    pressed.value = reducedMotion ? to : withSpring(to, spring.snappy);
  }

  return (
    <Animated.View style={revealStyle}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={goal.label}
        onPressIn={() => press(1)}
        onPressOut={() => press(0)}
        onPress={() => {
          Haptics.selectionAsync();
          onToggle(goal.key);
        }}
      >
        <Animated.View
          style={[styles.row, { boxShadow: shadows.card }, pressStyle]}
        >
          <View style={styles.icon}>
            <SymbolView
              name={goal.icon}
              size={18}
              tintColor={checked ? colors.primary : colors.foreground}
            />
          </View>
          <ThemedText style={styles.label}>{goal.label}</ThemedText>
          <View style={[styles.checkbox, { borderColor: colors.placeholder }]}>
            <Animated.View
              style={[
                styles.checkFill,
                { backgroundColor: colors.primary },
                fillStyle,
              ]}
            >
              <SymbolView
                name={{ ios: "checkmark", android: "check" }}
                size={12}
                weight="bold"
                tintColor={colors.primaryForeground}
              />
            </Animated.View>
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export function GoalsList({ active, selected, onToggle }: GoalsListProps) {
  return (
    <View style={styles.list}>
      {goals.map((goal, index) => (
        <GoalRow
          key={goal.key}
          goal={goal}
          index={index}
          active={active}
          checked={selected.includes(goal.key)}
          onToggle={onToggle}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing[2],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 56,
    paddingHorizontal: spacing[4],
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
  icon: {
    width: 24,
    alignItems: "center",
  },
  label: {
    flex: 1,
    fontWeight: "500",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  checkFill: {
    position: "absolute",
    top: -1.5,
    left: -1.5,
    width: 22,
    height: 22,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
});
