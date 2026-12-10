import { Host } from "@expo/ui";
import { Button, Divider, Image, Menu, Section, Text } from "@expo/ui/swift-ui";
import { accessibilityLabel, frame } from "@expo/ui/swift-ui/modifiers";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/shared/hooks/use-theme";

import { roleDescriptions, roleLabels } from "../helpers/members";
import type { TeamEntry } from "../types";
import { canEditMember, type MemberActions, memberLinks } from "./member-menu";

const roles = ["admin", "member"] as const;

export function MemberMore({
  entry,
  actions,
}: {
  entry: TeamEntry;
  actions: MemberActions;
}) {
  const { colors } = useTheme();
  const links = memberLinks(entry);
  const editable = canEditMember(entry, actions);

  return (
    <View
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
    >
      <Host style={styles.host}>
        <Menu
          label={
            <Image
              systemName="ellipsis"
              size={17}
              color={colors.mutedForeground}
              modifiers={[
                frame({ width: 32, height: 28 }),
                accessibilityLabel(`Actions pour ${entry.member.name}`),
              ]}
            />
          }
        >
          <Button
            label="Voir le planning"
            systemImage="calendar"
            onPress={links.planning}
          />
          <Button
            label="Envoyer un email"
            systemImage="envelope"
            onPress={links.email}
          />
          <Button label="Appeler" systemImage="phone" onPress={links.call} />
          <Button
            label="Copier l’email"
            systemImage="doc.on.doc"
            onPress={links.copy}
          />
          {editable ? (
            <>
              <Divider />
              <Menu
                label={`Rôle · ${roleLabels[entry.role]}`}
                systemImage="person.badge.key"
              >
                <Section>
                  {roles.map((role) => (
                    <Button key={role} onPress={() => actions.onRole(role)}>
                      {entry.role === role ? (
                        <Image systemName="checkmark" />
                      ) : (
                        <Image systemName="circle" color="transparent" />
                      )}
                      <Text>{roleLabels[role]}</Text>
                      <Text>{roleDescriptions[role]}</Text>
                    </Button>
                  ))}
                </Section>
              </Menu>
              <Divider />
              <Button
                label="Retirer de l’espace"
                systemImage="person.badge.minus"
                role="destructive"
                onPress={actions.onRemove}
              />
            </>
          ) : null}
        </Menu>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    width: 32,
    height: 28,
  },
});
