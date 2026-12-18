import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { GlossRim } from "@/shared/components/atoms/gloss-rim";
import { useTheme } from "@/shared/hooks/use-theme";
import { gloss, glossText } from "@/shared/theme";

import type { Conversation } from "../types";

export function groupInitials(name: string) {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function GroupAvatar({
  conversation,
  title,
  size,
}: {
  conversation: Conversation;
  title: string;
  size: number;
}) {
  const { colors, scheme } = useTheme();
  const shape = { width: size, height: size, borderRadius: size / 2 };

  if (conversation.image) {
    return (
      <Image
        source={{ uri: conversation.image }}
        style={shape}
        contentFit="cover"
      />
    );
  }

  return (
    <View
      style={[
        styles.fill,
        shape,
        { backgroundColor: colors.system[conversation.color] },
        gloss(scheme),
      ]}
    >
      <Text style={[styles.initials, glossText, { fontSize: size * 0.36 }]}>
        {groupInitials(title)}
      </Text>
      <GlossRim radius={size / 2} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
