import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";

type StatusMessageProps = {
  icon: ReactNode;
  title: string;
  children: ReactNode;
};

export function StatusMessage({ icon, title, children }: StatusMessageProps) {
  return (
    <View style={styles.status}>
      {icon}
      <View style={styles.text}>
        <ThemedText
          variant="title1"
          accessibilityRole="header"
          style={styles.center}
        >
          {title}
        </ThemedText>
        <ThemedText tone="muted" style={[styles.center, styles.body]}>
          {children}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  status: {
    gap: spacing[6],
  },
  text: {
    gap: spacing[2],
  },
  center: {
    textAlign: "center",
  },
  body: {
    lineHeight: 24,
  },
});
