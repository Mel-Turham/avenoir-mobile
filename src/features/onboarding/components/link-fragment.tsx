import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import { withAlpha } from "@/shared/utils/color";

import { FragmentCard } from "./fragment-card";

function Avatar({
  initials,
  background,
  color,
}: {
  initials: string;
  background: string;
  color: string;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.avatar,
        { backgroundColor: background, borderColor: colors.card },
      ]}
    >
      <ThemedText variant="caption2" style={[styles.strong, { color }]}>
        {initials}
      </ThemedText>
    </View>
  );
}

function Tag({
  label,
  background,
  color,
}: {
  label: string;
  background: string;
  color: string;
}) {
  return (
    <View style={[styles.tag, { backgroundColor: background }]}>
      <ThemedText variant="footnote" style={[styles.medium, { color }]}>
        {label}
      </ThemedText>
    </View>
  );
}

export function LinkFragment() {
  const { colors, shadows } = useTheme();

  return (
    <View>
      <FragmentCard tone="muted" style={styles.mail}>
        <View style={styles.mailHeader}>
          <Avatar
            initials="LM"
            background={colors.secondary}
            color={colors.secondaryForeground}
          />
          <ThemedText
            variant="subheadline"
            style={[styles.strong, styles.fill]}
          >
            Léa Martin
          </ThemedText>
          <ThemedText variant="footnote" tone="muted">
            08:12
          </ThemedText>
        </View>
        <ThemedText variant="subheadline">Contrat Atelier Nord</ThemedText>
        <ThemedText
          variant="footnote"
          style={{ color: colors.placeholder }}
          numberOfLines={2}
        >
          Peux-tu relire le contrat et me le renvoyer signé avant jeudi ?
        </ThemedText>
      </FragmentCard>

      <View
        style={[
          styles.action,
          { backgroundColor: colors.popover, boxShadow: shadows.float },
        ]}
      >
        <SymbolView
          name={{ ios: "arrow.down", android: "arrow_downward" }}
          size={12}
          weight="semibold"
          tintColor={colors.primary}
        />
        <ThemedText variant="footnote" style={styles.strong}>
          Transformer en tâche
        </ThemedText>
      </View>

      <FragmentCard style={styles.task}>
        <View style={styles.taskHeader}>
          <View style={[styles.check, { borderColor: colors.placeholder }]} />
          <View style={styles.fill}>
            <ThemedText variant="callout" style={styles.strong}>
              Relire et signer le contrat
            </ThemedText>
            <ThemedText variant="footnote" tone="muted">
              Depuis l’e-mail de Léa Martin
            </ThemedText>
          </View>
        </View>

        <View style={styles.tags}>
          <Tag
            label="Jeudi"
            background={withAlpha(colors.system.red, colors.tint)}
            color={colors.systemText.red}
          />
          <Tag
            label="Atelier Nord"
            background={colors.secondary}
            color={colors.secondaryForeground}
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.thread}>
          <View style={styles.avatars}>
            <Avatar
              initials="CD"
              background={colors.system.indigo}
              color={colors.primaryForeground}
            />
            <View style={styles.overlap}>
              <Avatar
                initials="LM"
                background={colors.secondary}
                color={colors.secondaryForeground}
              />
            </View>
          </View>
          <ThemedText
            variant="footnote"
            tone="muted"
            numberOfLines={1}
            style={styles.fill}
          >
            Léa : « Merci, je préviens le client »
          </ThemedText>
          <SymbolView
            name={{ ios: "bubble.left", android: "chat_bubble" }}
            size={14}
            tintColor={colors.mutedForeground}
          />
        </View>
      </FragmentCard>
    </View>
  );
}

const styles = StyleSheet.create({
  mail: {
    gap: spacing[1],
    marginHorizontal: spacing[3],
    paddingBottom: spacing[6],
  },
  mailHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[1],
  },
  fill: {
    flex: 1,
  },
  strong: {
    fontWeight: "600",
  },
  medium: {
    fontWeight: "500",
  },
  avatar: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  action: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    marginTop: -spacing[4],
    marginBottom: spacing[3],
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    zIndex: 1,
  },
  task: {
    gap: spacing[3],
  },
  taskHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
  },
  check: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  tags: {
    flexDirection: "row",
    gap: spacing[2],
    paddingLeft: 34,
  },
  tag: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  thread: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  avatars: {
    flexDirection: "row",
  },
  overlap: {
    marginLeft: -spacing[1.5],
  },
});
