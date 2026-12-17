import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, type SystemColor, spacing, spring } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";
import { fit } from "../helpers/fit";
import { usageOptions } from "../helpers/steps";
import { useReveal } from "../helpers/use-reveal";
import type { SpaceKind, UsageOption } from "../types";
import { FlatAvatar } from "./flat-avatar";

type UsageChoiceProps = {
  active: boolean;
  height: number;
  selected: SpaceKind | null;
  onSelect: (key: SpaceKind) => void;
};

const radioSize = 22;
// The card you did not pick steps back, so the choice reads at a glance.
const dimmedOpacity = 0.45;

const captions: Record<SpaceKind, string> = {
  personal: "Privé, visible par toi seul",
  team: "Partagé avec tes collègues ou tes proches",
};

const weekEvents: { color: SystemColor; width: `${number}%` }[] = [
  { color: "purple", width: "100%" },
  { color: "teal", width: "72%" },
  { color: "orange", width: "86%" },
];

const crew: SystemColor[] = ["indigo", "pink", "teal"];

function PersonalPreview() {
  const { colors } = useTheme();

  return (
    <View style={styles.week}>
      {weekEvents.map((event) => (
        <View
          key={event.color}
          style={[
            styles.event,
            {
              width: event.width,
              backgroundColor: withAlpha(colors.system[event.color], 0.16),
            },
          ]}
        >
          <View
            style={[
              styles.eventBar,
              { backgroundColor: colors.system[event.color] },
            ]}
          />
        </View>
      ))}
    </View>
  );
}

function TeamPreview() {
  const { colors } = useTheme();

  return (
    <View style={styles.crew}>
      {crew.map((color, index) => (
        <View
          key={color}
          style={[
            styles.crewMember,
            {
              marginLeft: index === 0 ? 0 : -spacing[3],
              borderColor: colors.card,
            },
          ]}
        >
          <FlatAvatar color={color} size={36} />
        </View>
      ))}
    </View>
  );
}

function Radio({ checked }: { checked: boolean }) {
  const { colors } = useTheme();

  if (checked) {
    return (
      <View style={[styles.radio, { backgroundColor: colors.primary }]}>
        <SymbolView
          name={{ ios: "checkmark", android: "check" }}
          size={12}
          weight="bold"
          tintColor={colors.primaryForeground}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.radio,
        styles.radioIdle,
        { borderColor: colors.placeholder, backgroundColor: colors.card },
      ]}
    />
  );
}

function OptionCard({
  option,
  index,
  active,
  checked,
  dimmed,
  onSelect,
}: {
  option: UsageOption;
  index: number;
  active: boolean;
  checked: boolean;
  dimmed: boolean;
  onSelect: (key: SpaceKind) => void;
}) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const caption = captions[option.key];
  const revealStyle = useReveal(active, 120 + index * 90, 20);
  const presence = useSharedValue(1);

  useEffect(() => {
    const target = dimmed ? dimmedOpacity : 1;
    presence.value = reducedMotion ? target : withSpring(target, spring.snappy);
  }, [dimmed, presence, reducedMotion]);

  const presenceStyle = useAnimatedStyle(() => ({
    opacity: presence.value,
  }));

  return (
    <Animated.View style={[styles.slot, revealStyle]}>
      <Animated.View style={[styles.slot, presenceStyle]}>
        <Pressable
          style={styles.slot}
          accessibilityRole="radio"
          accessibilityState={{ checked }}
          accessibilityLabel={`${option.title}. ${caption}`}
          onPress={() => {
            if (!checked) {
              Haptics.selectionAsync();
            }
            onSelect(option.key);
          }}
        >
          {({ pressed }) => (
            <Surface
              radius={radius["2xl"]}
              style={[
                styles.card,
                { borderColor: checked ? colors.primary : colors.border },
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
            >
              <View style={[styles.preview, { backgroundColor: colors.muted }]}>
                {option.key === "personal" ? (
                  <PersonalPreview />
                ) : (
                  <TeamPreview />
                )}
                <View style={styles.radioAnchor}>
                  <Radio checked={checked} />
                </View>
              </View>
              <View style={styles.text}>
                <ThemedText variant="headline" style={styles.title}>
                  {option.title}
                </ThemedText>
                <ThemedText variant="footnote" tone="muted" numberOfLines={2}>
                  {caption}
                </ThemedText>
              </View>
            </Surface>
          )}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

export function UsageChoice({
  active,
  height,
  selected,
  onSelect,
}: UsageChoiceProps) {
  return (
    <View
      accessibilityRole="radiogroup"
      style={[styles.group, { height: fit(height, 240, 420) }]}
    >
      {usageOptions.map((option, index) => (
        <OptionCard
          key={option.key}
          option={option}
          index={index}
          active={active}
          checked={selected === option.key}
          dimmed={selected !== null && selected !== option.key}
          onSelect={onSelect}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: spacing[3],
    paddingHorizontal: spacing[5],
  },
  slot: {
    flex: 1,
  },
  card: {
    flex: 1,
    gap: spacing[3],
    padding: spacing[2],
    paddingBottom: spacing[4],
    borderWidth: 1.5,
  },
  preview: {
    flex: 1,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[4],
  },
  week: {
    alignSelf: "stretch",
    gap: spacing[1.5],
  },
  event: {
    height: 14,
    borderRadius: radius.sm,
    overflow: "hidden",
  },
  eventBar: {
    width: 3,
    height: "100%",
  },
  crew: {
    flexDirection: "row",
  },
  crewMember: {
    borderWidth: 2,
    borderRadius: radius.full,
  },
  radioAnchor: {
    position: "absolute",
    top: spacing[2],
    right: spacing[2],
  },
  radio: {
    width: radioSize,
    height: radioSize,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  radioIdle: {
    borderWidth: 1.5,
  },
  text: {
    gap: spacing[1],
    paddingHorizontal: spacing[2],
  },
  title: {
    fontWeight: "600",
  },
});
