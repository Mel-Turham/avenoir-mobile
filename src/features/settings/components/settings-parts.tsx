import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Children, Fragment, isValidElement, type ReactNode } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { Badge } from "@/shared/components/atoms/badge";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Toggle } from "@/shared/components/atoms/toggle";
import { useTheme } from "@/shared/hooks/use-theme";
import { gloss, radius, spacing, surfaces as tones } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";
import { withAlpha } from "@/shared/utils/color";

export function useSettingsSurfaces() {
  const { colors, scheme } = useTheme();
  return {
    screen: scheme === "dark" ? colors.background : colors.muted,
    group: tones[scheme].group,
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
      <ScrollView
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
      </ScrollView>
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
                style={[
                  styles.separator,
                  { backgroundColor: colors.border, marginLeft: insetOf(row) },
                ]}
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

const tiled = Platform.OS === "ios";
const tileSize = 30;
const glyphSize = 20;

function insetOf(row: ReactNode) {
  if (!isValidElement<SettingsRowProps>(row) || !row.props.icon) {
    return spacing[4];
  }
  const width = row.props.iconStyle === "tile" && tiled ? tileSize : glyphSize;
  return spacing[4] + width + spacing[3];
}

type SettingsRowProps = {
  title: string;
  subtitle?: string;
  value?: string;
  icon?: Glyph;
  iconColor?: string;
  iconStyle?: "tile" | "plain";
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
  iconStyle = "plain",
  destructive = false,
  chevron,
  onPress,
  children,
}: SettingsRowProps) {
  const { colors, scheme } = useTheme();
  const showChevron = chevron ?? (onPress !== undefined && !children);

  const content = (
    <>
      {icon && iconStyle === "tile" && tiled ? (
        <View
          style={[
            styles.tile,
            { backgroundColor: iconColor ?? colors.system.gray },
            gloss(scheme),
          ]}
        >
          <SymbolView name={icon} size={17} tintColor="#FFFFFF" />
        </View>
      ) : icon ? (
        <SymbolView
          name={icon}
          size={19}
          tintColor={iconColor ?? colors.mutedForeground}
          style={styles.icon}
        />
      ) : null}
      <View style={styles.text}>
        <ThemedText
          variant="body"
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
        <ThemedText variant="body" tone="muted" numberOfLines={1}>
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
  return <Badge label={label} color={color} />;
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
    paddingHorizontal: spacing[4],
  },
  group: {
    borderRadius: radius["3xl"],
    borderCurve: "continuous",
    overflow: "hidden",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
  },
  footer: {
    paddingHorizontal: spacing[4],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 52,
    paddingHorizontal: spacing[4],
    paddingVertical: 10,
  },
  icon: {
    width: glyphSize,
    height: glyphSize,
  },
  tile: {
    width: tileSize,
    height: tileSize,
    borderRadius: 7,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
