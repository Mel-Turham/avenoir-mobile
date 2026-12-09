import { StyleSheet } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";

type FooterPromptProps = {
  question?: string;
  action: string;
  onPress: () => void;
};

export function FooterPrompt({ question, action, onPress }: FooterPromptProps) {
  return (
    <ThemedText variant="subheadline" tone="muted" style={styles.prompt}>
      {question ? `${question} ` : null}
      <ThemedText
        variant="subheadline"
        tone="primary"
        accessibilityRole="link"
        onPress={onPress}
        style={styles.action}
      >
        {action}
      </ThemedText>
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  prompt: {
    textAlign: "center",
  },
  action: {
    fontWeight: "600",
  },
});
