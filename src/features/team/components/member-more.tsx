import { View } from "react-native";

import { ActionMenu } from "@/shared/components/molecules/action-menu";
import type { ActionMenuItem } from "@/shared/components/molecules/action-menu.types";

import { roleLabels } from "../helpers/members";
import type { TeamEntry } from "../types";
import { canEditMember, type MemberActions, memberLinks } from "./member-menu";

export function MemberMore({
  entry,
  actions,
}: {
  entry: TeamEntry;
  actions: MemberActions;
}) {
  const links = memberLinks(entry);
  const items: ActionMenuItem[] = [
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
  ];
  if (canEditMember(entry, actions)) {
    for (const role of ["admin", "member"] as const) {
      items.push({
        key: role,
        label: `Rôle : ${roleLabels[role]}`,
        icon: {
          ios: "checkmark",
          android: entry.role === role ? "check" : "person",
        },
        disabled: entry.role === role,
        onPress: () => actions.onRole(role),
      });
    }
    items.push({
      key: "remove",
      label: "Retirer de l’espace",
      icon: { ios: "person.badge.minus", android: "person_remove" },
      destructive: true,
      onPress: actions.onRemove,
    });
  }

  return (
    <View
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
    >
      <ActionMenu
        accessibilityLabel={`Actions pour ${entry.member.name}`}
        items={items}
      />
    </View>
  );
}
