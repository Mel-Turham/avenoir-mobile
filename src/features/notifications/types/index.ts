import type { TaskPriority } from "@/features/tasks";
import type { WorkspaceRole } from "@/features/team";

export type InvitationStatus = "pending" | "accepted" | "declined";

export type NotificationPayload =
  | {
      kind: "invitation";
      workspaceName: string;
      role: Exclude<WorkspaceRole, "owner">;
      status: InvitationStatus;
    }
  | { kind: "member_joined"; role: WorkspaceRole }
  | {
      kind: "task_reminder";
      taskId: string;
      taskTitle: string;
      dueAt: Date;
      personal: boolean;
    }
  | {
      kind: "message";
      conversationId: string;
      conversationName?: string;
      preview: string;
      count: number;
    }
  | {
      kind: "task_assigned";
      taskId: string;
      taskTitle: string;
      priority: TaskPriority;
      dueAt?: Date;
    }
  | { kind: "task_completed"; taskId: string; taskTitle: string }
  | { kind: "group_added"; conversationId: string; conversationName: string };

export type AppNotification = {
  id: string;
  workspaceId: string;
  actorId?: string;
  createdAt: Date;
  readAt: Date | null;
  archivedAt: Date | null;
  payload: NotificationPayload;
};

export type NotificationFilter = "all" | "unread" | "archived";
