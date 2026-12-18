import { Stack } from "expo-router";
import { useState } from "react";
import { type SharedValue, useAnimatedReaction } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { periodLabel, shiftPeriod } from "../helpers/dates";

type CalendarHeaderTitleProps = {
  selected: Date;
  view: "month" | "week" | "day";
  weekStartsOn: 0 | 1;
  index: number;
  position: SharedValue<number>;
};

export function CalendarHeaderTitle({
  selected,
  view,
  weekStartsOn,
  index,
  position,
}: CalendarHeaderTitleProps) {
  const [offset, setOffset] = useState({ index, value: 0 });
  const value = offset.index === index ? offset.value : 0;

  useAnimatedReaction(
    () => Math.max(-1, Math.min(1, Math.round(position.get()) - index)),
    (next, previous) => {
      if (next !== previous) scheduleOnRN(setOffset, { index, value: next });
    },
    [index],
  );

  return (
    <Stack.Screen
      options={{
        title: periodLabel(
          shiftPeriod(selected, view, value),
          view,
          weekStartsOn,
        ),
      }}
    />
  );
}
