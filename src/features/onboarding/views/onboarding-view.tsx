import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Extrapolation,
  interpolate,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { Button } from "@/shared/components/atoms/button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing, spring } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import { OnboardingStepView } from "../components/onboarding-step";
import { PageDots } from "../components/page-dots";
import { steps } from "../helpers/steps";

export function OnboardingView() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors, scheme } = useTheme();
  const glow = withAlpha(colors.primary, scheme === "dark" ? 0.12 : 0.07);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const progress = useSharedValue(0);
  const pageX = useSharedValue(0);
  const autoScrolling = useSharedValue(false);
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      progress.value = event.contentOffset.x / width;
    },
    onBeginDrag: () => {
      cancelAnimation(pageX);
      autoScrolling.value = false;
    },
  });

  const secondaryStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.5], [1, 0], Extrapolation.CLAMP),
  }));

  const primaryNextStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.5], [0, 1], Extrapolation.CLAMP),
  }));

  useAnimatedReaction(
    () => pageX.value,
    (x) => {
      if (autoScrolling.value) {
        scrollTo(scrollRef, x, 0, false);
      }
    },
  );

  function goTo(next: number) {
    const target = width * next;
    setIndex(next);
    if (reducedMotion) {
      scrollRef.current?.scrollTo({ x: target, animated: false });
      setShown(next);
      return;
    }
    pageX.value = progress.value * width;
    autoScrolling.value = true;
    pageX.value = withSpring(target, spring.gentle, (finished) => {
      if (finished) {
        autoScrolling.value = false;
        scheduleOnRN(setShown, next);
      }
    });
  }

  function next() {
    if (!isLast) {
      goTo(index + 1);
      return;
    }
    router.replace("/sign-in");
  }

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top, backgroundColor: colors.background },
      ]}
    >
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundImage: `radial-gradient(90% 45% at 50% 22%, ${glow} 0%, transparent 100%)`,
          },
        ]}
      />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          hitSlop={spacing[3]}
          onPress={() => goTo(steps.length - 1)}
          disabled={isLast}
          accessibilityElementsHidden={isLast}
          style={{ opacity: isLast ? 0 : 1 }}
        >
          <ThemedText variant="subheadline" tone="muted">
            Passer ›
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
        onMomentumScrollEnd={(event) => {
          const page = Math.round(event.nativeEvent.contentOffset.x / width);
          setIndex(page);
          setShown(page);
        }}
        style={styles.pager}
      >
        {steps.map((step, stepIndex) => (
          <OnboardingStepView
            key={step.key}
            step={step}
            index={stepIndex}
            active={stepIndex === shown}
            width={width}
            progress={progress}
          />
        ))}
      </Animated.ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, spacing[4]) },
        ]}
      >
        <PageDots keys={steps.map((step) => step.key)} progress={progress} />
        <View style={styles.actions}>
          <View>
            <Animated.View
              style={primaryNextStyle}
              pointerEvents={isFirst ? "none" : "auto"}
              accessibilityElementsHidden={isFirst}
              importantForAccessibility={
                isFirst ? "no-hide-descendants" : "auto"
              }
            >
              <Button title={steps[steps.length - 1].action} onPress={next} />
            </Animated.View>
            <Animated.View
              style={[styles.overlay, secondaryStyle]}
              pointerEvents={isFirst ? "auto" : "none"}
              accessibilityElementsHidden={!isFirst}
              importantForAccessibility={
                isFirst ? "auto" : "no-hide-descendants"
              }
            >
              <Button title={steps[0].action} onPress={next} />
            </Animated.View>
          </View>
          <Animated.View
            style={secondaryStyle}
            pointerEvents={isFirst ? "auto" : "none"}
            accessibilityElementsHidden={!isFirst}
            importantForAccessibility={isFirst ? "auto" : "no-hide-descendants"}
          >
            <Button
              title="J’ai déjà un compte"
              variant="ghost"
              onPress={() => router.replace("/sign-in")}
            />
          </Animated.View>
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
    justifyContent: "flex-end",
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
    gap: spacing[6],
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
  },
});
