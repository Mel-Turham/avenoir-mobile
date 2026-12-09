import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing } from "@/shared/theme";

type HomeToolbarProps = {
  profile: ReactNode;
  unread?: number;
  onNotifications?: () => void;
  onCreate?: () => void;
};

export function HomeToolbar({
  profile,
  unread = 0,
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
          accessibilityLabel={
            unread > 0 ? `Notifications, ${unread} non lues` : "Notifications"
          }
          onPress={onNotifications}
          style={styles.action}
        >
          <SymbolView
            name={{ ios: "bell", android: "notifications" }}
            size={20}
            tintColor={colors.foreground}
          />
          {unread > 0 ? (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: colors.system.red,
                  borderColor: colors.background,
                },
              ]}
            >
              <ThemedText variant="caption2" style={styles.count}>
                {unread > 99 ? "99+" : unread}
              </ThemedText>
            </View>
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
  badge: {
    position: "absolute",
    top: 5,
    left: 20,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    borderWidth: 1.5,
  },
  count: {
    color: "#FFFFFF",
    fontSize: 10,
    lineHeight: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
