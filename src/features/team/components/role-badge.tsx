import { Badge } from "@/shared/components/atoms/badge";
import { useTheme } from "@/shared/hooks/use-theme";
import { systemTint } from "@/shared/utils/color";

import { roleColors, roleLabels } from "../helpers/members";
import type { WorkspaceRole } from "../types";

export function RoleBadge({ role }: { role: WorkspaceRole }) {
  const { colors } = useTheme();
  const key = roleColors[role];

  return <Badge label={roleLabels[role]} color={systemTint(colors, key)} />;
}
