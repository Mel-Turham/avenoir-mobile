import { Host, TextInput, type TextInputProps } from "@expo/ui";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { controlHeight, fieldRadius, spacing, type } from "@/shared/theme";

import { fieldStyle } from "@/shared/utils/field-style";

import { FocusRing, useFieldFocus } from "./focus-ring";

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
  const focus = useFieldFocus();
  const rest = fieldStyle(colors, scheme, false);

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
        <FocusRing focus={focus} radius={fieldRadius} />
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
              focus.onFocus();
              onFocus?.();
            }}
            onBlur={focus.onBlur}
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
    borderRadius: fieldRadius,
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
