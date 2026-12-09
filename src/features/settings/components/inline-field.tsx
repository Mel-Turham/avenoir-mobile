import { Host, TextInput } from "@expo/ui";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { spacing, type } from "@/shared/theme";

type InlineFieldProps = {
  title: string;
  value?: string;
  placeholder?: string;
  subtitle?: string;
  stacked?: boolean;
  keyboardType?: "default" | "email-address" | "phone-pad";
  onChange: (value: string) => void;
};

export function InlineField({
  title,
  value,
  placeholder,
  subtitle,
  stacked = false,
  keyboardType = "default",
  onChange,
}: InlineFieldProps) {
  const { colors } = useTheme();

  const input = (
    <Host
      matchContents={{ vertical: true }}
      style={stacked ? undefined : styles.input}
    >
      <TextInput
        accessibilityLabel={title}
        defaultValue={value}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        selectionColor={colors.primary}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "default" ? "words" : "none"}
        autoCorrect={false}
        textAlign={stacked ? "left" : "right"}
        onChangeText={onChange}
        textStyle={{
          fontSize: type.subheadline.fontSize,
          color: stacked ? colors.foreground : colors.mutedForeground,
        }}
      />
    </Host>
  );

  return (
    <View style={[styles.row, stacked && styles.stacked]}>
      <ThemedText variant="subheadline" style={!stacked && styles.title}>
        {title}
      </ThemedText>
      {input}
      {subtitle ? (
        <ThemedText variant="caption1" tone="muted">
          {subtitle}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 46,
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
  },
  stacked: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 4,
  },
  title: {
    flexShrink: 0,
  },
  input: {
    flex: 1,
  },
});
