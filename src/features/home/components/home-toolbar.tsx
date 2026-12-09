import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

type HomeToolbarProps = {
  profile: ReactNode;
  unread?: boolean;
  onNotifications?: () => void;
  onCreate?: () => void;
};

export function HomeToolbar({
  profile,
  unread = false,
  onNotifications,
  onCreate,
}: HomeToolbarProps) {
  const { colors } = useTheme();
  const glass = isLiquidGlassAvailable();

  return (
    <View style={styles.toolbar}>
      <GlassView
        isInteractive
        style={[
          styles.group,
          !glass && {
            backgroundColor: colors.materialChrome,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={onNotifications}
          style={styles.action}
        >
          <SymbolView
            name={{ ios: "bell", android: "notifications" }}
            size={20}
            tintColor={colors.foreground}
          />
          {unread ? (
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: colors.system.red,
                  borderColor: colors.background,
                },
              ]}
            />
          ) : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nouvel événement"
          onPress={onCreate}
          style={styles.action}
        >
          <SymbolView
            name={{ ios: "plus", android: "add" }}
            size={20}
            weight="medium"
            tintColor={colors.foreground}
          />
        </Pressable>
      </GlassView>
      {profile}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  group: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[1],
    borderRadius: 22,
  },
  action: {
    width: 40,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    top: 10,
    right: 9,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    borderWidth: 1.5,
  },
});
