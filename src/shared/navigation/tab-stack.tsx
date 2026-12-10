import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Stack } from "expo-router";
import type { ComponentProps } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";

import { SheetBackdrop } from "./sheet-backdrop";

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

type TabStackProps = {
  children?: StackProps["children"];
  name?: string;
  sheets?: string[];
};

export function TabStack({ children, name, sheets }: TabStackProps) {
  const options = useLargeTitleOptions();
  const stack = <Stack screenOptions={options}>{children}</Stack>;

  if (!name || !sheets?.length) return stack;

  return (
    <View style={styles.root}>
      {stack}
      <SheetBackdrop stack={name} sheets={sheets} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
