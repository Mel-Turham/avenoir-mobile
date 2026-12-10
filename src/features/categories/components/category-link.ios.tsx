import { Link, router } from "expo-router";
import { type ReactNode, useState } from "react";
import { View } from "react-native";

import type { Category } from "../types";
import { type CategoryActions, calendarHref } from "./category-menu";

export function CategoryLink({
  category,
  actions,
  children,
}: {
  category: Category;
  actions: CategoryActions;
  children: ReactNode;
}) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );

  return (
    <Link href={calendarHref(category)} asChild>
      <Link.Trigger>
        <View
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setSize({ width, height });
          }}
        >
          {children}
        </View>
      </Link.Trigger>
      {size ? (
        <Link.Preview style={size}>
          <View pointerEvents="none">{children}</View>
        </Link.Preview>
      ) : null}
      <Link.Menu>
        {actions.canManage ? (
          <Link.MenuAction
            icon="pencil"
            onPress={() => actions.onEdit(category)}
          >
            Modifier
          </Link.MenuAction>
        ) : null}
        {actions.canManage ? (
          <Link.MenuAction
            icon="square.on.square"
            onPress={() => actions.onDuplicate(category)}
          >
            Dupliquer
          </Link.MenuAction>
        ) : null}
        <Link.MenuAction
          icon="calendar"
          onPress={() => router.push(calendarHref(category))}
        >
          Voir dans le calendrier
        </Link.MenuAction>
        {actions.canManage ? (
          <Link.Menu inline>
            <Link.MenuAction
              icon="trash"
              destructive
              onPress={() => actions.onDelete(category)}
            >
              Supprimer
            </Link.MenuAction>
          </Link.Menu>
        ) : null}
      </Link.Menu>
    </Link>
  );
}
