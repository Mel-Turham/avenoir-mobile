import { StyleSheet } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";

type LegalTextProps = {
  prefix: string;
  joiner: string;
  centered?: boolean;
};

export function LegalText({
  prefix,
  joiner,
  centered = false,
}: LegalTextProps) {
  return (
    <ThemedText
      variant="footnote"
      tone="muted"
      style={centered ? styles.centered : undefined}
    >
      {prefix}
      <ThemedText variant="footnote" style={styles.link}>
        Conditions d’utilisation
      </ThemedText>
      {joiner}
      <ThemedText variant="footnote" style={styles.link}>
        Politique de confidentialité
      </ThemedText>
      .
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  centered: {
    textAlign: "center",
  },
  link: {
    fontWeight: "500",
    textDecorationLine: "underline",
  },
});
