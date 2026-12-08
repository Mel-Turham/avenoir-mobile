import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

import { ThemedText } from "@/shared/components/atoms/themed-text";
import { Surface } from "@/shared/components/molecules/surface";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, spacing } from "@/shared/theme";
import type { Glyph } from "@/shared/types/glyph";

import { useReveal, useRevealValue } from "../helpers/use-reveal";

type Status = "todo" | "progress" | "done";

type BoardTask = {
  key: string;
  title: string;
  owner: string;
  due: string;
  status: Status;
  completes?: boolean;
};

const tasks: BoardTask[] = [
  {
    key: "tickets",
    title: "Réserver les billets",
    owner: "HB",
    due: "Aujourd’hui",
    status: "progress",
    completes: true,
  },
  {
    key: "stay",
    title: "Trouver un logement",
    owner: "CK",
    due: "Mer.",
    status: "progress",
  },
  {
    key: "budget",
    title: "Prévoir le budget",
    owner: "MT",
    due: "Jeu.",
    status: "todo",
  },
  {
    key: "visits",
    title: "Liste des visites",
    owner: "LM",
    due: "Ven.",
    status: "todo",
  },
];

type PersonColor = "orange" | "pink" | "teal" | "indigo";

const people: Record<string, { name: string; color: PersonColor }> = {
  HB: { name: "Hugo", color: "orange" },
  CK: { name: "Camille", color: "pink" },
  MT: { name: "Mathis", color: "teal" },
  LM: { name: "Léa", color: "indigo" },
};

const members = ["LM", "HB", "CK", "MT"];

const peek = 30;

const stacked: { key: string; title: string; meta: string; icon: Glyph }[] = [
  {
    key: "birthday",
    title: "Anniversaire de Léa",
    meta: "Samedi · 5 personnes",
    icon: { ios: "gift.fill", android: "redeem" },
  },
  {
    key: "kitchen",
    title: "Rénover la cuisine",
    meta: "48 %",
    icon: { ios: "house.fill", android: "home" },
  },
];

function StackedCard({
  title,
  meta,
  icon,
  depth,
  active,
}: {
  title: string;
  meta: string;
  icon: Glyph;
  depth: number;
  active: boolean;
}) {
  const { colors } = useTheme();
  const side = depth === 1 ? 1 : -1;
  const open = useRevealValue(active, 320);

  const wingStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, open.value * 2),
    transform: [
      { translateX: side * spacing[10] * open.value },
      { rotate: `${side * 9 * open.value}deg` },
    ],
  }));

  return (
    <Animated.View style={[styles.stackAnchor, styles.wing, wingStyle]}>
      <Surface style={styles.stackCard}>
        <SymbolView name={icon} size={14} tintColor={colors.mutedForeground} />
        <ThemedText
          variant="footnote"
          style={styles.stackTitle}
          numberOfLines={1}
        >
          {title}
        </ThemedText>
        <ThemedText variant="caption1" tone="muted">
          {meta}
        </ThemedText>
      </Surface>
    </Animated.View>
  );
}
const total = 12;
const completed = 7;

const statusIcon: Record<Status, Glyph> = {
  todo: { ios: "circle", android: "radio_button_unchecked" },
  progress: { ios: "circle.lefthalf.filled", android: "contrast" },
  done: { ios: "checkmark.circle.fill", android: "check_circle" },
};

function Avatar({ person, size = 24 }: { person: string; size?: number }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          backgroundColor: colors.system[people[person].color],
          borderColor: colors.card,
        },
      ]}
    >
      <SymbolView
        name={{ ios: "person.fill", android: "person" }}
        size={size * 0.5}
        tintColor="#ffffff"
      />
    </View>
  );
}

function StatusIcon({
  status,
  flip,
  completes,
}: {
  status: Status;
  flip: SharedValue<number>;
  completes: boolean;
}) {
  const { colors } = useTheme();
  const tint = {
    todo: colors.placeholder,
    progress: colors.system.orange,
    done: colors.primary,
  };

  const beforeStyle = useAnimatedStyle(() => ({
    opacity: completes ? 1 - flip.value : 1,
  }));
  const afterStyle = useAnimatedStyle(() => ({
    opacity: completes ? flip.value : 0,
    transform: [{ scale: completes ? 0.7 + flip.value * 0.3 : 1 }],
  }));

  return (
    <View style={styles.status}>
      <Animated.View style={beforeStyle}>
        <SymbolView
          name={statusIcon[status]}
          size={18}
          tintColor={tint[status]}
        />
      </Animated.View>
      <Animated.View style={[styles.statusOverlay, afterStyle]}>
        <SymbolView name={statusIcon.done} size={18} tintColor={tint.done} />
      </Animated.View>
    </View>
  );
}

