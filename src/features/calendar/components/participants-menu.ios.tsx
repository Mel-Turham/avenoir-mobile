import { Host } from "@expo/ui";
import { Menu, RNHostView, Toggle } from "@expo/ui/swift-ui";
import { menuActionDismissBehavior } from "@expo/ui/swift-ui/modifiers";
import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { AvatarStack } from "@/shared/components/molecules/avatar-stack";
import { useTheme } from "@/shared/hooks/use-theme";

import {
  type ParticipantsMenuProps,
  toggleId,
} from "./participants-menu.types";

export function ParticipantsMenu({
  members,
  value,
  onChange,
}: ParticipantsMenuProps) {
  const { colors } = useTheme();
  const selected = members.filter((member) => value.includes(member.id));

  return (
    <Host matchContents>
      <Menu
        label={
          <RNHostView matchContents>
            <View style={styles.trigger}>
              <AvatarStack people={selected} />
              <SymbolView
                name={{
                  ios: "chevron.up.chevron.down",
                  android: "unfold_more",
                }}
                size={11}
                tintColor={colors.mutedForeground}
              />
            </View>
          </RNHostView>
        }
      >
        {members.map((member) => (
          <Toggle
            key={member.id}
            label={member.name}
            isOn={value.includes(member.id)}
            onIsOnChange={() => onChange(toggleId(value, member.id))}
            modifiers={[menuActionDismissBehavior("disabled")]}
          />
        ))}
      </Menu>
    </Host>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});
