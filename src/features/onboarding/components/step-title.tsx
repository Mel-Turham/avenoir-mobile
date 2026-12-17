import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";

import { useReveal } from "../helpers/use-reveal";
import type { OnboardingStep } from "../types";

type StepTitleProps = {
  step: OnboardingStep;
  active: boolean;
};

const spaceLabel = {
  personal: "Espace personnel",
  team: "Espace d’équipe",
} as const;

export function StepTitle({ step, active }: StepTitleProps) {
  const titleStyle = useReveal(active, 40, 10);
  const descriptionStyle = useReveal(active, 100, 10);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.heading, titleStyle]}>
        {step.space || step.eyebrow ? (
          <ThemedText variant="subheadline" tone="muted" style={styles.eyebrow}>
            {step.space ? spaceLabel[step.space] : step.eyebrow}
          </ThemedText>
        ) : null}
        <ThemedText
          variant="largeTitle"
          accessibilityRole="header"
          style={styles.title}
        >
          {step.title}
          {step.titleMuted ? (
            <ThemedText variant="largeTitle" tone="muted" style={styles.title}>
              {`
${step.titleMuted}`}
            </ThemedText>
          ) : null}
        </ThemedText>
      </Animated.View>
      <Animated.View style={descriptionStyle}>
        <ThemedText tone="muted">{step.description}</ThemedText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[3],
  },
  heading: {
    gap: spacing[2],
    alignItems: "flex-start",
  },
  eyebrow: {
    fontWeight: "500",
  },
  title: {
    fontSize: 32,
    lineHeight: 37,
    fontWeight: "700",
    letterSpacing: -0.7,
  },
});
