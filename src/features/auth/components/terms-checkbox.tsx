import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";

import { LegalText } from "./legal-text";

type TermsCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function TermsCheckbox({ checked, onChange }: TermsCheckboxProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={styles.row}
    >
      <View
        style={[
          styles.box,
          checked
            ? { backgroundColor: colors.primary, borderColor: colors.primary }
            : { borderColor: colors.mutedForeground },
        ]}
      >
        {checked ? (
          <SymbolView
            name={{ ios: "checkmark", android: "check" }}
            size={14}
            weight="bold"
            tintColor={colors.primaryForeground}
          />
        ) : null}
      </View>
      <View style={styles.text}>
        <LegalText prefix="J’accepte les " joiner=" et la " />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
  },
});
