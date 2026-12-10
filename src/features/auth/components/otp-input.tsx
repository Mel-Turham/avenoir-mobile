import { useNavigation } from "expo-router";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";

import { fieldStyle } from "@/shared/utils/field-style";

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
};

export function OtpInput({ value, onChange, length = 6 }: OtpInputProps) {
  const { colors, scheme } = useTheme();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const navigation = useNavigation();

  useEffect(
    () =>
      navigation.addListener(
        "transitionEnd" as never,
        (event: { data: { closing: boolean } }) => {
          if (!event.data.closing) {
            inputRef.current?.focus();
          }
        },
      ),
    [navigation],
  );
  const cells = Array.from({ length }, (_, index) => ({
    key: `cell-${index}`,
    digit: value[index],
    active: focused && index === Math.min(value.length, length - 1),
  }));

  return (
    <Pressable
      accessibilityLabel="Code à 6 chiffres"
      onPress={() => inputRef.current?.focus()}
      style={styles.row}
    >
      {cells.map((cell) => (
        <View
          key={cell.key}
          style={[styles.cell, fieldStyle(colors, scheme, cell.active)]}
        >
          {cell.digit ? (
            <ThemedText variant="title2" style={styles.digit}>
              {cell.digit}
            </ThemedText>
          ) : cell.active ? (
            <View style={[styles.caret, { backgroundColor: colors.primary }]} />
          ) : null}
        </View>
      ))}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) =>
          onChange(text.replace(/\D/g, "").slice(0, length))
        }
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing[2],
  },
  cell: {
    width: 48,
    height: 56,
    borderWidth: 1,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  digit: {
    fontWeight: "600",
  },
  caret: {
    width: 2,
    height: 24,
    borderRadius: 1,
  },
  hidden: {
    position: "absolute",
    opacity: 0,
    width: 1,
    height: 1,
  },
});
