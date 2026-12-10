import { Host, TextInput } from "@expo/ui";
import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { controlHeight, fieldRadius, spacing, type } from "@/shared/theme";
import { fieldStyle } from "@/shared/utils/field-style";

import { FocusRing, useFieldFocus } from "./focus-ring";

type SearchFieldProps = {
  placeholder: string;
  accessibilityLabel: string;
  onChangeText: (value: string) => void;
};

export function SearchField({
  placeholder,
  accessibilityLabel,
  onChangeText,
}: SearchFieldProps) {
  const { colors, scheme } = useTheme();
  const focus = useFieldFocus();
  const field = fieldStyle(colors, scheme, false);

  return (
    <View
      style={[
        styles.search,
        {
          backgroundColor: field.backgroundColor,
          borderColor: field.borderColor,
        },
      ]}
    >
      <FocusRing focus={focus} radius={fieldRadius} />
      <SymbolView
        name={{ ios: "magnifyingglass", android: "search" }}
        size={17}
        tintColor={colors.mutedForeground}
      />
      <View style={styles.flex}>
        <Host matchContents={{ vertical: true }}>
          <TextInput
            accessibilityLabel={accessibilityLabel}
            onFocus={focus.onFocus}
            onBlur={focus.onBlur}
            placeholder={placeholder}
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            returnKeyType="search"
            onChangeText={onChangeText}
            textStyle={{
              fontSize: type.body.fontSize,
              color: colors.foreground,
            }}
          />
        </Host>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    minHeight: controlHeight.md,
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderRadius: fieldRadius,
    borderCurve: "continuous",
  },
  flex: {
    flex: 1,
  },
});
