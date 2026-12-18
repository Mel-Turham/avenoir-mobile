import type { TeamMember } from "@/features/team";
import { Avatar } from "@/shared/components/atoms/avatar";

export const notificationAvatarSize = 44;

export function NotificationAvatar({ member }: { member?: TeamMember }) {
  return member ? (
    <Avatar
      initials={member.initials}
      color={member.color}
      size={notificationAvatarSize}
      variant="symbol"
    />
  ) : (
    <Avatar
      initials=""
      color="orange"
      size={notificationAvatarSize}
      variant="symbol"
      symbol={{ ios: "clock.fill", android: "schedule" }}
    />
  );
}
