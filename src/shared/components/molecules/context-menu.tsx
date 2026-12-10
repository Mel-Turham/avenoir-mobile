import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import {
  type ComponentRef,
  Fragment,
  type ReactNode,
  useRef,
  useState,
} from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, spring } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";

export type ContextMenuOption = {
  key: string;
  label: string;
  subtitle?: string;
  checked?: boolean;
  onPress: () => void;
};

export type ContextMenuItem = {
  key: string;
  label: string;
  icon?: Glyph;
  value?: string;
  destructive?: boolean;
  onPress?: () => void;
  options?: ContextMenuOption[];
};

type Frame = { x: number; y: number; width: number; height: number };

type ContextMenuProps = {
  groups: ContextMenuItem[][];
  accessibilityLabel: string;
  onPress?: () => void;
  previewBackground?: string;
  children: (open: () => void) => ReactNode;
};

const menuWidth = 268;
const exitDuration = 170;

export function ContextMenu({
  groups,
  accessibilityLabel,
  onPress,
  previewBackground,
  children,
}: ContextMenuProps) {
  const { colors, scheme, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const trigger = useRef<ComponentRef<typeof View>>(null);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [menuHeight, setMenuHeight] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);
  const progress = useSharedValue(0);
  const glass = isLiquidGlassAvailable();

  function open() {
    trigger.current?.measureInWindow((x, y, w, h) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setExpanded(null);
      setFrame({ x, y, width: w, height: h });
      progress.set(0);
      progress.set(withSpring(1, spring.snappy));
    });
  }

  function finish(after?: () => void) {
    setFrame(null);
    after?.();
  }

  function close(after?: () => void) {
    progress.set(
      withTiming(
        0,
        { duration: exitDuration, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) scheduleOnRN(finish, after);
        },
      ),
    );
  }

  const backdrop = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const lifted = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + progress.get() * 0.02 }],
  }));
  const panel = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: 0.9 + progress.get() * 0.1 }],
  }));

  const below = frame
    ? frame.y + frame.height + spacing[2] + menuHeight <=
      height - insets.bottom - spacing[4]
    : true;
  const menuTop = frame
    ? below
      ? frame.y + frame.height + spacing[2]
      : Math.max(insets.top + spacing[2], frame.y - spacing[2] - menuHeight)
    : 0;
  const menuLeft = frame
    ? Math.min(
        Math.max(spacing[4], frame.x + frame.width - menuWidth),
        width - menuWidth - spacing[4],
      )
    : 0;

  return (
    <>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Appui long pour plus d’actions"
        onPress={onPress}
        onLongPress={open}
        delayLongPress={350}
      >
        {children(open)}
      </Pressable>
      <Modal
        visible={frame !== null}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => close()}
      >
        <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
          <BlurView
            intensity={scheme === "dark" ? 40 : 30}
            tint={scheme === "dark" ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            accessibilityLabel="Fermer le menu"
            style={StyleSheet.absoluteFill}
            onPress={() => close()}
          />
        </Animated.View>
        {frame ? (
          <>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.preview,
                {
                  top: frame.y,
                  left: frame.x,
                  width: frame.width,
                  boxShadow: shadows.float,
                },
                previewBackground
                  ? { backgroundColor: previewBackground, overflow: "hidden" }
                  : null,
                lifted,
              ]}
            >
              {children(() => {})}
            </Animated.View>
            <Animated.View
              onLayout={(event) =>
                setMenuHeight(event.nativeEvent.layout.height)
              }
              style={[
                styles.panel,
                {
                  top: menuTop,
                  left: menuLeft,
                  boxShadow: shadows.float,
                  transformOrigin: below ? "top right" : "bottom right",
                },
                panel,
              ]}
            >
              <GlassView
                style={[
                  styles.glass,
                  !glass && { backgroundColor: colors.popover },
                ]}
              >
                {groups
                  .filter((group) => group.length > 0)
                  .map((group, index) => (
                    <Fragment key={group[0].key}>
                      {index > 0 ? (
                        <View
                          style={[
                            styles.band,
                            {
                              backgroundColor: withAlpha(
                                colors.foreground,
                                0.08,
                              ),
                            },
                          ]}
                        />
                      ) : null}
                      {group.map((item) => (
                        <MenuRow
                          key={item.key}
                          item={item}
                          expanded={expanded === item.key}
                          onToggle={() =>
                            setExpanded((current) =>
                              current === item.key ? null : item.key,
                            )
                          }
                          onSelect={(action) => close(action)}
                        />
                      ))}
                    </Fragment>
                  ))}
              </GlassView>
            </Animated.View>
          </>
        ) : null}
      </Modal>
    </>
  );
}

function MenuRow({
  item,
  expanded,
  onToggle,
  onSelect,
}: {
  item: ContextMenuItem;
  expanded: boolean;
  onToggle: () => void;
  onSelect: (action: () => void) => void;
}) {
  const { colors } = useTheme();
  const tint = item.destructive ? colors.destructive : colors.foreground;
  const pressedStyle = { backgroundColor: withAlpha(colors.foreground, 0.08) };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityState={item.options ? { expanded } : undefined}
        onPress={() => {
          if (item.options) onToggle();
          else if (item.onPress) onSelect(item.onPress);
        }}
        style={({ pressed }) => [
          styles.row,
          (pressed || expanded) && pressedStyle,
        ]}
      >
        <ThemedText variant="body" style={[styles.flex, { color: tint }]}>
          {item.label}
        </ThemedText>
        {item.value ? (
          <ThemedText variant="subheadline" tone="muted">
            {item.value}
          </ThemedText>
        ) : null}
        {item.options ? (
          <SymbolView
            name={{
              ios: expanded ? "chevron.down" : "chevron.right",
              android: expanded ? "expand_more" : "chevron_right",
            }}
            size={13}
            weight="semibold"
            tintColor={colors.foreground}
          />
        ) : item.icon ? (
          <SymbolView name={item.icon} size={18} tintColor={tint} />
        ) : null}
      </Pressable>
      {expanded
        ? item.options?.map((option) => (
            <Pressable
              key={option.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: option.checked }}
              onPress={() => onSelect(option.onPress)}
              style={({ pressed }) => [styles.option, pressed && pressedStyle]}
            >
              <View style={styles.check}>
                {option.checked ? (
                  <SymbolView
                    name={{ ios: "checkmark", android: "check" }}
                    size={13}
                    weight="semibold"
                    tintColor={colors.primary}
                  />
                ) : null}
              </View>
              <View style={styles.flex}>
                <ThemedText variant="subheadline" style={styles.optionLabel}>
                  {option.label}
                </ThemedText>
                {option.subtitle ? (
                  <ThemedText variant="caption1" tone="muted">
                    {option.subtitle}
                  </ThemedText>
                ) : null}
              </View>
            </Pressable>
          ))
        : null}
    </>
  );
}

const styles = StyleSheet.create({
  preview: {
    position: "absolute",
    borderRadius: radius["3xl"],
  },
  panel: {
    position: "absolute",
    width: menuWidth,
    borderRadius: radius["3xl"],
  },
  glass: {
    borderRadius: radius["3xl"],
    borderCurve: "continuous",
    overflow: "hidden",
    paddingVertical: spacing[1.5],
  },
  band: {
    height: 6,
    marginVertical: spacing[1],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    minHeight: 46,
    paddingHorizontal: spacing[4],
  },
  option: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[1.5],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
  },
  check: {
    width: 16,
    paddingTop: 2,
  },
  optionLabel: {
    fontWeight: "600",
  },
  flex: {
    flex: 1,
  },
});
