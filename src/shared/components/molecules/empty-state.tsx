import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";

import {
  EmptyIllustration,
  type EmptyIllustrationName,
} from "@/shared/components/atoms/empty-illustration";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";

type EmptyStateProps = {
  illustration: EmptyIllustrationName;
  title?: string;
  message: string;
  style?: ViewStyle;
  width?: number;
  children?: ReactNode;
};

export function EmptyState({
  illustration,
  title,
  message,
  style,
  width,
  children,
}: EmptyStateProps) {
  return (
    <View style={[styles.wrap, style]}>
      <EmptyIllustration name={illustration} width={width} />
      <View style={styles.text}>
        {title ? (
          <ThemedText variant="headline" style={styles.center}>
            {title}
          </ThemedText>
        ) : null}
        <ThemedText variant="subheadline" tone="muted" style={styles.center}>
          {message}
        </ThemedText>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[5],
  },
  text: {
    gap: spacing[1],
    paddingHorizontal: spacing[4],
  },
  center: {
    textAlign: "center",
  },
});
