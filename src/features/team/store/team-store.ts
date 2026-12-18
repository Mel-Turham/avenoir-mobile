import { useSyncExternalStore } from "react";

import {
  INVITATION_TTL_DAYS,
  seedInvitations,
  seedMemberships,
} from "../helpers/members";
import type { Invitation, Membership, WorkspaceRole } from "../types";

type TeamState = {
  memberships: Record<string, Membership[]>;
  invitations: Record<string, Invitation[]>;
};

const dayMs = 86_400_000;

let state: TeamState = {
  memberships: seedMemberships,
  invitations: seedInvitations,
};

const listeners = new Set<() => void>();

function set(next: TeamState) {
  state = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTeamState() {
  return useSyncExternalStore(subscribe, () => state);
}

export function changeRole(
  workspaceId: string,
  memberId: string,
  role: Exclude<WorkspaceRole, "owner">,
) {
  set({
    ...state,
    memberships: {
      ...state.memberships,
      [workspaceId]: (state.memberships[workspaceId] ?? []).map((item) =>
        item.memberId === memberId ? { ...item, role } : item,
      ),
    },
  });
}

export function removeMember(workspaceId: string, memberId: string) {
  set({
    ...state,
    memberships: {
      ...state.memberships,
      [workspaceId]: (state.memberships[workspaceId] ?? []).filter(
        (item) => item.memberId !== memberId,
      ),
    },
  });
}

export function invite(
  workspaceId: string,
  emails: string[],
  role: Invitation["role"],
  message?: string,
) {
  const now = new Date();
  const created: Invitation[] = emails.map((email) => ({
    id: `inv-${email}-${now.getTime()}`,
    email,
    role,
    message: message?.trim() || undefined,
    status: "pending",
    invitedAt: now,
    expiresAt: new Date(now.getTime() + INVITATION_TTL_DAYS * dayMs),
    respondedAt: null,
  }));
  set({
    ...state,
    invitations: {
      ...state.invitations,
      [workspaceId]: [...created, ...(state.invitations[workspaceId] ?? [])],
    },
  });
}

export function resendInvitation(workspaceId: string, id: string) {
  const now = new Date();
  set({
    ...state,
    invitations: {
      ...state.invitations,
      [workspaceId]: (state.invitations[workspaceId] ?? []).map((item) =>
        item.id === id && item.status === "pending"
          ? {
              ...item,
              invitedAt: now,
              expiresAt: new Date(now.getTime() + INVITATION_TTL_DAYS * dayMs),
            }
          : item,
      ),
    },
  });
}

export function cancelInvitation(workspaceId: string, id: string) {
  set({
    ...state,
    invitations: {
      ...state.invitations,
      [workspaceId]: (state.invitations[workspaceId] ?? []).map((item) =>
        item.id === id && item.status === "pending"
          ? { ...item, status: "revoked", respondedAt: new Date() }
          : item,
      ),
    },
  });
}
