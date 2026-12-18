import * as Haptics from "expo-haptics";
import { router, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";

import { useSettings } from "@/features/settings";
import { Button } from "@/shared/components/atoms/button";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import type { AvatarPerson } from "@/shared/components/molecules/avatar-stack";
import { ConfirmDialog } from "@/shared/components/molecules/confirm-dialog";
import { EmptyState } from "@/shared/components/molecules/empty-state";
import { KpiStrip } from "@/shared/components/molecules/kpi-strip";
import { SearchField } from "@/shared/components/molecules/search-field";
import { SegmentedControl } from "@/shared/components/molecules/segmented-control";
import { SelectMenu } from "@/shared/components/molecules/select-menu";
import { Surface } from "@/shared/components/molecules/surface";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { screenBottom, spacing } from "@/shared/theme";
import {
  CategoryCard,
  CategoryCardSkeleton,
} from "../components/category-card";
import { CategoryLink } from "../components/category-link";
import { categoryMarkSize } from "../components/category-mark";
import type { CategoryActions } from "../components/category-menu";
import { CategoryRow, CategoryRowSkeleton } from "../components/category-row";
import { CATEGORY_NAME_MAX } from "../helpers/limits";
import {
  type CategorySortKey,
  type SortDirection,
  sortCategories,
  sortLabels,
} from "../helpers/sort";
import {
  computeCategoryStats,
  formatDuration,
  type StatsEvent,
  type StatsTask,
} from "../helpers/stats";
import {
  copyName,
  createCategory,
  removeCategory,
  useCategories,
} from "../store/categories-store";
import type { Category } from "../types";

type Layout = "cards" | "list";

const sortKeys = Object.keys(sortLabels) as CategorySortKey[];

type CategoriesViewProps = {
  events: StatsEvent[];
  tasks: StatsTask[];
  people: AvatarPerson[];
  onReassign: (fromId: string, toId: string) => void;
};

const skeletonKeys = ["c1", "c2", "c3", "c4", "c5"];

export function CategoriesView({
  events,
  tasks,
  people,
  onReassign,
}: CategoriesViewProps) {
  const { colors } = useTheme();
  const { settings } = useSettings();
  const categories = useCategories();
  const { loading, reload } = useFirstLoad("categories");
  const refresh = usePullRefresh(reload);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<CategorySortKey>("week");
  const [dir, setDir] = useState<SortDirection>("desc");
  const [layout, setLayout] = useState<Layout>("cards");
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const ios = Platform.OS === "ios";
  const icons = useMaterialIcons(
    { sort: "swap_vert", more: "more_horiz", add: "add" },
    colors.foreground,
  );
  const canManage = true;
  const now = useMemo(() => new Date(), []);
  const fallbackFor = (category: Category) =>
    categories.find((item) => item.id !== category.id) ?? null;
  const linkedTo = (category: Category) => ({
    events: events.filter((event) => event.categoryId === category.id).length,
    tasks: tasks.filter((task) => task.categoryId === category.id).length,
  });

  const { statsOf, totalMinutes, weekDays } = useMemo(
    () =>
      computeCategoryStats({
        categories,
        events,
        tasks,
        now,
        weekStartsOn: settings.weekStartsOn,
      }),
    [categories, events, tasks, now, settings.weekStartsOn],
  );

  const totals = categories.reduce(
    (sum, category) => {
      const stats = statsOf(category);
      return {
        active: sum.active + (stats.weekEvents > 0 ? 1 : 0),
        upcoming: sum.upcoming + stats.upcoming,
        openTasks: sum.openTasks + stats.openTasks,
        totalTasks: sum.totalTasks + stats.totalTasks,
      };
    },
    { active: 0, upcoming: 0, openTasks: 0, totalTasks: 0 },
  );

  const visible = useMemo(() => {
    const clean = query.trim().toLowerCase();
    const filtered = clean
      ? categories.filter(
          (category) =>
            category.name.toLowerCase().includes(clean) ||
            category.description?.toLowerCase().includes(clean),
        )
      : categories;
    return sortCategories(filtered, statsOf, sortKey, dir);
  }, [categories, query, statsOf, sortKey, dir]);

  function openNew() {
    router.push("/home/category");
  }

  const actions: CategoryActions = {
    canManage,
    onEdit: (category) =>
      router.push({ pathname: "/home/category", params: { id: category.id } }),
    onDuplicate: (category) => {
      const copy = createCategory({
        name: copyName(category, CATEGORY_NAME_MAX),
        color: category.color,
        icon: category.icon,
        description: category.description,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return copy;
    },
    onDelete: setPendingDelete,
  };

  function confirmDelete() {
    const category = pendingDelete;
    setPendingDelete(null);
    if (!category) return;
    const fallback = fallbackFor(category);
    removeCategory(category.id);
    if (fallback) onReassign(category.id, fallback.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function deleteMessage(category: Category) {
    const fallback = fallbackFor(category);
    const { events: eventCount, tasks: taskCount } = linkedTo(category);
    const parts = [
      eventCount ? `${eventCount} événement${eventCount > 1 ? "s" : ""}` : null,
      taskCount ? `${taskCount} tâche${taskCount > 1 ? "s" : ""}` : null,
    ].filter(Boolean);
    if (!parts.length || !fallback) return "Cette action est définitive.";
    const total = eventCount + taskCount;
    if (total === 1) {
      return eventCount
        ? `L’événement lié sera déplacé dans « ${fallback.name} ».`
        : `La tâche liée sera déplacée dans « ${fallback.name} ».`;
    }
    return `Les ${parts.join(" et ")} liés seront déplacés dans « ${fallback.name} ».`;
  }

  return (
    <>
      <Stack.Screen options={{ title: "Catégories" }} />
      {canManage ? (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Menu
            icon={ios ? "arrow.up.arrow.down" : icons.sort}
            accessibilityLabel="Trier"
          >
            {sortKeys.map((key) => (
              <Stack.Toolbar.MenuAction
                key={key}
                isOn={key === sortKey}
                onPress={() => setSortKey(key)}
              >
                {sortLabels[key]}
              </Stack.Toolbar.MenuAction>
            ))}
          </Stack.Toolbar.Menu>
          <Stack.Toolbar.Menu
            icon={ios ? "ellipsis" : icons.more}
            accessibilityLabel="Plus d’options"
          >
            <Stack.Toolbar.MenuAction
              isOn={dir === "desc"}
              onPress={() => setDir("desc")}
            >
              Ordre décroissant
            </Stack.Toolbar.MenuAction>
            <Stack.Toolbar.MenuAction
              isOn={dir === "asc"}
              onPress={() => setDir("asc")}
            >
              Ordre croissant
            </Stack.Toolbar.MenuAction>
          </Stack.Toolbar.Menu>
          <Stack.Toolbar.Button
            icon={ios ? "plus" : icons.add}
            accessibilityLabel="Nouvelle catégorie"
            variant="prominent"
            tintColor={colors.primary}
            separateBackground
            onPress={openNew}
          />
        </Stack.Toolbar>
      ) : null}

      <ScrollView
        refreshControl={refresh}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.scroll}
      >
        <ThemedText variant="subheadline" tone="muted">
          Les repères qui organisent vos événements et vos tâches.
        </ThemedText>

        {categories.length === 0 ? (
          <EmptyState
            illustration="inbox"
            title="Aucune catégorie"
            message={
              canManage
                ? "Les catégories colorent et regroupent vos événements et vos tâches. Créez-en une pour commencer, par exemple « Réunion » ou « Congé »."
                : "Les catégories colorent et regroupent vos événements et vos tâches. Un administrateur de l’espace peut en créer."
            }
          >
            {canManage ? (
              <Button
                size="medium"
                title="+ Créer une catégorie"
                onPress={openNew}
              />
            ) : null}
          </EmptyState>
        ) : (
          <>
            <KpiStrip
              items={[
                {
                  key: "count",
                  label: "Catégories",
                  value: String(categories.length),
                  caption: `${totals.active} actives cette semaine`,
                  icon: { ios: "square.grid.2x2.fill", android: "grid_view" },
                  color: "purple",
                },
                {
                  key: "time",
                  label: "Temps planifié",
                  value: formatDuration(totalMinutes),
                  caption: "sur la semaine en cours",
                  icon: { ios: "clock.fill", android: "schedule" },
                  color: "purple",
                },
                {
                  key: "upcoming",
                  label: "À venir",
                  value: String(totals.upcoming),
                  caption: "événements planifiés",
                  icon: { ios: "calendar", android: "calendar_today" },
                  color: "orange",
                },
                {
                  key: "tasks",
                  label: "Tâches ouvertes",
                  value: String(totals.openTasks),
                  caption: `sur ${totals.totalTasks} tâches au total`,
                  icon: {
                    ios: "checkmark.circle.fill",
                    android: "check_circle",
                  },
                  color: "green",
                },
              ]}
            />

            <SearchField
              placeholder="Rechercher une catégorie…"
              accessibilityLabel="Rechercher une catégorie"
              onChangeText={setQuery}
            />

            <View style={styles.controls}>
              <SelectMenu
                accessibilityLabel="Trier par"
                variant="chip"
                prefix="Trier par"
                value={sortKey}
                options={sortKeys.map((key) => ({
                  value: key,
                  label: sortLabels[key],
                }))}
                onChange={setSortKey}
              />
              <SegmentedControl
                value={layout}
                options={[
                  { value: "cards", label: "Cartes" },
                  { value: "list", label: "Liste" },
                ]}
                onChange={setLayout}
                style={styles.segmented}
              />
            </View>

            {loading ? (
              layout === "cards" ? (
                <View style={styles.cards}>
                  {skeletonKeys.slice(0, 3).map((key) => (
                    <CategoryCardSkeleton key={key} />
                  ))}
                </View>
              ) : (
                <Surface>
                  {skeletonKeys.map((key, index) => (
                    <View key={key}>
                      {index > 0 ? (
                        <View
                          style={[
                            styles.separator,
                            { backgroundColor: colors.border },
                          ]}
                        />
                      ) : null}
                      <CategoryRowSkeleton index={index} />
                    </View>
                  ))}
                </Surface>
              )
            ) : visible.length === 0 ? (
              <EmptyState
                illustration="search"
                title="Aucun résultat"
                message="Aucune catégorie ne correspond à votre recherche."
              />
            ) : layout === "cards" ? (
              <View style={styles.cards}>
                {visible.map((category) => (
                  <CategoryLink
                    key={category.id}
                    category={category}
                    actions={actions}
                  >
                    <CategoryCard
                      category={category}
                      stats={statsOf(category)}
                      weekDays={weekDays}
                      timeFormat={settings.timeFormat}
                      actions={actions}
                      people={people}
                    />
                  </CategoryLink>
                ))}
              </View>
            ) : (
              <Surface>
                {visible.map((category, index) => (
                  <View key={category.id}>
                    {index > 0 ? (
                      <View
                        style={[
                          styles.separator,
                          { backgroundColor: colors.border },
                        ]}
                      />
                    ) : null}
                    <CategoryLink category={category} actions={actions} surface>
                      <CategoryRow
                        category={category}
                        stats={statsOf(category)}
                      />
                    </CategoryLink>
                  </View>
                ))}
              </Surface>
            )}
          </>
        )}
      </ScrollView>
      <ConfirmDialog
        visible={pendingDelete !== null}
        presentation="sheet"
        title={`Supprimer « ${pendingDelete?.name ?? ""} » ?`}
        message={pendingDelete ? deleteMessage(pendingDelete) : undefined}
        confirmLabel="Supprimer la catégorie"
        onConfirm={confirmDelete}
        onDismiss={() => setPendingDelete(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing[4],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[1],
    paddingBottom: screenBottom,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[3],
  },
  segmented: {
    flex: 1,
    maxWidth: 160,
  },
  cards: {
    gap: spacing[3],
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing[4] + categoryMarkSize + 2 + spacing[3],
  },
});
