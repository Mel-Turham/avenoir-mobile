import { Host } from "@expo/ui";
import {
  DropdownMenu,
  DropdownMenuItem,
  RNHostView,
  Text,
} from "@expo/ui/jetpack-compose";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";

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
  const [open, setOpen] = useState(false);
  const selected = members.filter((member) => value.includes(member.id));

  return (
    <Host matchContents>
      <DropdownMenu expanded={open} onDismissRequest={() => setOpen(false)}>
        <DropdownMenu.Trigger>
          <RNHostView matchContents>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Participants"
              onPress={() => setOpen(true)}
              style={styles.trigger}
            >
              <AvatarStack people={selected} />
              <SymbolView
                name={{
                  ios: "chevron.up.chevron.down",
                  android: "unfold_more",
                }}
                size={16}
                tintColor={colors.mutedForeground}
              />
            </Pressable>
          </RNHostView>
        </DropdownMenu.Trigger>
        <DropdownMenu.Items>
          {members.map((member) => (
            <DropdownMenuItem
              key={member.id}
              onClick={() => onChange(toggleId(value, member.id))}
            >
              <DropdownMenuItem.Text>
                <Text>
                  {value.includes(member.id) ? `${member.name} ✓` : member.name}
                </Text>
              </DropdownMenuItem.Text>
            </DropdownMenuItem>
          ))}
        </DropdownMenu.Items>
      </DropdownMenu>
    </Host>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
});
