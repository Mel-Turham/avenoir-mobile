import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { FadeArc } from "@/shared/components/atoms/fade-arc";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { palette, radius, spacing, useAppearance } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import type { SnackbarItem, SnackbarType } from "@/shared/types/snackbar";
import { mix, withAlpha } from "@/shared/utils/color";
import {
  snackbar,
  useSnackbarBottomInset,
  useSnackbarItems,
} from "@/shared/utils/snackbar";

const moveSpring = { duration: 300, dampingRatio: 1 };
const flingSpring = { duration: 300, dampingRatio: 0.8 };
const exitTiming = {
  duration: 380,
  easing: Easing.bezier(0.23, 1, 0.32, 1),
};
const popSpring = { duration: 350, dampingRatio: 0.7 };
const AnimatedGlass = Animated.createAnimatedComponent(GlassView);
const resize = LinearTransition.springify(400).dampingRatio(1);
const dismissDistance = 40;
const exitDistance = 160;
const maxVisible = 3;
const peek = 14;
const cardMaxWidth = 340;
const depthScale = 0.05;
const listGap = spacing[2];
const glassAlpha = 0.88;

const stateGlyphs: Partial<Record<SnackbarType, Glyph>> = {
  success: { ios: "checkmark.circle.fill", android: "check_circle" },
  error: { ios: "xmark.circle.fill", android: "cancel" },
  warning: { ios: "exclamationmark.triangle.fill", android: "warning" },
  info: { ios: "info.circle.fill", android: "info" },
};

const statusColor: Partial<
  Record<SnackbarType, "green" | "blue" | "orange" | "red">
> = {
  success: "green",
  info: "blue",
  warning: "orange",
  error: "red",
};

type Tone = {
  background: string;
  border: string;
  title: string;
  body: string;
  icon: string;
  action: string;
};

type Card = { item: SnackbarItem; leaving: boolean };

function project(velocity: number, decelerationRate = 0.99) {
  "worklet";
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

function useActionColor() {
  const { accentColor } = useAppearance();
  return accentColor === "blue"
    ? palette.dark.primary
    : palette.dark.system[accentColor];
}

function useTone(item: SnackbarItem): Tone {
  const { colors, scheme } = useTheme();
  const neutralAction = useActionColor();
  const status = statusColor[item.type];

  if (!status) {
    return {
      background: colors.snackbar,
      border: colors.snackbar,
      title: colors.snackbarForeground,
      body: withAlpha(colors.snackbarForeground, 0.64),
      icon: colors.snackbarForeground,
      action: neutralAction,
    };
  }
  const hue = colors.system[status];
  return {
    background: mix(hue, colors.card, scheme === "dark" ? 0.18 : 0.1),
    border: withAlpha(hue, scheme === "dark" ? 0.3 : 0.22),
    title: colors.systemText[status],
    body: colors.mutedForeground,
    icon: hue,
    action: colors.primary,
  };
}

function StateIcon({ item, color }: { item: SnackbarItem; color: string }) {
  if (item.type === "loading") {
    return <FadeArc color={color} size={18} />;
  }
  const glyph = item.icon ?? stateGlyphs[item.type];
  if (!glyph) {
    return null;
  }
  return <SymbolView name={glyph} size={18} tintColor={color} />;
}

function SnackbarBody({
  item,
  width,
  contentStyle,
}: {
  item: SnackbarItem;
  width: number;
  contentStyle: ReturnType<typeof useAnimatedStyle>;
}) {
  const { shadows } = useTheme();
  const tone = useTone(item);
  const glass = isLiquidGlassAvailable();
  const cardStyle = [
    styles.card,
    { width, borderColor: tone.border, boxShadow: shadows.float },
  ];
  const content = (
    <Animated.View style={[styles.row, contentStyle]}>
      <Animated.View key={`icon-${item.type}`} entering={ZoomIn.springify(350)}>
        <StateIcon item={item} color={tone.icon} />
      </Animated.View>
      <Animated.View
        key={`text-${item.type}`}
        entering={FadeIn.duration(220)}
        style={styles.text}
      >
        <ThemedText
          variant="subheadline"
          numberOfLines={1}
          style={[styles.title, { color: tone.title }]}
        >
          {item.title}
        </ThemedText>
        {item.description ? (
          <ThemedText
            variant="footnote"
            numberOfLines={1}
            style={{ color: tone.body }}
          >
            {item.description}
          </ThemedText>
        ) : null}
      </Animated.View>
      {item.button ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={spacing[3]}
          onPress={() => {
            Haptics.selectionAsync();
            item.button?.onPress();
            snackbar.dismiss(item.id);
          }}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          {item.button.icon ? (
            <SymbolView
              name={item.button.icon}
              size={15}
              weight="semibold"
              tintColor={tone.action}
            />
          ) : null}
          <ThemedText
            variant="subheadline"
            style={[styles.buttonText, { color: tone.action }]}
          >
            {item.button.title}
          </ThemedText>
        </Pressable>
      ) : null}
    </Animated.View>
  );

  if (glass) {
    return (
      <AnimatedGlass
        glassEffectStyle="regular"
        tintColor={withAlpha(tone.background, glassAlpha)}
        isInteractive
        layout={resize}
        style={cardStyle}
      >
        {content}
      </AnimatedGlass>
    );
  }
  return (
    <Animated.View
      layout={resize}
      style={[cardStyle, { backgroundColor: tone.background }]}
    >
      {content}
    </Animated.View>
  );
}

