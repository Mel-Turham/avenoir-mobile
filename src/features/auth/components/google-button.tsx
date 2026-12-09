import { Image } from "expo-image";
import { StyleSheet } from "react-native";

import { Button } from "@/shared/components/atoms/button";
import { spacing } from "@/shared/theme";

import { googleLogo } from "../helpers/assets";

type GoogleButtonProps = {
  onPress?: () => void;
};

export function GoogleButton({ onPress }: GoogleButtonProps) {
  return (
    <Button
      title="Continuer avec Google"
      variant="secondary"
      onPress={onPress}
      leading={<Image source={googleLogo} style={styles.logo} />}
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 20,
    height: 20,
    marginRight: spacing[0.5],
  },
});
