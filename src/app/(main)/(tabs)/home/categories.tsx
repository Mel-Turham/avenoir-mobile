import { members, useEvents } from "@/features/calendar";
import { CategoriesView } from "@/features/categories";
import { isTaskCompleted, useTasks } from "@/features/tasks";
import { useWorkspace } from "@/features/workspace";

export default function CategoriesScreen() {
  const { events, saveEvent } = useEvents();
  const { tasks, update } = useTasks();
  const { workspace } = useWorkspace();

  return (
    <CategoriesView
      events={events}
      tasks={tasks.map((task) => ({
        categoryId: task.categoryId,
        done: isTaskCompleted(task),
      }))}
      people={workspace.kind === "team" ? members : []}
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