function StackedSnackbar({
  card,
  index,
  width,
  offset,
  expanded,
  collapse,
  front,
  onMeasure,
  onGone,
  onExpand,
}: {
  card: Card;
  index: number;
  width: number;
  offset: number;
  expanded: boolean;
  collapse: SharedValue<number>;
  front: SharedValue<{ width: number; height: number }>;
  onMeasure: (id: string, height: number) => void;
  onGone: (id: string) => void;
  onExpand: () => void;
}) {
  const { item, leaving } = card;
  const reducedMotion = useReducedMotion();
  const presence = useSharedValue(0);
  const depth = useSharedValue(index);
  const lift = useSharedValue(offset);
  const drag = useSharedValue(0);
  const size = useSharedValue({ width: 1, height: 1 });
  const pop = useSharedValue(1);
  const exiting = useSharedValue(0);
  const lastType = useRef(item.type);
  const [touching, setTouching] = useState(false);
  const settledIndex = useRef(index);
  if (!leaving) {
    settledIndex.current = index;
  }

  useEffect(() => {
    const done = (finished?: boolean) => {
      "worklet";
      if (finished) {
        scheduleOnRN(onGone, item.id);
      }
    };
    if (leaving) {
      exiting.value = 1;
      presence.value = reducedMotion
        ? withTiming(0, { duration: 150 }, done)
        : withTiming(0, exitTiming, done);
      return;
    }
    presence.value = reducedMotion
      ? withTiming(1, { duration: 200 })
      : withSpring(1, moveSpring);
  }, [leaving, reducedMotion, presence, exiting, item.id, onGone]);

  useEffect(() => {
    if (leaving) {
      return;
    }
    depth.value = reducedMotion ? index : withSpring(index, moveSpring);
    lift.value = reducedMotion ? offset : withSpring(offset, moveSpring);
  }, [index, offset, leaving, reducedMotion, depth, lift]);

  useEffect(() => {
    if (lastType.current === item.type) {
      return;
    }
    lastType.current = item.type;
    if (!reducedMotion) {
      pop.value = withSequence(
        withTiming(0.94, { duration: 100 }),
        withSpring(1, popSpring),
      );
    }
  }, [item.type, reducedMotion, pop]);

  useEffect(() => {
    if (index === 0 && !leaving) {
      front.value = size.value;
    }
  }, [index, leaving, front, size]);

  useEffect(() => {
    if (leaving || expanded || touching || item.duration == null) {
      return;
    }
    const timer = setTimeout(() => snackbar.dismiss(item.id), item.duration);
    return () => clearTimeout(timer);
  }, [item, leaving, expanded, touching]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    size.value = { width, height };
    if (index === 0 && !leaving) {
      front.value = { width, height };
    }
    onMeasure(item.id, height);
  };

  const dismiss = () => snackbar.dismiss(item.id);

  const gesture = usePanGesture({
    activeOffsetY: [-8, 8],
    failOffsetX: [-24, 24],
    onUpdate: (event) => {
      "worklet";
      const y = event.translationY;
      drag.set(y > 0 ? y : y * 0.15);
    },
    onDeactivate: (event) => {
      "worklet";
      const projected = event.translationY + project(event.velocityY);
      if (!event.canceled && projected > dismissDistance) {
        drag.set(
          withSpring(exitDistance, {
            ...flingSpring,
            velocity: event.velocityY,
          }),
        );
        scheduleOnRN(dismiss);
        return;
      }
      drag.set(withSpring(0, { ...flingSpring, velocity: event.velocityY }));
    },
  });

  const motionStyle = useAnimatedStyle(() => {
    const d = depth.value;
    const c = collapse.value;
    const behind = Math.min(d, 1);
    const scale = 1 - depthScale * d;
    const fit = c * behind;
    const heightRatio = front.value.height / size.value.height;
    const stackedY = -(front.value.height * (1 - scale) + d * peek);
    const y = stackedY * c - lift.value * (1 - c);
    const fade = Math.min(1, Math.max(0, maxVisible - d));
    const p = presence.value;

    if (reducedMotion) {
      return {
        opacity: p * (c > 0.5 && d >= maxVisible ? 0 : 1),
        transform: [{ translateY: y + drag.value }],
      };
    }
    return {
      opacity: p * (c * fade + (1 - c)),
      transform: [
        { translateY: y + (1 - p) * 40 + drag.value },
        { scaleX: (1 - c + c * scale) * pop.value },
        {
          scaleY:
            (1 - c + c * scale) * (1 + fit * (heightRatio - 1)) * pop.value,
        },
      ],
    };
  });

  const blurStyle = useAnimatedStyle(() => ({
    opacity: reducedMotion ? 0 : exiting.value * (1 - presence.value),
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: 1 - collapse.value * Math.min(depth.value, 1),
  }));

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.slot, { zIndex: 100 - settledIndex.current }, motionStyle]}
    >
      <GestureDetector gesture={gesture}>
        <Pressable
          accessibilityLiveRegion="polite"
          accessibilityHint={
            index === 0 && !expanded
              ? "Touche pour voir toutes les notifications"
              : undefined
          }
          onAccessibilityEscape={dismiss}
          onPress={expanded ? undefined : onExpand}
          onPressIn={() => setTouching(true)}
          onPressOut={() => setTouching(false)}
          onLayout={handleLayout}
        >
          <SnackbarBody item={item} width={width} contentStyle={contentStyle} />
          <Animated.View pointerEvents="none" style={[styles.blur, blurStyle]}>
            <BlurView
              intensity={20}
              blurMethod="dimezisBlurViewSdk31Plus"
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </Pressable>
      </GestureDetector>
    </Animated.View>
  );
}

