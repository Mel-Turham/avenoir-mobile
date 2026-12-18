import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { StyleSheet, Text, View } from "react-native";

import { GlossRim } from "@/shared/components/atoms/gloss-rim";
import { PillButton } from "@/shared/components/atoms/pill-button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { gloss, glossText, spacing } from "@/shared/theme";

type IdentityPictureProps = {
  initials: string;
  color: string;
  image?: string;
  shape: "circle" | "rounded";
  actionLabel: string;
  caption?: string;
  onChange: (uri: string) => void;
  onRemove?: () => void;
};

const size = 88;

export function IdentityPicture({
  initials,
  color,
  image,
  shape,
  actionLabel,
  caption,
  onChange,
  onRemove,
}: IdentityPictureProps) {
  const { scheme } = useTheme();
  const corner = shape === "circle" ? size / 2 : 22;

  async function pick() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (asset) onChange(asset.uri);
  }

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.picture,
          { borderRadius: corner, backgroundColor: color },
          !image && gloss(scheme),
        ]}
      >
        {image ? (
          <Image
            source={{ uri: image }}
            style={[styles.image, { borderRadius: corner }]}
            contentFit="cover"
          />
        ) : (
          <Text style={[styles.initials, glossText]}>{initials}</Text>
        )}
        {image ? null : <GlossRim radius={corner} />}
      </View>
      <View style={styles.actions}>
        <PillButton title={actionLabel} systemImage="camera" onPress={pick} />
        {onRemove && image ? (
          <PillButton
            title="Retirer"
            systemImage="trash"
            tone="destructive"
            onPress={onRemove}
          />
        ) : null}
      </View>
      {caption ? (
        <ThemedText variant="caption1" tone="muted" style={styles.caption}>
          {caption}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: spacing[3],
  },
  picture: {
    width: size,
    height: size,
    alignItems: "center",
    justifyContent: "center",
    borderCurve: "continuous",
  },
  image: {
    width: size,
    height: size,
  },
  initials: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "700",
  },
  actions: {
    flexDirection: "row",
    gap: spacing[2],
  },
  caption: {
    textAlign: "center",
    paddingHorizontal: spacing[6],
  },
});
