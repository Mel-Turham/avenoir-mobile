import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Children, Fragment, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Toggle } from "@/shared/components/atoms/toggle";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";

export function useSettingsSurfaces() {
  const { colors, scheme } = useTheme();
  return {
    screen: scheme === "dark" ? colors.background : colors.muted,
    group: scheme === "dark" ? colors.secondary : colors.card,
  };
}

export function SettingsScreen({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const surfaces = useSettingsSurfaces();

  return (
    <>
      <Stack.Screen options={{ title }} />
      <KeyboardAwareScrollView
        bottomOffset={spacing[4]}
        keyboardDismissMode="interactive"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: surfaces.screen }}
        contentContainerStyle={styles.screen}
      >
        {description ? (
          <ThemedText variant="footnote" tone="muted" style={styles.intro}>
            {description}
          </ThemedText>
        ) : null}
        {children}
      </KeyboardAwareScrollView>
    </>
  );
}

export function SettingsGroup({
  label,
  footer,
  children,
}: {
  label?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const surfaces = useSettingsSurfaces();
  const rows = Children.toArray(children).filter(Boolean);

  return (
    <View style={styles.block}>
      {label ? (
        <ThemedText variant="caption1" tone="muted" style={styles.label}>
          {label.toUpperCase()}
        </ThemedText>
      ) : null}
      <View style={[styles.group, { backgroundColor: surfaces.group }]}>
        {rows.map((row, index) => (
          <Fragment key={(row as { key?: string }).key ?? index}>
            {index > 0 ? (
              <View
                style={[styles.separator, { backgroundColor: colors.border }]}
              />
            ) : null}
            {row}
          </Fragment>
        ))}
      </View>
      {typeof footer === "string" ? (
        <ThemedText variant="caption1" tone="muted" style={styles.footer}>
          {footer}
        </ThemedText>
      ) : footer ? (
        <View style={styles.footer}>{footer}</View>
      ) : null}
    </View>
  );
}

type SettingsRowProps = {
  title: string;
  subtitle?: string;
  value?: string;
  icon?: Glyph;
  iconColor?: string;
  destructive?: boolean;
  chevron?: boolean;
  onPress?: () => void;
  children?: ReactNode;
};

export function SettingsRow({
  title,
  subtitle,
  value,
  icon,
  iconColor,
  destructive = false,
  chevron,
  onPress,
  children,
}: SettingsRowProps) {
  const { colors } = useTheme();
  const showChevron = chevron ?? (onPress !== undefined && !children);

  const content = (
    <>
      {icon ? (
        <SymbolView
          name={icon}
          size={17}
          tintColor={iconColor ?? colors.mutedForeground}
          style={styles.icon}
        />
      ) : null}
      <View style={styles.text}>
        <ThemedText
          variant="subheadline"
          style={destructive ? { color: colors.destructive } : undefined}
        >
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText variant="caption1" tone="muted">
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {value ? (
        <ThemedText variant="subheadline" tone="muted" numberOfLines={1}>
          {value}
        </ThemedText>
      ) : null}
      {children}
      {showChevron ? (
        <SymbolView
          name={{ ios: "chevron.right", android: "chevron_right" }}
          size={12}
          weight="semibold"
          tintColor={colors.placeholder}
        />
      ) : null}
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: withAlpha(colors.foreground, 0.06) },
      ]}
    >
      {content}
    </Pressable>
  );
}

export function SettingsSwitch({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return <Toggle value={value} onChange={onChange} />;
}

export function StatusBadge({
  label,
  color,
}: {
  label: string;
  color: string;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: withAlpha(color, 0.16) }]}>
      <ThemedText variant="caption2" style={[styles.badgeText, { color }]}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing[6],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[12],
  },
  intro: {
    marginTop: -spacing[2],
    marginBottom: -spacing[2],
    paddingHorizontal: spacing[1],
  },
  block: {
    gap: spacing[1.5],
  },
  label: {
    fontWeight: "500",
    paddingHorizontal: spacing[3],
  },
  group: {
    borderRadius: radius.xl,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing[3],
  },
  footer: {
    paddingHorizontal: spacing[3],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 46,
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
  },
  icon: {
    width: 20,
    height: 20,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  badge: {
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  badgeText: {
    fontWeight: "600",
  },
});
