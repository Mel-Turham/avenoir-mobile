import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Stack } from "expo-router";
import type { ComponentProps } from "react";

import { useTheme } from "@/shared/hooks/use-theme";

type StackProps = ComponentProps<typeof Stack>;

export function useLargeTitleOptions() {
  const { colors } = useTheme();
  const glass = isLiquidGlassAvailable();

  return {
    headerLargeTitle: true,
    headerTransparent: true,
    headerShadowVisible: false,
    headerLargeTitleShadowVisible: false,
    headerBlurEffect: glass ? undefined : "systemChromeMaterial",
    headerTintColor: colors.foreground,
    headerTitleStyle: { color: colors.foreground },
    headerLargeTitleStyle: { color: colors.foreground },
    headerBackButtonDisplayMode: "minimal",
    contentStyle: { backgroundColor: colors.background },
  } as const;
}

export function TabStack({ children }: { children?: StackProps["children"] }) {
  const options = useLargeTitleOptions();

  return <Stack screenOptions={options}>{children}</Stack>;
}
