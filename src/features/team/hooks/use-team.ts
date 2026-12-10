import { useMemo } from "react";

import { useEvents } from "@/features/calendar";
import { categoryOf } from "@/features/categories";
import { useSettings } from "@/features/settings";
import { isTaskCompleted, useTasks } from "@/features/tasks";
import { useWorkspace } from "@/features/workspace";

import { computeMemberStats } from "../helpers/member-stats";
import {
  CURRENT_MEMBER_ID,
  isOpenInvitation,
  statusLabels,
  taskAssignees,
  teamMembers,
} from "../helpers/members";
import { useTeamState } from "../state/team-store";
import type { TeamEntry } from "../types";

export function useTeam() {
  const { workspace } = useWorkspace();
  const team = useTeamState();
  const { events } = useEvents();
  const { tasks } = useTasks();
  const { settings } = useSettings();
  const now = useMemo(() => new Date(), []);
  const memberships = team.memberships[workspace.id] ?? [];
  const invitations = team.invitations[workspace.id] ?? [];
  const openInvitations = invitations.filter((invitation) =>
    isOpenInvitation(invitation, now),
  );

  const entries = useMemo<TeamEntry[]>(
    () =>
      memberships.flatMap(({ memberId, role }) => {
        const member = teamMembers.find((item) => item.id === memberId);
        if (!member) return [];
        return [
          {
            member,
            role,
            stats: computeMemberStats({
              status: member.status,
              statusLabel: statusLabels[member.status],
              now,
              weekStartsOn: settings.weekStartsOn,
              events: events
                .filter((event) => event.attendeeIds.includes(member.id))
                .map((event) => ({
                  id: event.id,
                  title: event.title,
                  start: event.start,
                  end: event.end,
                  allDay: event.allDay,
                  status: event.status,
                  color: categoryOf(event.categoryId).color,
                })),
              tasks: tasks
                .filter(
                  (task) =>
                    task.assigneeId !== undefined &&
                    taskAssignees[task.assigneeId] === member.id,
                )
                .map((task) => ({
                  id: task.id,
                  title: task.title,
                  dueDate: task.dueDate,
                  done: isTaskCompleted(task),
                  color: categoryOf(task.categoryId).color,
                })),
            }),
          },
        ];
      }),
    [memberships, events, tasks, now, settings.weekStartsOn],
  );

  const me = entries.find((entry) => entry.member.id === CURRENT_MEMBER_ID);
  const canManage = me?.role === "owner" || me?.role === "admin";

  return {
    workspace,
    entries,
    invitations,
    openInvitations,
    now,
    canManage,
    timeFormat: settings.timeFormat,
  };
}
