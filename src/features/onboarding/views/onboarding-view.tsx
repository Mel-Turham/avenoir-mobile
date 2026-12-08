import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/shared/components/atoms/button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";

import { OnboardingBackdrop } from "../components/onboarding-backdrop";
import { OnboardingSlideView } from "../components/onboarding-slide";
import { ProgressSegments } from "../components/progress-segments";
import { slides } from "../helpers/slides";

export function OnboardingView() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const progress = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const isLast = index === slides.length - 1;

  const onScroll = useAnimatedScrollHandler((event) => {
    progress.value = event.contentOffset.x / width;
  });

  function goHome() {
    router.replace("/home");
  }

  function goNext() {
    if (isLast) {
      goHome();
      return;
    }
    scrollRef.current?.scrollTo({ x: width * (index + 1), animated: true });
    setIndex(index + 1);
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <OnboardingBackdrop />

      <View style={styles.header}>
        <ProgressSegments
          steps={slides.map((slide) => slide.key)}
          progress={progress}
        />
        <Pressable
          accessibilityRole="button"
          hitSlop={spacing[3]}
          onPress={goHome}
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
        {slides.map((slide) => (
          <OnboardingSlideView key={slide.key} slide={slide} width={width} />
        ))}
      </Animated.ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, spacing[4]) },
        ]}
      >
        <Button title={isLast ? "Commencer" : "Continuer"} onPress={goNext} />
        <View style={styles.signIn}>
          <ThemedText variant="subheadline" tone="muted">
            Déjà un compte ?
          </ThemedText>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/sign-in")}
          >
            <ThemedText variant="subheadline" tone="primary">
              Se connecter
            </ThemedText>
          </Pressable>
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
    alignItems: "center",
    gap: spacing[5],
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[4],
  },
  pager: {
    flex: 1,
  },
  footer: {
    gap: spacing[4],
    paddingHorizontal: spacing[6],
  },
  signIn: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing[1],
  },
});
