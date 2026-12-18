import { useMemo } from "react";

import { members } from "@/features/calendar";
import { categoryOf } from "@/features/categories";
import { isTaskCompleted, useTasks } from "@/features/tasks";
import { startOfDay } from "@/shared/utils/time";

import { completionHistory } from "../helpers/mock-history";
import type { Achievement, Completion } from "../types";

const me = members[0];

export function useMyActivity() {
  const { tasks } = useTasks();
  const now = useMemo(() => new Date(), []);
  const history = useMemo(() => completionHistory(now), [now]);

  return useMemo(() => {
    const achievements: Achievement[] = tasks
      .filter(
        (task) =>
          isTaskCompleted(task) &&
          (!task.assigneeId || task.assigneeId === me.initials) &&
          (task.completedAt ?? task.dueDate),
      )
      .map((task) => {
        const category = categoryOf(task.categoryId);
        return {
          key: task.id,
          id: task.id,
          title: task.title,
          date: task.completedAt ?? task.dueDate ?? now,
          priority: task.priority,
          color: category.color,
          categoryName: category.name,
          onTime: task.dueDate
            ? startOfDay(task.completedAt ?? task.dueDate).getTime() <=
              task.dueDate.getTime()
            : undefined,
        };
      })
      .concat(
        history.map((item) => {
          const category = categoryOf(item.categoryId);
          return {
            key: item.id,
            id: item.id,
            title: item.title,
            date: item.date,
            priority: item.priority,
            color: category.color,
            categoryName: category.name,
            onTime: item.onTime,
            archived: true,
          };
        }),
      )
      .sort((a, b) => b.date.getTime() - a.date.getTime());

    const completions: Completion[] = achievements.map((item) => ({
      id: item.id,
      date: item.date,
      priority: item.priority,
      onTime: item.onTime,
    }));

    return { achievements, completions, now };
  }, [tasks, history, now]);
}
