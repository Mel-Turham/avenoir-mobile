import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { gloss, glossText, type SystemColor } from "@/shared/theme";

type AvatarProps = {
  initials: string;
  color: SystemColor;
  size?: number;
  ring?: boolean;
  variant?: "initials" | "symbol";
  style?: ViewStyle;
};

export function Avatar({
  initials,
  color,
  size = 26,
  ring = false,
  variant = "initials",
  style,
}: AvatarProps) {
  const { colors, scheme } = useTheme();

  return (
    <View
      accessibilityLabel={initials}
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.system[color],
        },
        gloss(scheme),
        ring && { borderWidth: 2, borderColor: colors.card },
        style,
      ]}
    >
      {variant === "symbol" ? (
        <SymbolView
          name={{ ios: "person.fill", android: "person" }}
          size={size * 0.52}
          tintColor={colors.primaryForeground}
        />
      ) : (
        <Text
          style={[
            styles.initials,
            glossText,
            { color: colors.primaryForeground, fontSize: size * 0.42 },
          ]}
        >
          {initials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontWeight: "600",
  },
});
