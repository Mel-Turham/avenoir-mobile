import { useSyncExternalStore } from "react";

import { seedNotifications } from "../helpers/mock-data";
import type { AppNotification, InvitationStatus } from "../types";

let state: AppNotification[] = seedNotifications(new Date());

const listeners = new Set<() => void>();

function set(next: AppNotification[]) {
  state = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function patch(id: string, change: (item: AppNotification) => AppNotification) {
  set(state.map((item) => (item.id === id ? change(item) : item)));
}

export function useNotificationsState() {
  return useSyncExternalStore(subscribe, () => state);
}

export function setNotificationRead(id: string, read: boolean) {
  patch(id, (item) => ({ ...item, readAt: read ? new Date() : null }));
}

export function setNotificationArchived(id: string, archived: boolean) {
  patch(id, (item) => ({
    ...item,
    archivedAt: archived ? new Date() : null,
    readAt: item.readAt ?? (archived ? new Date() : null),
  }));
}

export function markAllNotificationsRead() {
  const now = new Date();
  set(
    state.map((item) =>
      item.readAt || item.archivedAt ? item : { ...item, readAt: now },
    ),
  );
}

export function respondToInvitation(id: string, status: InvitationStatus) {
  patch(id, (item) =>
    item.payload.kind === "invitation"
      ? {
          ...item,
          readAt: item.readAt ?? new Date(),
          payload: { ...item.payload, status },
        }
      : item,
  );
}
