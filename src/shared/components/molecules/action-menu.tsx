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

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { withAlpha } from "@/shared/utils/color";

import type { ActionMenuProps } from "./action-menu.types";

export function ActionMenu({
  accessibilityLabel,
  title,
  items,
}: ActionMenuProps) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <Host matchContents>
      <DropdownMenu expanded={open} onDismissRequest={() => setOpen(false)}>
        <DropdownMenu.Trigger>
          <RNHostView matchContents>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={accessibilityLabel}
              onPress={() => setOpen(true)}
              style={
                title
                  ? [
                      styles.pill,
                      { backgroundColor: withAlpha(colors.primary, 0.14) },
                    ]
                  : styles.trigger
              }
            >
              {title ? (
                <>
                  <SymbolView
                    name={{ ios: "plus", android: "add" }}
                    size={16}
                    tintColor={colors.primary}
                  />
                  <ThemedText
                    variant="footnote"
                    style={[styles.title, { color: colors.primary }]}
                  >
                    {title}
                  </ThemedText>
                </>
              ) : (
                <SymbolView
                  name={{ ios: "ellipsis", android: "more_horiz" }}
                  size={20}
                  tintColor={colors.mutedForeground}
                />
              )}
            </Pressable>
          </RNHostView>
        </DropdownMenu.Trigger>
        <DropdownMenu.Items>
          {items.map((item) => (
            <DropdownMenuItem
              key={item.key}
              enabled={!item.disabled}
              elementColors={
                item.destructive ? { textColor: colors.destructive } : undefined
              }
              onClick={() => {
                setOpen(false);
                item.onPress();
              }}
            >
              <DropdownMenuItem.Text>
                <Text>{item.label}</Text>
              </DropdownMenuItem.Text>
            </DropdownMenuItem>
          ))}
        </DropdownMenu.Items>
      </DropdownMenu>
    </Host>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  title: {
    fontWeight: "600",
  },
  trigger: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
