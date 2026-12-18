import { createContext, type ReactNode, use, useState } from "react";
import { moveInList } from "../helpers/board-dnd";
import { postpone } from "../helpers/dates";
import { defaultColumns, isTaskCompleted } from "../helpers/meta";
import { initialTasks } from "../helpers/mock-data";
import type { Task, TaskColumn, TaskStatus } from "../types";

type TasksContextValue = {
  tasks: Task[];
  columns: TaskColumn[];
  addColumn: (column: TaskColumn) => void;
  moveColumn: (id: TaskStatus, toIndex: number) => void;
  toggleDone: (id: string) => void;
  update: (id: string, patch: Partial<Task>) => void;
  postpone: (id: string) => void;
  move: (id: string, status: TaskStatus, beforeId: string | null) => void;
  remove: (id: string) => void;
  add: (task: Omit<Task, "id">) => void;
};

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [columns, setColumns] = useState(defaultColumns);

  function patch(id: string, change: (task: Task) => Partial<Task>) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, ...change(task) } : task,
      ),
    );
  }

  return (
    <TasksContext
      value={{
        tasks,
        columns,
        addColumn: (column) => setColumns((current) => [...current, column]),
        moveColumn: (id, toIndex) =>
          setColumns((current) => {
            const moving = current.find((column) => column.id === id);
            if (!moving) return current;
            const rest = current.filter((column) => column.id !== id);
            rest.splice(toIndex, 0, moving);
            return rest;
          }),
        update: (id, values) => patch(id, () => values),
        toggleDone: (id) =>
          patch(id, (task) =>
            isTaskCompleted(task)
              ? { completed: false, completedAt: undefined }
              : { completed: true, completedAt: new Date() },
          ),
        move: (id, status, beforeId) =>
          setTasks((current) => moveInList(current, id, status, beforeId)),
        postpone: (id) =>
          patch(id, (task) => ({ dueDate: postpone(task.dueDate) })),
        remove: (id) =>
          setTasks((current) => current.filter((task) => task.id !== id)),
        add: (task) =>
          setTasks((current) => [
            { ...task, id: `task-${Date.now()}` },
            ...current,
          ]),
      }}
    >
      {children}
    </TasksContext>
  );
}

export function useTasks() {
  const value = use(TasksContext);
  if (!value) {
    throw new Error("useTasks doit être utilisé dans TasksProvider.");
  }
  return value;
}
