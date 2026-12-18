import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

import type { CalendarView } from "../types";

const views: { value: CalendarView; label: string; name: string }[] = [
  { value: "day", label: "J", name: "Jour" },
  { value: "week", label: "S", name: "Semaine" },
  { value: "month", label: "M", name: "Mois" },
];

type CalendarControlsProps = {
  onLayout?: (event: LayoutChangeEvent) => void;
  view: CalendarView;
  active: boolean;
  onChangeView: (view: CalendarView) => void;
  onToday: () => void;
  style?: ViewStyle;
};

function Capsule({ children }: { children: React.ReactNode }) {
  const { colors, scheme } = useTheme();
  const glass = isLiquidGlassAvailable();

  return (
    <GlassView
      isInteractive
      tintColor={scheme === "light" ? withAlpha(colors.card, 0.72) : undefined}
      style={[
        styles.capsule,
        !glass && {
          backgroundColor: colors.materialThick,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
      ]}
    >
      {children}
    </GlassView>
  );
}

export function CalendarControls({
  view,
  active,
  onChangeView,
  onToday,
  style,
  onLayout,
}: CalendarControlsProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[styles.bar, style]}
      pointerEvents="box-none"
      onLayout={onLayout}
    >
      <Capsule>
        {views.map((item) => {
          const active = item.value === view;
          return (
            <Pressable
              key={item.value}
              accessibilityRole="tab"
              accessibilityLabel={item.name}
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (active) return;
                Haptics.selectionAsync();
                onChangeView(item.value);
              }}
              style={[
                styles.segment,
                active && {
                  backgroundColor: withAlpha(colors.foreground, 0.1),
                },
              ]}
            >
              <ThemedText
                variant="subheadline"
                style={[
                  styles.segmentText,
                  { color: active ? colors.primary : colors.foreground },
                ]}
              >
                {item.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </Capsule>
      <Capsule>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !active }}
          onPress={() => {
            if (!active) return;
            Haptics.selectionAsync();
            onToday();
          }}
          style={styles.today}
        >
          <ThemedText
            variant="subheadline"
            style={[
              styles.todayText,
              {
                color: active
                  ? colors.primary
                  : withAlpha(colors.foreground, 0.45),
              },
            ]}
          >
            Aujourd’hui
          </ThemedText>
        </Pressable>
      </Capsule>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  capsule: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 999,
    overflow: "hidden",
  },
  segment: {
    width: 40,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  segmentText: {
    fontWeight: "600",
  },
  today: {
    height: 36,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  todayText: {
    fontWeight: "600",
  },
});
