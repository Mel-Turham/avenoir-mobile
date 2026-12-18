import { router, Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedRef } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSettings } from "@/features/settings";
import { type Task, tasksOn, useTasks } from "@/features/tasks";
import { ThemedText } from "@/shared/components/atoms/themed-text";
import { useFirstLoad } from "@/shared/hooks/use-first-load";
import { useMaterialIcons } from "@/shared/hooks/use-material-icons";
import { usePullRefresh } from "@/shared/hooks/use-pull-refresh";
import { useTheme } from "@/shared/hooks/use-theme";
import { radius, screenBottom, spacing } from "@/shared/theme";
import { groupedFill } from "@/shared/utils/color";

import { AllDayBanner } from "../components/all-day-banner";
import { CalendarControls } from "../components/calendar-controls";
import { CalendarHeaderTitle } from "../components/calendar-header-title";
import { DayTimeline } from "../components/day-timeline";
import { MonthView } from "../components/month-view";
import { PeriodPage } from "../components/period-page";
import { TaskChip } from "../components/task-chip";
import { WeekAgenda, WeekAgendaSkeleton } from "../components/week-agenda";
import { WeekStrip } from "../components/week-strip";
import { categoryOf } from "../helpers/categories";
import {
  isSameDay,
  monthWeeks,
  periodIndex,
  shiftPeriod,
  startOfDay,
  weekDays,
} from "../helpers/dates";
import { dayItems, eventsOn } from "../helpers/events";
import { movedEvent, movedTask } from "../helpers/move";
import { useDragAutoScroll } from "../helpers/use-drag-auto-scroll";
import { usePeriodPager } from "../helpers/use-period-pager";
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
  const { loading, reload } = useFirstLoad("calendar");
  const refresh = usePullRefresh(reload);
  const { category: categoryFilter } = useLocalSearchParams<{
    category?: string;
  }>();
  const { events: allEvents, saveEvent } = useEvents();
  const filterCategory = categoryFilter ? categoryOf(categoryFilter) : null;
  const events = categoryFilter
    ? allEvents.filter((event) => event.categoryId === categoryFilter)
    : allEvents;
  const { tasks: allTasks, update: updateTask } = useTasks();
  const [dragging, setDragging] = useState(false);
  const tasks = categoryFilter
    ? allTasks.filter((task) => task.categoryId === categoryFilter)
    : allTasks;
  const now = useNow();
  const [view, setViewState] = useState<View_>(settings.defaultView);
  const [selected, setSelected] = useState(() => startOfDay(new Date()));
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const autoScroll = useDragAutoScroll(scrollRef, 100);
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

  const onToday =
    view === "month"
      ? selected.getMonth() === now.getMonth() &&
        selected.getFullYear() === now.getFullYear()
      : view === "week"
        ? days.some((day) => isSameDay(day, now))
        : isSameDay(selected, now);

  const index = periodIndex(selected, view, settings.weekStartsOn);
  const pager = usePeriodPager(
    index,
    (direction) =>
      setSelected((current) => shiftPeriod(current, view, direction)),
    !dragging,
  );

  function moveEvent(event: CalendarEvent, minutes: number) {
    saveEvent(movedEvent(event, minutes));
  }

  function moveTask(task: Task, minutes: number) {
    updateTask(task.id, movedTask(task, minutes));
  }

  const [neighboursFor, setNeighboursFor] = useState(view);

  useEffect(() => {
    if (neighboursFor === view) return;
    const timer = setTimeout(() => setNeighboursFor(view), 150);
    return () => clearTimeout(timer);
  }, [view, neighboursFor]);

  function navigate(date: Date, next: View_ = view) {
    pager.sync(periodIndex(date, next, settings.weekStartsOn));
    setSelected(date);
    setViewState(next);
  }

  function setView(next: View_) {
    navigate(selected, next);
  }

  const collapsedHeader = insets.top + (ios ? 44 : 64);
  const monthRef = useRef<ComponentRef<typeof View>>(null);
  const [monthTop, setMonthTop] = useState<number | null>(null);
  const [controlsTop, setControlsTop] = useState<number | null>(null);
  const monthSpace =
    monthTop !== null && controlsTop !== null
      ? controlsTop - spacing[3] - monthTop
      : undefined;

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

  function visibleDays(date: Date) {
    const all = weekDays(date, settings.weekStartsOn);
    return settings.showWeekends
      ? all
      : all.filter((day) => !settings.weekendDays.includes(day.getDay()));
  }

  function renderPeriod(page: Date, center: boolean) {
    const pageDays = center ? days : visibleDays(page);
    const pageWeeks = center ? weeks : monthWeeks(page, settings.weekStartsOn);
    const pageAllDay = eventsOn(events, page).filter((event) => event.allDay);
    const pageAllDayTasks = tasksOn(tasks, page).filter(
      (task) => !task.dueTime,
    );

    return (
      <>
        {view === "month" ? (
          <View
            ref={center ? monthRef : undefined}
            onLayout={
              center
                ? () =>
                    monthRef.current?.measureInWindow((_, y) => setMonthTop(y))
                : undefined
            }
          >
            <MonthView
              month={page}
              weeks={pageWeeks}
              availableHeight={monthSpace}
              events={events}
              tasks={tasks}
              weekendDays={settings.weekendDays}
              onSelectDay={(day) => navigate(day, "day")}
            />
          </View>
        ) : (
          <View style={styles.strip}>
            <WeekStrip
              days={pageDays}
              selected={page}
              counts={pageDays.map(
                (day) => dayItems(events, tasks, day).length,
              )}
              onSelect={(day) => {
                navigate(day);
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
            onLayout={
              center
                ? (event) => {
                    agendaTop.current = event.nativeEvent.layout.y;
                  }
                : undefined
            }
          >
            {loading ? (
              <WeekAgendaSkeleton />
            ) : (
              <WeekAgenda
                days={pageDays}
                selected={page}
                onSectionLayout={(key, y) => {
                  if (!center) return;
                  sectionTops.current.set(key, y);
                  if (pendingScroll.current && key === page.toDateString()) {
                    scrollToSection(page);
                  }
                }}
                events={events}
                tasks={tasks}
                timeFormat={settings.timeFormat}
                now={now}
                onOpen={open}
                onOpenTask={openTask}
              />
            )}
          </View>
        ) : null}
        {view === "day" ? (
          <>
            {!loading && pageAllDay.length + pageAllDayTasks.length > 0 ? (
              <View style={styles.allDay}>
                {pageAllDay.map((event) => (
                  <AllDayBanner
                    key={event.id}
                    event={event}
                    onPress={() => open(event)}
                  />
                ))}
                {pageAllDayTasks.map((task) => (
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
            <DayTimeline
              day={page}
              events={events}
              tasks={tasks}
              timeFormat={settings.timeFormat}
              now={now}
              onOpen={open}
              onOpenTask={openTask}
              onCreate={create}
              loading={loading}
              onDragChange={setDragging}
              autoScroll={autoScroll}
              onMoveEvent={moveEvent}
              onMoveTask={moveTask}
            />
          </>
        ) : null}
      </>
    );
  }

  return (
    <>
      <CalendarHeaderTitle
        selected={selected}
        view={view}
        weekStartsOn={settings.weekStartsOn}
        index={index}
        position={pager.position}
      />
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
      <Animated.ScrollView
        ref={scrollRef}
        refreshControl={refresh}
        scrollEnabled={!dragging}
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
        <GestureDetector gesture={pager.gesture}>
          <View>
            {(neighboursFor === view ? [-1, 0, 1] : [0]).map((offset) => (
              <PeriodPage
                key={`${view}-${index + offset}`}
                index={index + offset}
                position={pager.position}
                width={pager.width}
                center={offset === 0}
                style={styles.content}
              >
                {renderPeriod(
                  shiftPeriod(selected, view, offset),
                  offset === 0,
                )}
              </PeriodPage>
            ))}
          </View>
        </GestureDetector>
      </Animated.ScrollView>
      <CalendarControls
        view={view}
        active={!onToday}
        onChangeView={setView}
        onToday={() => navigate(startOfDay(new Date()))}
        style={{ bottom: insets.bottom + spacing[2] }}
        onLayout={(event) => setControlsTop(event.nativeEvent.layout.y)}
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
