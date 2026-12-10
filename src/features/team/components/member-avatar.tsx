import { StyleSheet, View } from "react-native";

import { Avatar } from "@/shared/components/atoms/avatar";
import { useTheme } from "@/shared/hooks/use-theme";

import { statusColors } from "../helpers/members";
import type { TeamMember } from "../types";

export function MemberAvatar({
  member,
  size = 44,
}: {
  member: TeamMember;
  size?: number;
}) {
  const { colors } = useTheme();
  const dot = Math.max(10, Math.round(size * 0.3));
  const tone = statusColors[member.status];

  return (
    <View style={{ width: size, height: size }}>
      <Avatar initials={member.initials} color={member.color} size={size} />
      <View
        style={[
          styles.dot,
          {
            width: dot,
            height: dot,
            borderRadius: dot / 2,
            borderColor: colors.card,
            backgroundColor:
              tone === "gray" ? colors.mutedForeground : colors.system[tone],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: "absolute",
    right: -1,
    bottom: -1,
    borderWidth: 2,
  },
});
