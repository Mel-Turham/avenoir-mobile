import { router } from "expo-router";
import type { ReactNode } from "react";

import { ContextMenu } from "@/shared/components/molecules/context-menu";

import { roleDescriptions, roleLabels } from "../helpers/members";
import type { TeamEntry } from "../types";
import { canEditMember, type MemberActions, memberLinks } from "./member-menu";

export function MemberLink({
  entry,
  actions,
  children,
}: {
  entry: TeamEntry;
  actions: MemberActions;
  children: ReactNode;
}) {
  const links = memberLinks(entry);
  const editable = canEditMember(entry, actions);

  return (
    <ContextMenu
      accessibilityLabel={`${entry.member.name}, ${entry.stats.activity}`}
      onPress={() =>
        router.push({
          pathname: "/home/member/[id]",
          params: { id: entry.member.id },
        })
      }
      groups={[
        [
          {
            key: "planning",
            label: "Voir le planning",
            icon: { ios: "calendar", android: "calendar_today" },
            onPress: links.planning,
          },
          {
            key: "email",
            label: "Envoyer un email",
            icon: { ios: "envelope", android: "mail" },
            onPress: links.email,
          },
          {
            key: "call",
            label: "Appeler",
            icon: { ios: "phone", android: "call" },
            onPress: links.call,
          },
          {
            key: "copy",
            label: "Copier l’email",
            icon: { ios: "doc.on.doc", android: "content_copy" },
            onPress: links.copy,
          },
        ],
        editable
          ? [
              {
                key: "role",
                label: "Rôle",
                value: roleLabels[entry.role],
                options: (["admin", "member"] as const).map((role) => ({
                  key: role,
                  label: roleLabels[role],
                  subtitle: roleDescriptions[role],
                  checked: entry.role === role,
                  onPress: () => actions.onRole(role),
                })),
              },
            ]
          : [],
        editable
          ? [
              {
                key: "remove",
                label: "Retirer de l’espace",
                icon: { ios: "person.badge.minus", android: "person_remove" },
                destructive: true,
                onPress: actions.onRemove,
              },
            ]
          : [],
      ]}
    >
      {() => children}
    </ContextMenu>
  );
}
