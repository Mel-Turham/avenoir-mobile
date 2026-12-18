import { Avatar } from "@/shared/components/atoms/avatar";

import { addressColor, addressInitials } from "../helpers/format";
import type { MailAddress } from "../types";

export function SenderAvatar({
  address,
  size = 40,
}: {
  address: MailAddress;
  size?: number;
}) {
  return (
    <Avatar
      initials={addressInitials(address)}
      color={addressColor(address)}
      size={size}
    />
  );
}
