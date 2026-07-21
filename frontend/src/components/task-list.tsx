"use client";

import { Task } from "@/lib/types";
import { TaskItem } from "./task-item";
import { ClipboardList } from "lucide-react";

interface TaskListProps {
  tasks: Task[];
  onTaskUpdated: () => void;
  onTaskDeleted: () => void;
}

export function TaskList({ tasks, onTaskUpdated, onTaskDeleted }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-950/20 rounded-xl backdrop-blur-sm">
        <div className="h-12 w-12 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4 text-indigo-500 dark:text-indigo-400">
          <ClipboardList className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-1">No tasks found</h3>
        <p className="text-sm text-zinc-500 max-w-sm">
          Get started by adding a new task above or try adjusting your search filters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onUpdate={onTaskUpdated}
          onDelete={onTaskDeleted}
        />
      ))}
    </div>
  );
}
