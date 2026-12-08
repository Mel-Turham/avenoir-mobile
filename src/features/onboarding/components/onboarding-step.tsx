import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

import { spacing } from "@/shared/theme";

import type { OnboardingStep } from "../types";
import { ContentWall } from "./content-wall";
import { DayTimeline } from "./day-timeline";
import { GoalsList } from "./goals-list";
import { ProjectBoard } from "./project-board";
import { StepTitle } from "./step-title";
import { TransitionBlur } from "./transition-blur";

type OnboardingStepViewProps = {
  step: OnboardingStep;
  index: number;
  active: boolean;
  width: number;
  progress: SharedValue<number>;
  selectedGoals: string[];
  onToggleGoal: (key: string) => void;
};

export function OnboardingStepView({
  step,
  index,
  active,
  width,
  progress,
  selectedGoals,
  onToggleGoal,
}: OnboardingStepViewProps) {
  const { height } = useWindowDimensions();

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

  const title = <StepTitle step={step} active={active} />;

  if (step.key === "goals") {
    return (
      <View style={[styles.page, { width }]}>
        <Animated.View style={[styles.goals, parallaxStyle]}>
          {title}
          <GoalsList
            active={active}
            selected={selectedGoals}
            onToggle={onToggleGoal}
          />
        </Animated.View>
        <TransitionBlur index={index} progress={progress} />
      </View>
    );
  }

  return (
    <View style={[styles.page, { width }]}>
      <Animated.View style={[styles.page, parallaxStyle]}>
        <View style={[styles.hero, { height: height * 0.5 }]}>
          {step.key === "intro" ? <ContentWall active={active} /> : null}
          {step.key === "personal" ? <DayTimeline active={active} /> : null}
          {step.key === "team" ? <ProjectBoard active={active} /> : null}
        </View>
        <View style={styles.text}>{title}</View>
      </Animated.View>
      <TransitionBlur index={index} progress={progress} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  hero: {
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[12],
  },
  goals: {
    flex: 1,
    gap: spacing[8],
    paddingHorizontal: spacing[6],
    paddingTop: spacing[4],
  },
});
