import { StyleSheet, View } from "react-native";
import { Avatar } from "@/shared/components/atoms/avatar";
import { people } from "@/shared/data/people";
import { useTheme } from "@/shared/hooks/use-theme";

export function TaskAssignee({
  assignee,
  size = 22,
}: {
  assignee?: string;
  size?: number;
}) {
  const { colors } = useTheme();
  const person = assignee ? people[assignee] : undefined;

  if (!person) {
    return (
      <View
        accessibilityLabel="Non assignée"
        style={[
          styles.empty,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: colors.mutedForeground,
          },
        ]}
      />
    );
  }

  return <Avatar initials={person.initials} color={person.color} size={size} />;
}

const styles = StyleSheet.create({
  empty: {
    borderWidth: 1.2,
    borderStyle: "dashed",
    opacity: 0.6,
  },
});
