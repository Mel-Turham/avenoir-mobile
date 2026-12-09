import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components/atoms/button";
import { IconButton } from "@/shared/components/atoms/icon-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";
import { OnboardingBackdrop } from "../components/onboarding-backdrop";
import { OnboardingStepView } from "../components/onboarding-step";
import { PageDots } from "../components/page-dots";
import { steps } from "../helpers/steps";

export function OnboardingView() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const progress = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;

  const onScroll = useAnimatedScrollHandler((event) => {
    progress.value = event.contentOffset.x / width;
  });

  function goTo(next: number) {
    scrollRef.current?.scrollTo({ x: width * next, animated: true });
    setIndex(next);
  }

  function toggleGoal(key: string) {
    setSelectedGoals((current) =>
      current.includes(key)
        ? current.filter((goal) => goal !== key)
        : [...current, key],
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <OnboardingBackdrop />
      <View style={styles.header}>
        <PageDots keys={steps.map((step) => step.key)} progress={progress} />
        <Pressable
          accessibilityRole="button"
          hitSlop={spacing[3]}
          onPress={() => goTo(steps.length - 1)}
          disabled={isLast}
          accessibilityElementsHidden={isLast}
          style={{ opacity: isLast ? 0 : 1 }}
        >
          <ThemedText variant="subheadline" tone="muted">
            Passer
          </ThemedText>
        </Pressable>
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(event) =>
          setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
        }
        style={styles.pager}
      >
        {steps.map((step, stepIndex) => (
          <OnboardingStepView
            key={step.key}
            step={step}
            index={stepIndex}
            active={stepIndex === index}
            width={width}
            progress={progress}
            selectedGoals={selectedGoals}
            onToggleGoal={toggleGoal}
          />
        ))}
      </Animated.ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, spacing[4]) },
        ]}
      >
        <View style={styles.actions}>
          {isFirst ? null : (
            <IconButton
              icon={{ ios: "chevron.left", android: "arrow_back" }}
              accessibilityLabel="Retour"
              onPress={() => goTo(index - 1)}
            />
          )}
          <Button
            title={steps[index].action}
            onPress={() =>
              isLast ? router.replace("/sign-in") : goTo(index + 1)
            }
            style={styles.primary}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
  },
  pager: {
    flex: 1,
  },
  footer: {
    gap: spacing[4],
    paddingHorizontal: spacing[6],
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  primary: {
    flex: 1,
  },
});
