import { View, type ViewProps } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { radius as radii } from "@/shared/theme";

type SurfaceProps = ViewProps & {
  radius?: number;
};

export function Surface({
  radius = radii["3xl"],
  style,
  ...props
}: SurfaceProps) {
  const { colors, shadows } = useTheme();

  return (
    <View
      style={[
        {
          borderRadius: radius,
          borderCurve: "continuous",
          backgroundColor: colors.card,
          boxShadow: shadows.card,
        },
        style,
      ]}
      {...props}
    />
  );
}
