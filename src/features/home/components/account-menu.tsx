import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { router } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Avatar } from "@/shared/components/atoms/avatar";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, spring } from "@/shared/theme";
import type { AccountMenuProps } from "./account-menu.types";
import { AccountMenuContent } from "./account-menu-content";

const avatarSize = 40;
const exitDuration = 180;

type Anchor = { x: number; y: number };

export function AccountMenu(props: AccountMenuProps) {
  const { person, onNavigate, onSignOut } = props;
  const { colors, scheme, shadows } = useTheme();
  const { width } = useWindowDimensions();
  const trigger = useRef<ComponentRef<typeof Pressable>>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const progress = useSharedValue(0);
  const glass = isLiquidGlassAvailable();

  function open() {
    trigger.current?.measureInWindow((x: number, y: number) => {
      setAnchor({ x, y });
      progress.value = 0;
      progress.value = withSpring(1, spring.snappy);
    });
  }

  function close(after?: () => void) {
    progress.value = withTiming(
      0,
      { duration: exitDuration, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) {
          scheduleOnRN(finish, after);
        }
      },
    );
  }

  function finish(after?: () => void) {
    setAnchor(null);
    after?.();
  }

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const panelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { translateY: (1 - progress.value) * -8 },
      { scale: 0.92 + progress.value * 0.08 },
    ],
  }));

  return (
    <>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel="Profil et espaces de travail"
        onPress={open}
      >
        <Avatar
          initials={person.initials}
          color={person.color}
          size={avatarSize}
        />
      </Pressable>
      <Modal
        visible={anchor !== null}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => close()}
      >
        <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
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
        {anchor ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fermer le menu"
              onPress={() => close()}
              style={[styles.avatar, { top: anchor.y, left: anchor.x }]}
            >
              <Avatar
                initials={person.initials}
                color={person.color}
                size={avatarSize}
              />
            </Pressable>
            <Animated.View
              style={[
                styles.panel,
                {
                  top: anchor.y + avatarSize + spacing[2],
                  right: width - anchor.x - avatarSize,
                  boxShadow: shadows.float,
                },
                panelStyle,
              ]}
            >
              <GlassView
                style={[
                  styles.glass,
                  !glass && { backgroundColor: colors.popover },
                ]}
              >
                <AccountMenuContent
                  {...props}
                  onNavigate={(target) => close(() => onNavigate(target))}
                  onSignOut={() => close(onSignOut)}
                  onSwitchWorkspace={() =>
                    close(() => router.push("/home/workspaces"))
                  }
                />
              </GlassView>
            </Animated.View>
          </>
        ) : null}
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  avatar: {
    position: "absolute",
  },
  panel: {
    position: "absolute",
    borderRadius: radius["4xl"],
    transformOrigin: "top right",
  },
  glass: {
    borderRadius: radius["4xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
});
