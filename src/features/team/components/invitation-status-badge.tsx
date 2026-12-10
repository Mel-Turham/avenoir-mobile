import { Badge } from "@/shared/components/atoms/badge";
import { useTheme } from "@/shared/hooks/use-theme";

import type { InvitationStatus } from "../types";

const labels: Record<InvitationStatus, string> = {
  pending: "En attente",
  accepted: "Acceptée",
  declined: "Refusée",
  revoked: "Annulée",
  expired: "Expirée",
};

export function InvitationStatusBadge({
  status,
}: {
  status: InvitationStatus;
}) {
  const { colors } = useTheme();
  const tints: Record<InvitationStatus, string> = {
    pending: colors.system.orange,
    accepted: colors.system.green,
    declined: colors.system.pink,
    revoked: colors.mutedForeground,
    expired: colors.system.red,
  };

  return <Badge label={labels[status]} color={tints[status]} />;
}
