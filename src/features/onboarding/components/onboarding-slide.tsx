import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";

import type { OnboardingFragment, OnboardingSlide } from "../types";
import { AdvanceFragment } from "./advance-fragment";
import { LinkFragment } from "./link-fragment";
import { TodayFragment } from "./today-fragment";

const fragments: Record<OnboardingFragment, () => React.JSX.Element> = {
  today: TodayFragment,
  link: LinkFragment,
  advance: AdvanceFragment,
};

type OnboardingSlideViewProps = {
  slide: OnboardingSlide;
  width: number;
};

export function OnboardingSlideView({
  slide,
  width,
}: OnboardingSlideViewProps) {
  const Fragment = fragments[slide.fragment];

  return (
    <View style={[styles.slide, { width }]}>
      <View style={styles.hero}>
        <Fragment />
      </View>

      <View style={styles.copy}>
        <ThemedText variant="caption2" tone="muted" style={styles.eyebrow}>
          {slide.eyebrow}
        </ThemedText>
        <ThemedText variant="largeTitle" accessibilityRole="header">
          {slide.title}
        </ThemedText>
        <ThemedText tone="muted" style={styles.description}>
          {slide.description}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slide: {
    flex: 1,
    paddingHorizontal: spacing[6],
  },
  hero: {
    flex: 1,
    justifyContent: "center",
  },
  copy: {
    gap: spacing[2],
    paddingBottom: spacing[8],
  },
  eyebrow: {
    fontWeight: "600",
    letterSpacing: 0.66,
    textTransform: "uppercase",
  },
  description: {
    lineHeight: 24,
  },
});
