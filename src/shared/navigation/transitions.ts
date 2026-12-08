import { interpolate } from "react-native-reanimated";
import Transition from "react-native-screen-transitions";
import type { BlankStackNavigationOptions } from "react-native-screen-transitions/expo-router";

export const fadeThrough: BlankStackNavigationOptions = {
  screenStyleInterpolator: ({ progress }) => {
    "worklet";
    return {
      content: {
        style: {
          opacity: interpolate(progress, [0, 1, 2], [0, 1, 0]),
          transform: [
            { scale: interpolate(progress, [0, 1, 2], [0.97, 1, 1.02]) },
          ],
        },
      },
    };
  },
  transitionSpec: {
    open: Transition.Specs.DefaultSpec,
    close: Transition.Specs.DefaultSpec,
  },
};
