import { router } from "expo-router";

import { useWorkspace } from "@/features/workspace";

import { setNotificationRead } from "../store/notifications-store";
import type { AppNotification } from "../types";

export function useOpenNotification() {
  const { workspace, workspaces, selectWorkspace } = useWorkspace();

  return (notification: AppNotification) => {
    setNotificationRead(notification.id, true);
    const { payload } = notification;
    if (payload.kind === "invitation") return;
    const known = workspaces.some(
      (item) => item.id === notification.workspaceId,
    );
    if (known && notification.workspaceId !== workspace.id) {
      selectWorkspace(notification.workspaceId);
    }
    switch (payload.kind) {
      case "message":
      case "group_added":
        router.navigate({
          pathname: "/messages/[id]",
          params: { id: payload.conversationId },
        });
        return;
      case "member_joined":
        router.push("/home/team");
        return;
      default:
        router.navigate({
          pathname: "/tasks/[id]",
          params: { id: payload.taskId },
        });
    }
  };
}
