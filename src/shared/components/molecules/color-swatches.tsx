import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import type { SystemColor } from "@/shared/theme";
import { systemTint } from "@/shared/utils/color";

const colorNames: Record<SystemColor, string> = {
  red: "Rouge",
  orange: "Orange",
  yellow: "Jaune",
  green: "Vert",
  mint: "Menthe",
  teal: "Sarcelle",
  cyan: "Cyan",
  blue: "Bleu",
  indigo: "Indigo",
  purple: "Violet",
  pink: "Rose",
  gray: "Gris",
};

type ColorSwatchesProps<T extends SystemColor> = {
  options: readonly T[];
  value: T;
  onChange: (color: T) => void;
};

export function ColorSwatches<T extends SystemColor>({
  options,
  value,
  onChange,
}: ColorSwatchesProps<T>) {
  const { colors } = useTheme();
  const tint = (key: SystemColor) => systemTint(colors, key);

  return (
    <View style={styles.swatches}>
      {options.map((key) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={colorNames[key]}
            accessibilityState={{ selected }}
            hitSlop={4}
            onPress={() => {
              if (!selected) Haptics.selectionAsync();
              onChange(key);
            }}
            style={[
              styles.ring,
              { borderColor: selected ? tint(key) : "transparent" },
            ]}
          >
            <View style={[styles.swatch, { backgroundColor: tint(key) }]}>
              {selected ? (
                <SymbolView
                  name={{ ios: "checkmark", android: "check" }}
                  size={13}
                  weight="bold"
                  tintColor="#FFFFFF"
                />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  swatches: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  ring: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 19,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});
