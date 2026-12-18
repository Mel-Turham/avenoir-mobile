import type { ReactNode } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";

import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { fit } from "../helpers/fit";
import { useReveal } from "../helpers/use-reveal";

const layers = [
  { inset: spacing[5], drop: spacing[4], opacity: 0.7 },
  { inset: spacing[10], drop: spacing[8], opacity: 0.4 },
];

function StackLayer({
  inset,
  drop,
  opacity,
  active,
  delay,
}: {
  inset: number;
  drop: number;
  opacity: number;
  active: boolean;
  delay: number;
}) {
  const { colors } = useTheme();
  const revealStyle = useReveal(active, delay, -drop);

  return (
    <Animated.View
      style={[
        styles.layer,
        { left: inset, right: inset, bottom: -drop },
        revealStyle,
      ]}
    >
      <Surface
        radius={radius["4xl"]}
        style={[
          StyleSheet.absoluteFill,
          {
            opacity,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
          },
        ]}
      />
    </Animated.View>
  );
}

export function stackedCardHeight(height: number) {
  return fit(height - spacing[8], 340, 440);
}

export function StackedCard({
  active,
  height,
  style,
  children,
}: {
  active: boolean;
  height: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const cardHeight = stackedCardHeight(height);
  const cardStyle = useReveal(active, 80, 20);

  return (
    <View
      style={styles.stage}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.stack}>
        {layers
          .map((layer, index) => (
            <StackLayer
              key={layer.inset}
              {...layer}
              active={active}
              delay={260 + index * 90}
            />
          ))
          .reverse()}
        <Animated.View style={cardStyle}>
          <Surface
            radius={radius["4xl"]}
            style={[
              {
                height: cardHeight,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: colors.border,
              },
              style,
            ]}
          >
            {children}
          </Surface>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: "100%",
    maxWidth: 420,
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
  },
  stack: {
    position: "relative",
  },
  layer: {
    position: "absolute",
    top: 0,
  },
});