function useCards(items: SnackbarItem[]) {
  const [cards, setCards] = useState<Card[]>([]);

  useEffect(() => {
    setCards((previous) => {
      const live = new Map(items.map((item) => [item.id, item]));
      const kept = previous.map((card) =>
        live.has(card.item.id)
          ? { item: live.get(card.item.id) as SnackbarItem, leaving: false }
          : { ...card, leaving: true },
      );
      const known = new Set(previous.map((card) => card.item.id));
      const added = items
        .filter((item) => !known.has(item.id))
        .map((item) => ({ item, leaving: false }));
      return [...added, ...kept];
    });
  }, [items]);

  const remove = (id: string) =>
    setCards((previous) => previous.filter((card) => card.item.id !== id));

  return { cards, remove };
}

export function SnackbarHost() {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(screenWidth - spacing[4] * 2, cardMaxWidth);
  const reducedMotion = useReducedMotion();
  const items = useSnackbarItems();
  const bottomInset = useSnackbarBottomInset();
  const { cards, remove } = useCards(items);
  const [expanded, setExpanded] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const collapse = useSharedValue(1);
  const front = useSharedValue({ width: 1, height: 1 });
  const announced = useRef<string | null>(null);

  const newest = items[0];
  useEffect(() => {
    if (newest && announced.current !== newest.id) {
      announced.current = newest.id;
      AccessibilityInfo.announceForAccessibility(
        newest.description
          ? `${newest.title}. ${newest.description}`
          : newest.title,
      );
    }
  }, [newest]);

  useEffect(() => {
    if (items.length < 2) {
      setExpanded(false);
    }
  }, [items.length]);

  useEffect(() => {
    const target = expanded ? 0 : 1;
    collapse.value = reducedMotion
      ? withTiming(target, { duration: 200 })
      : withSpring(target, moveSpring);
  }, [expanded, reducedMotion, collapse]);

  const measure = (id: string, height: number) =>
    setHeights((previous) =>
      previous[id] === height ? previous : { ...previous, [id]: height },
    );

  const expand = () => {
    if (items.length < 2) {
      return;
    }
    Haptics.selectionAsync();
    setExpanded(true);
  };

  if (cards.length === 0) {
    return null;
  }

  const live = cards.filter((card) => !card.leaving);
  const offsets: Record<string, number> = {};
  let running = 0;
  for (const card of live) {
    offsets[card.item.id] = running;
    running += (heights[card.item.id] ?? 0) + listGap;
  }
  const frontHeight = heights[live[0]?.item.id ?? ""] ?? 0;
  const hostHeight = expanded
    ? running
    : frontHeight + peek * (Math.min(live.length, maxVisible) - 1);

  return (
    <>
      {expanded ? (
        <Pressable
          accessibilityLabel="Replier les notifications"
          style={StyleSheet.absoluteFill}
          onPress={() => setExpanded(false)}
        />
      ) : null}
      <View
        pointerEvents="box-none"
        style={[
          styles.host,
          {
            bottom: insets.bottom + bottomInset + spacing[2],
            height: Math.max(hostHeight, 1),
          },
        ]}
      >
        {[...cards].reverse().map((card) => {
          const index = card.leaving
            ? 0
            : live.findIndex((entry) => entry.item.id === card.item.id);
          return (
            <StackedSnackbar
              key={card.item.id}
              card={card}
              index={index}
              width={cardWidth}
              offset={offsets[card.item.id] ?? 0}
              expanded={expanded}
              collapse={collapse}
              front={front}
              onMeasure={measure}
              onGone={remove}
              onExpand={expand}
            />
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  host: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
  },
  slot: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    transformOrigin: "bottom",
  },
  card: {
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: spacing[1.5],
    paddingHorizontal: spacing[4],
    borderRadius: radius.full,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  blur: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.full,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  text: {
    flex: 1,
  },
  title: {
    fontWeight: "600",
  },
  button: {
    marginLeft: spacing[2],
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  pressed: {
    opacity: 0.6,
  },
  buttonText: {
    fontWeight: "600",
  },
});
