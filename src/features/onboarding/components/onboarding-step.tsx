import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

import { spacing } from "@/shared/theme";

import type { OnboardingStep } from "../types";
import { ConnectGrid } from "./connect-grid";
import { ContentWall } from "./content-wall";
import { ProgressPreview } from "./progress-preview";
import { QuickAddHero } from "./quick-add-hero";
import { StepTitle } from "./step-title";
import { TeamStack } from "./team-stack";
import { TransitionBlur } from "./transition-blur";

type OnboardingStepViewProps = {
  step: OnboardingStep;
  index: number;
  active: boolean;
  width: number;
  progress: SharedValue<number>;
};

export function OnboardingStepView({
  step,
  index,
  active,
  width,
  progress,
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

  const [stageHeight, setStageHeight] = useState(0);
  const title = <StepTitle step={step} active={active} />;

  return (
    <View style={[styles.page, { width }]}>
      <Animated.View style={[styles.page, parallaxStyle]}>
        <View
          style={[
            styles.hero,
            step.key !== "intro" && styles.heroDocked,
            step.key === "connect" && styles.heroCentered,
          ]}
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
          {step.key === "progress" ? (
            <ProgressPreview active={active} height={stageHeight} />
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
  heroDocked: {
    justifyContent: "flex-end",
    paddingTop: spacing[4],
    paddingBottom: spacing[6],
  },
  heroCentered: {
    justifyContent: "center",
  },
  text: {
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[5],
  },
});