function TaskRow({
  task,
  index,
  active,
  flip,
}: {
  task: BoardTask;
  index: number;
  active: boolean;
  flip: SharedValue<number>;
}) {
  const revealStyle = useReveal(active, 260 + index * 70, 8);
  const completes = task.completes === true;

  const titleStyle = useAnimatedStyle(() => ({
    opacity: completes ? 1 - flip.value * 0.55 : 1,
  }));

  return (
    <Animated.View style={[styles.row, revealStyle]}>
      <StatusIcon status={task.status} flip={flip} completes={completes} />
      <Animated.View style={[styles.rowTitle, titleStyle]}>
        <ThemedText variant="subheadline" numberOfLines={1}>
          {task.title}
        </ThemedText>
      </Animated.View>
      <ThemedText variant="caption1" tone="muted" style={styles.due}>
        {task.due}
      </ThemedText>
      <ThemedText variant="caption1" style={styles.owner} numberOfLines={1}>
        {people[task.owner].name}
      </ThemedText>
    </Animated.View>
  );
}

export function ProjectBoard({ active }: { active: boolean }) {
  const { colors } = useTheme();
  const cardStyle = useReveal(active, 80, 20);
  const flip = useRevealValue(active, 1300);
  const commentStyle = useReveal(active, 1650, 8);

  const beforeCount = useAnimatedStyle(() => ({ opacity: 1 - flip.value }));
  const afterCount = useAnimatedStyle(() => ({ opacity: flip.value }));

  return (
    <View style={styles.stage}>
      {stacked.map((item, index) => (
        <StackedCard
          key={item.key}
          title={item.title}
          meta={item.meta}
          icon={item.icon}
          depth={stacked.length - index}
          active={active}
        />
      ))}
      <Animated.View style={[styles.container, cardStyle]}>
        <Surface style={styles.card}>
          <View style={styles.header}>
            <SymbolView
              name={{ ios: "airplane", android: "flight" }}
              size={20}
              tintColor={colors.primary}
            />
            <View style={styles.headerText}>
              <ThemedText variant="headline">Voyage à Lisbonne</ThemedText>
              <View>
                <Animated.View style={beforeCount}>
                  <ThemedText variant="caption1" tone="muted">
                    {`Du 12 au 16 mai · ${completed} sur ${total} faites`}
                  </ThemedText>
                </Animated.View>
                <Animated.View style={[styles.countOverlay, afterCount]}>
                  <ThemedText variant="caption1" tone="muted">
                    {`Du 12 au 16 mai · ${completed + 1} sur ${total} faites`}
                  </ThemedText>
                </Animated.View>
              </View>
            </View>
            <View style={styles.members}>
              {members.map((person, index) => (
                <View
                  key={person}
                  style={{ marginLeft: index === 0 ? 0 : -spacing[2] }}
                >
                  <Avatar person={person} />
                </View>
              ))}
            </View>
          </View>

          <View style={styles.tasks}>
            {tasks.map((task, index) => (
              <TaskRow
                key={task.key}
                task={task}
                index={index}
                active={active}
                flip={flip}
              />
            ))}
          </View>

          <Animated.View
            style={[
              styles.comment,
              { borderTopColor: colors.border },
              commentStyle,
            ]}
          >
            <Avatar person="HB" size={22} />
            <ThemedText
              variant="caption1"
              numberOfLines={1}
              style={styles.commentText}
            >
              <ThemedText variant="caption1" style={styles.commentAuthor}>
                Hugo
              </ThemedText>
              {" : « Billets pris, on part le 12 ! »"}
            </ThemedText>
            <SymbolView
              name={{ ios: "bubble.left", android: "chat_bubble_outline" }}
              size={14}
              tintColor={colors.mutedForeground}
            />
          </Animated.View>
        </Surface>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignSelf: "stretch",
    paddingTop: stacked.length * peek,
  },
  stackAnchor: {
    position: "absolute",
  },
  wing: {
    top: spacing[2],
    bottom: spacing[16],
    left: spacing[12],
    right: spacing[12],
  },
  stackCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
  },
  stackTitle: {
    flex: 1,
    fontWeight: "600",
  },
  container: {
    alignSelf: "stretch",
    paddingHorizontal: spacing[6],
  },
  card: {
    gap: spacing[4],
    padding: spacing[4],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  countOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  members: {
    flexDirection: "row",
  },
  avatar: {
    borderRadius: radius.full,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  owner: {
    width: 56,
    textAlign: "right",
    fontWeight: "600",
  },
  tasks: {
    gap: spacing[1],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[2],
  },
  status: {
    width: 18,
    height: 18,
  },
  statusOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  rowTitle: {
    flex: 1,
  },
  due: {
    fontVariant: ["tabular-nums"],
  },
  comment: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingTop: spacing[3],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  commentText: {
    flex: 1,
  },
  commentAuthor: {
    fontWeight: "600",
  },
});
