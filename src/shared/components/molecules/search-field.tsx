import { Host, TextInput } from "@expo/ui";
import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing, type } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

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

  return (
    <View style={[styles.search, { backgroundColor: groupedFill[scheme] }]}>
      <FocusRing focus={focus} radius={radius.full} />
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
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
    borderRadius: radius.full,
  },
  flex: {
    flex: 1,
  },
});
