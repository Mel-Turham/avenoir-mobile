import { StyleSheet, View } from "react-native";

import { Avatar } from "@/shared/components/atoms/avatar";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { type SystemColor, spacing } from "@/shared/theme";

export type AvatarPerson = {
  id: string;
  initials: string;
  color: SystemColor;
};

export function AvatarStack({
  people,
  max = 3,
  size = 24,
}: {
  people: AvatarPerson[];
  max?: number;
  size?: number;
}) {
  if (people.length === 0) {
    return (
      <ThemedText variant="subheadline" tone="muted">
        Aucun
      </ThemedText>
    );
  }
  const extra = people.length - max;

  return (
    <View style={styles.stack}>
      <View style={styles.avatars}>
        {people.slice(0, max).map((member, index) => (
          <Avatar
            key={member.id}
            initials={member.initials}
            color={member.color}
            size={size}
            ring
            style={index > 0 ? { marginLeft: -size * 0.3 } : undefined}
          />
        ))}
      </View>
      {extra > 0 ? (
        <ThemedText variant={size < 24 ? "caption2" : "footnote"} tone="muted">
          +{extra}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
  },
  avatars: {
    flexDirection: "row",
  },
});
