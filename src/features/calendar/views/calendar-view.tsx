import { router, Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSettings } from "@/features/settings";
import { type Task, tasksOn, useTasks } from "@/features/tasks";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, screenBottom, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import { AllDayBanner } from "../components/all-day-banner";
import { CalendarControls } from "../components/calendar-controls";
import { DayTimeline, hourHeight } from "../components/day-timeline";
import { MonthView } from "../components/month-view";
import { TaskChip } from "../components/task-chip";
import { WeekAgenda } from "../components/week-agenda";
import { WeekStrip } from "../components/week-strip";
import { categoryOf } from "../helpers/categories";
import {
  addDays,
  addMonths,
  dayLabel,
  isSameDay,
  monthLabel,
  monthWeeks,
  startOfDay,
  weekDays,
  weekRangeLabel,
} from "../helpers/dates";
import { dayItems, eventsOn } from "../helpers/events";
import { usePeriodSwipe } from "../helpers/use-period-swipe";
import { useEvents } from "../providers/events-provider";
import type { CalendarEvent, CalendarView as View_ } from "../types";

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export function CalendarView() {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const { category: categoryFilter } = useLocalSearchParams<{
    category?: string;
  }>();
  const { events: allEvents } = useEvents();
  const filterCategory = categoryFilter ? categoryOf(categoryFilter) : null;
  const events = categoryFilter
    ? allEvents.filter((event) => event.categoryId === categoryFilter)
    : allEvents;
  const { tasks: allTasks } = useTasks();
  const tasks = categoryFilter
    ? allTasks.filter((task) => task.categoryId === categoryFilter)
    : allTasks;
  const now = useNow();
  const [view, setViewState] = useState<View_>(settings.defaultView);
  const [selected, setSelected] = useState(() => startOfDay(new Date()));
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [timelineTop, setTimelineTop] = useState<number | null>(null);
  const agendaTop = useRef(0);
  const sectionTops = useRef(new Map<string, number>());
  const pendingScroll = useRef(false);
  const ios = Platform.OS === "ios";
  const icons = useMaterialIcons(
    { search: "search", more: "more_vert", add: "add" },
    colors.foreground,
  );

  const days = useMemo(() => {
    const all = weekDays(selected, settings.weekStartsOn);
    return settings.showWeekends
      ? all
      : all.filter((day) => !settings.weekendDays.includes(day.getDay()));
  }, [
    selected,
    settings.weekStartsOn,
    settings.showWeekends,
    settings.weekendDays,
  ]);
  const weeks = useMemo(
    () => monthWeeks(selected, settings.weekStartsOn),
    [selected, settings.weekStartsOn],
  );
  const counts = days.map((day) => dayItems(events, tasks, day).length);
  const allDay = eventsOn(events, selected).filter((event) => event.allDay);
  const allDayTasks = tasksOn(tasks, selected).filter((task) => !task.dueTime);

  const title =
    view === "month"
      ? monthLabel(selected)
      : view === "week"
        ? weekRangeLabel(weekDays(selected, settings.weekStartsOn))
        : dayLabel(selected);

  const onToday =
    view === "month"
      ? selected.getMonth() === now.getMonth() &&
        selected.getFullYear() === now.getFullYear()
      : view === "week"
        ? days.some((day) => isSameDay(day, now))
        : isSameDay(selected, now);

  useEffect(() => {
    if (view !== "day" || timelineTop === null) return;
    scrollRef.current?.scrollTo({
      y: timelineTop + settings.dayStartHour * hourHeight - spacing[4],
      animated: false,
    });
  }, [view, timelineTop, settings.dayStartHour]);

  function shift(direction: 1 | -1) {
    setSelected((current) =>
      view === "month"
        ? addMonths(current, direction)
        : addDays(current, view === "week" ? direction * 7 : direction),
    );
  }

  const swipe = usePeriodSwipe(shift, `${view}-${selected.toDateString()}`);

  function setView(next: View_) {
    setTimelineTop(null);
    setViewState(next);
  }

  const collapsedHeader = insets.top + (ios ? 44 : 64);

  function scrollToSection(day: Date) {
    const top = sectionTops.current.get(day.toDateString());
    if (top === undefined) return;
    pendingScroll.current = false;
    scrollRef.current?.scrollTo({
      y: agendaTop.current + top - collapsedHeader - spacing[3],
      animated: true,
    });
  }

  function open(event: CalendarEvent) {
    router.push({ pathname: "/calendar/[id]", params: { id: event.id } });
  }

  function openTask(task: Task) {
    router.push({ pathname: "/calendar/task/[id]", params: { id: task.id } });
  }

  function create(start?: Date) {
    const base = start ?? new Date(selected);
    if (!start) base.setHours(new Date().getHours() + 1, 0, 0, 0);
    router.push({
      pathname: "/calendar/new",
      params: { start: base.toISOString() },
    });
  }

  return (
    <>
      <Stack.Screen options={{ title }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={ios ? "magnifyingglass" : icons.search}
          accessibilityLabel="Rechercher"
        />
        <Stack.Toolbar.Menu
          icon={ios ? "ellipsis" : icons.more}
          accessibilityLabel="Plus d’options"
        >
          <Stack.Toolbar.MenuAction
            icon={settings.showWeekends ? "eye.slash" : "eye"}
            onPress={() =>
              updateSettings({ showWeekends: !settings.showWeekends })
            }
          >
            {settings.showWeekends
              ? "Masquer les week-ends"
              : "Afficher les week-ends"}
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon="gearshape"
            onPress={() =>
              router.push({
                pathname: "/settings/[section]",
                params: { section: "calendar" },
              })
            }
          >
            Réglages du calendrier
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Button
          icon={ios ? "plus" : icons.add}
          accessibilityLabel="Nouvel événement"
          variant="prominent"
          tintColor={colors.primary}
          separateBackground
          onPress={() => create()}
        />
      </Stack.Toolbar>
      <ScrollView
        ref={scrollRef}
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {filterCategory ? (
          <View style={styles.filterRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Retirer le filtre ${filterCategory.name}`}
              onPress={() => router.setParams({ category: undefined })}
              style={[styles.filter, { backgroundColor: groupedFill[scheme] }]}
            >
              <View
                style={[
                  styles.filterDot,
                  { backgroundColor: colors.system[filterCategory.color] },
                ]}
              />
              <ThemedText variant="subheadline" style={styles.filterText}>
                {filterCategory.name}
              </ThemedText>
              <SymbolView
                name={{ ios: "xmark", android: "close" }}
                size={11}
                weight="bold"
                tintColor={colors.mutedForeground}
              />
            </Pressable>
          </View>
        ) : null}
        <GestureDetector gesture={swipe.gesture}>
          <Animated.View style={[styles.content, swipe.style]}>
            {view === "month" ? (
              <MonthView
                month={selected}
                weeks={weeks}
                events={events}
                tasks={tasks}
                weekendDays={settings.weekendDays}
                onSelectDay={(day) => {
                  setSelected(day);
                  setView("day");
                }}
              />
            ) : (
              <View style={styles.strip}>
                <WeekStrip
                  days={days}
                  selected={selected}
                  counts={counts}
                  onSelect={(day) => {
                    setSelected(day);
                    if (view === "week") {
                      pendingScroll.current = true;
                      scrollToSection(day);
                    }
                  }}
                />
              </View>
            )}
            {view === "week" ? (
              <View
                onLayout={(event) => {
                  agendaTop.current = event.nativeEvent.layout.y;
                }}
              >
                <WeekAgenda
                  days={days}
                  selected={selected}
                  onSectionLayout={(key, y) => {
                    sectionTops.current.set(key, y);
                    if (
                      pendingScroll.current &&
                      key === selected.toDateString()
                    ) {
                      scrollToSection(selected);
                    }
                  }}
                  events={events}
                  tasks={tasks}
                  timeFormat={settings.timeFormat}
                  now={now}
                  onOpen={open}
                  onOpenTask={openTask}
                />
              </View>
            ) : null}
            {view === "day" ? (
              <>
                {allDay.length + allDayTasks.length > 0 ? (
                  <View style={styles.allDay}>
                    {allDay.map((event) => (
                      <AllDayBanner
                        key={event.id}
                        event={event}
                        onPress={() => open(event)}
                      />
                    ))}
                    {allDayTasks.map((task) => (
                      <TaskChip
                        key={task.id}
                        task={task}
                        timeFormat={settings.timeFormat}
                        onOpen={() => openTask(task)}
                        style={styles.allDayTask}
                      />
                    ))}
                  </View>
                ) : null}
                <View
                  onLayout={(layoutEvent) =>
                    setTimelineTop(layoutEvent.nativeEvent.layout.y)
                  }
                >
                  <DayTimeline
                    day={selected}
                    events={events}
                    tasks={tasks}
                    timeFormat={settings.timeFormat}
                    now={now}
                    onOpen={open}
                    onOpenTask={openTask}
                    onCreate={create}
                  />
                </View>
              </>
            ) : null}
          </Animated.View>
        </GestureDetector>
      </ScrollView>
      <CalendarControls
        view={view}
        active={!onToday}
        onChangeView={setView}
        onToday={() => setSelected(startOfDay(new Date()))}
        style={{ bottom: insets.bottom + spacing[2] }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
  },
  filter: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1.5],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: radius.full,
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterText: {
    fontWeight: "600",
  },
  scroll: {
    paddingBottom: screenBottom,
  },
  content: {
    gap: spacing[4],
    paddingTop: spacing[2],
  },
  strip: {
    paddingHorizontal: spacing[4],
  },
  allDayTask: {
    minHeight: 36,
  },
  allDay: {
    gap: spacing[1.5],
    paddingHorizontal: spacing[4],
  },
});
