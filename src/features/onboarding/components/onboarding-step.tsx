import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

import { spacing } from "@/shared/theme";

import type { OnboardingStep, SpaceKind } from "../types";
import { ConnectGrid } from "./connect-grid";
import { ContentWall } from "./content-wall";
import { QuickAddHero } from "./quick-add-hero";
import { StepTitle } from "./step-title";
import { TeamStack } from "./team-stack";
import { TransitionBlur } from "./transition-blur";
import { UsageChoice } from "./usage-choice";

type OnboardingStepViewProps = {
  step: OnboardingStep;
  index: number;
  active: boolean;
  width: number;
  progress: SharedValue<number>;
  usage: SpaceKind | null;
  onSelectUsage: (key: SpaceKind) => void;
};

export function OnboardingStepView({
  step,
  index,
  active,
  width,
  progress,
  usage,
  onSelectUsage,
}: OnboardingStepViewProps) {
  const parallaxStyle = useAnimatedStyle(() => {
    const range = [index - 1, index, index + 1];
    return {
      opacity: interpolate(
        progress.value,
        range,
        [0, 1, 0],
        Extrapolation.CLAMP,
      ),
      transform: [
        {
          translateX: interpolate(
            progress.value,
            range,
            [width * 0.3, 0, -width * 0.3],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  // Height left for the visual, so each one can grow into it instead of floating.
  const [stageHeight, setStageHeight] = useState(0);
  const title = <StepTitle step={step} active={active} />;

  return (
    <View style={[styles.page, { width }]}>
      <Animated.View style={[styles.page, parallaxStyle]}>
        <View
          style={[styles.hero, step.key !== "intro" && styles.heroDocked]}
          onLayout={(event) =>
            setStageHeight(
              Math.max(0, event.nativeEvent.layout.height - dockPadding),
            )
          }
        >
          {step.key === "intro" ? <ContentWall active={active} /> : null}
          {step.key === "personal" ? (
            <QuickAddHero active={active} height={stageHeight} />
          ) : null}
          {step.key === "team" ? (
            <TeamStack active={active} height={stageHeight} />
          ) : null}
          {step.key === "connect" ? (
            <ConnectGrid active={active} height={stageHeight} />
          ) : null}
          {step.key === "start" ? (
            <UsageChoice
              active={active}
              height={stageHeight}
              selected={usage}
              onSelect={onSelectUsage}
            />
          ) : null}
        </View>
        <View style={styles.text}>{title}</View>
      </Animated.View>
      <TransitionBlur index={index} progress={progress} />
    </View>
  );
}

const dockPadding = spacing[4] + spacing[6];

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  hero: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  // Visuals sit right above the title instead of floating mid-screen.
  heroDocked: {
    justifyContent: "flex-end",
    paddingTop: spacing[4],
    paddingBottom: spacing[6],
  },
  text: {
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[5],
  },
});
