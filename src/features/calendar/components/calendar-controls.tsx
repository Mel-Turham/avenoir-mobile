import * as Haptics from "expo-haptics";
import {
  type LayoutChangeEvent,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";

import { Button } from "@/shared/components/atoms/button";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius } from "@/shared/theme";

import type { CalendarView } from "../types";

const views: { value: CalendarView; label: string }[] = [
  { value: "day", label: "Jour" },
  { value: "week", label: "Semaine" },
  { value: "month", label: "Mois" },
];

type CalendarControlsProps = {
  onLayout?: (event: LayoutChangeEvent) => void;
  view: CalendarView;
  active: boolean;
  onChangeView: (view: CalendarView) => void;
  onToday: () => void;
  style?: ViewStyle;
};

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
      <View style={[styles.views, { backgroundColor: colors.background }]}>
        <SegmentedControl
          value={view}
          options={views}
          onChange={(next) => {
            if (next === view) return;
            Haptics.selectionAsync();
            onChangeView(next);
          }}
        />
      </View>
      <Button
        title="Aujourd’hui"
        size="small"
        onPress={() => {
          if (!active) return;
          Haptics.selectionAsync();
          onToday();
        }}
        style={styles.today}
      />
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
  views: {
    width: 212,
    borderRadius: radius.full,
  },
  today: {
    width: 128,
  },
});
