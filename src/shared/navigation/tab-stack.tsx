import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Stack } from "expo-router";
import { type ComponentProps, useMemo } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";

import { announceSheet, SheetBackdrop } from "./sheet-backdrop";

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

  if (!name || !sheets?.length) {
    return <Stack screenOptions={options}>{children}</Stack>;
  }

  return (
    <SheetStack name={name} sheets={sheets} options={options}>
      {children}
    </SheetStack>
  );
}

function SheetStack({
  children,
  name,
  sheets,
  options,
}: {
  children?: StackProps["children"];
  name: string;
  sheets: string[];
  options: StackProps["screenOptions"];
}) {
  const listeners = useMemo<StackProps["screenListeners"]>(
    () =>
      ({ route }) =>
        sheets.includes(route.name)
          ? {
              transitionStart: (event) =>
                announceSheet(name, !event.data?.closing),
              gestureCancel: () => announceSheet(name, null),
            }
          : {},
    [name, sheets],
  );

  return (
    <View style={styles.root}>
      <Stack screenOptions={options} screenListeners={listeners}>
        {children}
      </Stack>
      <SheetBackdrop stack={name} sheets={sheets} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
