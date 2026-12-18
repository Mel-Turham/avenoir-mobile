import { useNotificationsState } from "../store/notifications-store";

export function useUnreadNotifications() {
  return useNotificationsState().filter(
    (item) => !item.readAt && !item.archivedAt,
  ).length;
}
