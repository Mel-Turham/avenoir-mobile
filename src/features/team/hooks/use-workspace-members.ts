import { useMemo } from "react";

import { useWorkspace } from "@/features/workspace";

import { teamMembers } from "../helpers/members";
import { useTeamState } from "../store/team-store";
import type { TeamMember } from "../types";

export function useWorkspaceMembers(): TeamMember[] {
  const { workspace } = useWorkspace();
  const team = useTeamState();
  const memberships = team.memberships[workspace.id];

  return useMemo(
    () =>
      (memberships ?? []).flatMap(({ memberId }) => {
        const member = teamMembers.find((item) => item.id === memberId);
        return member ? [member] : [];
      }),
    [memberships],
  );
}
