import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Linking } from "react-native";

import type { TeamEntry, WorkspaceRole } from "../types";

export type MemberActions = {
  canManage: boolean;
  isSelf: boolean;
  onRole: (role: Exclude<WorkspaceRole, "owner">) => void;
  onRemove: () => void;
};

export function memberLinks(entry: TeamEntry) {
  return {
    planning: () => router.push("/home/calendar"),
    email: () => Linking.openURL(`mailto:${entry.member.email}`),
    call: () => Linking.openURL(`tel:${entry.member.phone.replace(/\s/g, "")}`),
    copy: async () => {
      await Clipboard.setStringAsync(entry.member.email);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
  };
}

export function canEditMember(entry: TeamEntry, actions: MemberActions) {
  return actions.canManage && !actions.isSelf && entry.role !== "owner";
}
