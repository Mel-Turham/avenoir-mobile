import { members, useEvents } from "@/features/calendar";
import { CategoriesView } from "@/features/categories";
import { isTaskCompleted, useTasks } from "@/features/tasks";

export default function CategoriesScreen() {
  const { events, saveEvent } = useEvents();
  const { tasks, update } = useTasks();

  return (
    <CategoriesView
      events={events}
      tasks={tasks.map((task) => ({
        categoryId: task.categoryId,
        done: isTaskCompleted(task),
      }))}
      people={members}
      onReassign={(fromId, toId) => {
        for (const event of events) {
          if (event.categoryId === fromId) {
            saveEvent({ ...event, categoryId: toId });
          }
        }
        for (const task of tasks) {
          if (task.categoryId === fromId) update(task.id, { categoryId: toId });
        }
      }}
    />
  );
}
