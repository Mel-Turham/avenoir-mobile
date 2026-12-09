import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { spacing } from "@/shared/theme";

import { avenoirLogo } from "../helpers/assets";

type AuthHeaderProps = {
  title: string;
  description: string;
  logo?: boolean;
};

export function AuthHeader({
  title,
  description,
  logo = false,
}: AuthHeaderProps) {
  return (
    <View style={styles.header}>
      {logo ? (
        <Image
          source={avenoirLogo}
          style={styles.logo}
          accessibilityLabel="Avenoir"
        />
      ) : null}
      <ThemedText variant="title1" accessibilityRole="header">
        {title}
      </ThemedText>
      <ThemedText tone="muted">{description}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing[1.5],
    marginBottom: spacing[1.5],
  },
  logo: {
    width: 48,
    height: 48,
    marginBottom: spacing[4],
  },
});
