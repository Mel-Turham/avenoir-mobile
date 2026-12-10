import { Host, TextInput, type TextInputProps } from "@expo/ui";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { controlHeight, motion, radius, spacing, type } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { fieldStyle } from "@/shared/utils/field-style";

type TextFieldProps = Pick<
  TextInputProps,
  | "placeholder"
  | "keyboardType"
  | "autoCapitalize"
  | "autoComplete"
  | "returnKeyType"
  | "onChangeText"
  | "defaultValue"
  | "maxLength"
> & {
  label: string;
  accessory?: ReactNode;
  secure?: boolean;
  multiline?: boolean;
  error?: string | null;
  onFocus?: () => void;
  children?: ReactNode;
};

export function TextField({
  label,
  accessory,
  secure = false,
  multiline = false,
  error,
  onFocus,
  children,
  ...props
}: TextFieldProps) {
  const { colors, scheme } = useTheme();
  const [hidden, setHidden] = useState(true);
  const focus = useSharedValue(0);
  const rest = fieldStyle(colors, scheme, false);
  const active = fieldStyle(colors, scheme, true);
  const halo = withAlpha(colors.primary, scheme === "dark" ? 0.18 : 0.165);

  const focusStyle = useAnimatedStyle(() => ({ opacity: focus.value }));

  function setFocus(value: number) {
    focus.value = withTiming(value, { duration: motion.fast });
  }

  return (
    <View style={styles.field}>
      <View style={styles.label}>
        <ThemedText variant="subheadline" style={styles.labelText}>
          {label}
        </ThemedText>
        {accessory}
      </View>
      <View
        style={[
          styles.input,
          multiline && styles.multiline,
          {
            backgroundColor: rest.backgroundColor,
            borderColor: error ? colors.destructive : rest.borderColor,
          },
        ]}
      >
        <Animated.View pointerEvents="none" style={[styles.focus, focusStyle]}>
          <View style={[styles.halo, { borderColor: halo }]} />
          <View style={[styles.ring, { borderColor: active.borderColor }]} />
        </Animated.View>
        <Host matchContents={{ vertical: true }} style={styles.host}>
          <TextInput
            accessibilityLabel={label}
            secureTextEntry={secure && hidden}
            multiline={multiline}
            numberOfLines={multiline ? 3 : undefined}
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            textStyle={{
              fontSize: type.body.fontSize,
              color: colors.foreground,
            }}
            onFocus={() => {
              setFocus(1);
              onFocus?.();
            }}
            onBlur={() => setFocus(0)}
            {...props}
          />
        </Host>
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              hidden ? "Afficher le mot de passe" : "Masquer le mot de passe"
            }
            hitSlop={spacing[1]}
            onPress={() => setHidden((value) => !value)}
            style={styles.toggle}
          >
            <SymbolView
              name={
                hidden
                  ? { ios: "eye", android: "visibility" }
                  : { ios: "eye.slash", android: "visibility_off" }
              }
              size={22}
              tintColor={colors.mutedForeground}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <ThemedText variant="footnote" style={{ color: colors.destructive }}>
          {error}
        </ThemedText>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing[2],
  },
  label: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  labelText: {
    fontWeight: "500",
  },
  input: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    height: controlHeight.lg,
    paddingLeft: spacing[4],
    paddingRight: spacing[3],
    borderWidth: 1,
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
  focus: {
    position: "absolute",
    top: -4,
    right: -4,
    bottom: -4,
    left: -4,
  },
  halo: {
    ...StyleSheet.absoluteFill,
    borderWidth: 3,
    borderRadius: radius["2xl"] + 3,
    borderCurve: "continuous",
  },
  ring: {
    position: "absolute",
    top: 3,
    right: 3,
    bottom: 3,
    left: 3,
    borderWidth: 1,
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
  },
  multiline: {
    height: undefined,
    minHeight: controlHeight.lg,
    alignItems: "flex-start",
    paddingVertical: spacing[3],
  },
  host: {
    flex: 1,
  },
  toggle: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
