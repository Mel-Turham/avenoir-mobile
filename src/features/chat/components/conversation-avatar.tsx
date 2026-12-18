import { StyleSheet, View } from "react-native";

import type { TeamMember } from "@/features/team";
import { Avatar } from "@/shared/components/atoms/avatar";
import { useTheme } from "@/shared/hooks/use-theme";

import { usePersonAvatarVariant } from "../helpers/avatar-variant";
import { onlineMemberIds } from "../helpers/mock-data";
import type { Conversation } from "../types";

export function PresenceAvatar({
  member,
  size,
  ringColor,
}: {
  member: TeamMember;
  size: number;
  ringColor?: string;
}) {
  const { colors } = useTheme();
  const dot = Math.max(11, Math.round(size * 0.28));
  const online = onlineMemberIds.has(member.id);
  const variant = usePersonAvatarVariant();

  return (
    <View style={{ width: size, height: size }}>
      <Avatar
        variant={variant}
        initials={member.initials}
        color={member.color}
        size={size}
      />
      {online ? (
        <View
          accessibilityLabel="En ligne"
          style={[
            styles.dot,
            {
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              borderColor: ringColor ?? colors.background,
              backgroundColor: colors.system.green,
              right: size > 60 ? size * 0.02 : -1,
              bottom: size > 60 ? size * 0.02 : -1,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

export function ConversationAvatar({
  conversation,
  others,
  size,
  ringColor,
}: {
  conversation: Conversation;
  others: TeamMember[];
  size: number;
  ringColor?: string;
}) {
  const { colors } = useTheme();
  const ring = ringColor ?? colors.background;

  if (conversation.kind === "direct" || others.length < 2) {
    return others[0] ? (
      <PresenceAvatar member={others[0]} size={size} ringColor={ring} />
    ) : null;
  }

  const small = Math.round(size * 0.66);
  const [back, front] = others;

  return (
    <View style={{ width: size, height: size }}>
      <Avatar
        initials={back.initials}
        color={back.color}
        size={small}
        style={styles.back}
      />
      <Avatar
        initials={front.initials}
        color={front.color}
        size={small + 4}
        style={{ ...styles.front, borderWidth: 2, borderColor: ring }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: "absolute",
    borderWidth: 2.5,
  },
  back: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  front: {
    position: "absolute",
    left: 0,
    bottom: 0,
  },
});
